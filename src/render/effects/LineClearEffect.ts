import { BOARD_COLUMNS, VISIBLE_ROWS } from '@/engine/index.ts';
import type { Tetromino } from '@/engine/index.ts';
import type { Sprite } from '@/graphics/Sprite.ts';
import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';

/** Width of the well, in art pixels. Effect coordinates run from its top-left corner. */
export const WELL_WIDTH = BOARD_COLUMNS * BLOCK_SIZE;
/** Height of the visible well, in art pixels. */
export const WELL_HEIGHT = VISIBLE_ROWS * BLOCK_SIZE;

/** How hard a clear hits: the number of lines it cleared. */
export type LineClearPower = 1 | 2 | 3 | 4;

/** A full row on its way out. */
export interface ClearedRow {
  /** The row's top edge in the well, in art pixels from the top of the visible field. */
  readonly y: number;
  /** The piece that locked in each column, left to right. */
  readonly cells: readonly Tetromino[];
}

/** One moment of a line clear: everything an effect needs to draw it. */
export interface LineClearScene {
  /** The rows being cleared, top to bottom. */
  readonly rows: readonly ClearedRow[];
  readonly power: LineClearPower;
  /** How far through the line-clear pause this moment is, from 0 to 1. */
  readonly progress: number;
  readonly elapsedMilliseconds: number;
  readonly durationMilliseconds: number;
  /** Fixed for the whole clear and different for each one: feed it to `noise` for variety. */
  readonly seed: number;
}

/** A rectangle in art pixels. */
export interface PixelRectangle {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/**
 * A drawing step, in well coordinates (art pixels from the top-left of the visible field).
 * `coverage` (default 1) is the share of pixels drawn, through a 4×4 ordered dither: art fades
 * out NES-style, pixel by pixel, rather than turning translucent.
 */
export type DrawCommand =
  | {
      readonly kind: 'sprite';
      readonly sprite: Sprite;
      readonly x: number;
      readonly y: number;
      /** Draws only this part of the sprite, placed at `x`, `y`. The whole sprite by default. */
      readonly source?: PixelRectangle;
      readonly coverage?: number;
    }
  | {
      readonly kind: 'rectangle';
      readonly color: string;
      readonly x: number;
      readonly y: number;
      readonly width: number;
      readonly height: number;
      readonly coverage?: number;
    };

/**
 * A way of making full rows disappear. Effects are pure: the same scene always gives the same
 * commands, which makes them testable without a canvas and keeps drawing in the renderer.
 *
 * Contract: an effect returns nothing from `EFFECT_END_PROGRESS` (in `impact.ts`) onward, so no
 * trace of it is left when the stack settles and play resumes, and every command lies inside
 * the well.
 */
export interface LineClearEffect {
  /** A short stable name for links, for example `katana-slash` in `?effects&effect=katana-slash`. */
  readonly id: string;
  /** Shown in the effects gallery, for example `Katana slash`. */
  readonly name: string;
  /** @returns What to draw for this moment; empty once the effect is over. */
  commands(scene: LineClearScene): readonly DrawCommand[];
}

/** @returns The area a command covers, in well coordinates. */
export const commandBounds = (command: DrawCommand): PixelRectangle => {
  switch (command.kind) {
    case 'sprite':
      return {
        x: command.x,
        y: command.y,
        width: command.source?.width ?? command.sprite.width,
        height: command.source?.height ?? command.sprite.height,
      };
    case 'rectangle':
      return command;
  }
};

/** @returns `true` when the command lies entirely inside the well and draws something. */
export const isInsideWell = (command: DrawCommand): boolean => {
  const { x, y, width, height } = commandBounds(command);
  const isVisible = (command.coverage ?? 1) > 0 && width > 0 && height > 0;
  return isVisible && x >= 0 && y >= 0 && x + width <= WELL_WIDTH && y + height <= WELL_HEIGHT;
};

/**
 * Drops commands that would stray outside the well or draw nothing, so particles near a wall
 * vanish rather than paint over the frame.
 */
export const keepInsideWell = (commands: readonly DrawCommand[]): readonly DrawCommand[] =>
  commands.filter(isInsideWell);
