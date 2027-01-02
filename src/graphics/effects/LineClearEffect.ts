import type { Tetromino } from '@/engine/index.ts';
import type { BlockArt } from '@/graphics/BlockArt.ts';
import { keepInsideWell } from '@/graphics/effects/DrawCommand.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';
import { EFFECT_END_PROGRESS, IMPACT_END_PROGRESS } from '@/graphics/effects/impact.ts';
import { blockCommand, clearedBlocks } from '@/graphics/effects/parts.ts';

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
  /** The sprites and colors to draw with: those of the level the lines were cleared on. */
  readonly art: BlockArt;
  /** Fixed for the whole clear and different for each one: feed it to `noise` for variety. */
  readonly seed: number;
  /** `false` when the player turned flashes off: nothing may light the rows up. */
  readonly allowsFlashes: boolean;
}

/**
 * A way of making full rows disappear. Effects are pure: the same scene always gives the same
 * commands, which makes them testable without a canvas and keeps drawing in the renderer.
 *
 * Contract: an effect returns nothing from `EFFECT_END_PROGRESS` (in `impact.ts`) onward, so no
 * trace of it is left when the stack settles and play resumes, and every command lies inside
 * the well. {@link defineLineClearEffect} holds every effect to both.
 */
export interface LineClearEffect {
  /**
   * A short stable name for links, for example `katana-slash` in
   * `/gallery/effects/?effect=katana-slash`.
   */
  readonly id: string;
  /** Shown in the effects gallery, for example `Katana slash`. */
  readonly name: string;
  /** Whether the effect may play for players who turned flashes off. */
  readonly canPlayWithoutFlashes: boolean;
  /** @returns What to draw for this moment; empty once the effect is over. */
  commands(scene: LineClearScene): readonly DrawCommand[];
}

/** An effect as it is written: its look and motion, without the rules every effect shares. */
export interface LineClearEffectDefinition {
  readonly id: string;
  readonly name: string;
  /**
   * When the effect lights the rows up: only during the `impact`, or `throughout`. Leave it out
   * for an effect that never does; a test measures every effect's brightness against this.
   */
  readonly flashes?: 'impact' | 'throughout';
  /**
   * Only called before `EFFECT_END_PROGRESS`, so it need not check for the end of the effect.
   * Commands may reach past the well's edges; they are cropped to it.
   *
   * @returns What to draw for this moment.
   */
  draw(scene: LineClearScene): readonly DrawCommand[];
}

/**
 * Builds an effect from its drawing, adding the rules every effect shares: nothing is drawn from
 * `EFFECT_END_PROGRESS` on, everything is cropped to the well, and with flashes off an effect that
 * flashes on impact holds its blocks still until the impact is over. An effect only describes its
 * look and motion.
 *
 * @example
 * export const fade = defineLineClearEffect({ id: 'fade', name: 'Simple fade', draw: (scene) => [] });
 */
export const defineLineClearEffect = (definition: LineClearEffectDefinition): LineClearEffect => ({
  id: definition.id,
  name: definition.name,
  canPlayWithoutFlashes: definition.flashes !== 'throughout',
  commands: (scene) => {
    if (scene.progress >= EFFECT_END_PROGRESS) {
      return [];
    }
    const isFlashMuted =
      definition.flashes === 'impact' &&
      !scene.allowsFlashes &&
      scene.progress <= IMPACT_END_PROGRESS;
    return isFlashMuted
      ? clearedBlocks(scene).map((block) => blockCommand(block))
      : keepInsideWell(definition.draw(scene));
  },
});
