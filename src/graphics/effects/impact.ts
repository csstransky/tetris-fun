import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import type { LineClearPower } from '@/graphics/effects/LineClearEffect.ts';

/**
 * End of the impact, as a share of the line-clear pause: the hit-stop. The contact frame holds
 * while the board shakes, giving the hit its weight.
 */
export const IMPACT_END_PROGRESS = 0.3;

/**
 * End of the follow-through, when every effect must be gone. The rest of the pause is the
 * settle, when only the stack moves: the rows above slide down into the gap.
 */
export const EFFECT_END_PROGRESS = 0.9;

/** How long the whole well flashes white at the contact of a Tetris: two frames at 60 fps. */
export const FLASH_MILLISECONDS = 30;

/** How many times bigger, or more numerous, an effect's parts are at each power. */
export const POWER_SCALE: Readonly<Record<LineClearPower, number>> = { 1: 1, 2: 1.5, 3: 2, 4: 3 };

/** The widest the board shakes at each power, in art pixels. */
export const SHAKE_AMPLITUDE: Readonly<Record<LineClearPower, number>> = { 1: 0, 2: 0, 3: 1, 4: 2 };

/** Changes of direction while the board shakes. */
const SHAKE_SWINGS = 6;

const clampToUnit = (value: number): number => Math.min(Math.max(value, 0), 1);

/** @returns The power of a clear of this many lines, from 1 to 4. */
export const powerForLineCount = (lineCount: number): LineClearPower => {
  if (lineCount >= 4) {
    return 4;
  }
  if (lineCount === 3) {
    return 3;
  }
  return lineCount === 2 ? 2 : 1;
};

/** @returns How far through the impact (hit-stop) `progress` is: 0 to 1, then 1 after it. */
export const impactProgress = (progress: number): number =>
  clampToUnit(progress / IMPACT_END_PROGRESS);

/** @returns How far through the follow-through `progress` is: 0 before it, 1 after it. */
export const followThroughProgress = (progress: number): number =>
  clampToUnit((progress - IMPACT_END_PROGRESS) / (EFFECT_END_PROGRESS - IMPACT_END_PROGRESS));

/** @returns How far through the settle `progress` is: 0 before it, 1 at the end of the pause. */
export const settleProgress = (progress: number): number =>
  clampToUnit((progress - EFFECT_END_PROGRESS) / (1 - EFFECT_END_PROGRESS));

/**
 * The board's sideways shake during the impact: it swings left and right with an amplitude that
 * dies away to nothing by the end of the hit-stop.
 *
 * @returns An offset in whole art pixels; `0` outside the impact and at low power.
 */
export const shakeOffset = (power: LineClearPower, progress: number): number => {
  const impact = impactProgress(progress);
  if (impact >= 1) {
    return 0;
  }
  const amplitude = Math.round(SHAKE_AMPLITUDE[power] * (1 - impact));
  if (amplitude === 0) {
    return 0;
  }
  const swing = Math.floor(impact * SHAKE_SWINGS);
  return swing % 2 === 0 ? amplitude : -amplitude;
};

/** @returns Whether the whole well shows white: only at the contact of a Tetris. */
export const isFlashing = (power: LineClearPower, elapsedMilliseconds: number): boolean =>
  power === 4 && elapsedMilliseconds < FLASH_MILLISECONDS;

/**
 * How far a row of the stack has slid down during the settle, easing in so it drops like a
 * weight. It ends exactly where the engine puts the row when the pause is over.
 *
 * @param rowsClearedBelow - Cleared rows under this one: how many rows it will fall.
 * @returns The offset in whole art pixels.
 */
export const settleOffset = (rowsClearedBelow: number, progress: number): number => {
  const settle = settleProgress(progress);
  return Math.round(rowsClearedBelow * BLOCK_SIZE * settle * settle);
};
