import type { Tetromino } from '@/engine/index.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';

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
