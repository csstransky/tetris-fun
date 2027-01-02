import type { Tetromino } from '@/engine/index.ts';
import { noise } from '@/graphics/generators.ts';
import { BLOCK_SIZE, BLOCK_SPRITES } from '@/graphics/sprites/blocks.ts';
import { POWER_SCALE } from '@/graphics/effects/impact.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';
import type { LineClearScene } from '@/graphics/effects/LineClearEffect.ts';

/** @returns A repeatable random number from 0 to 1 for part `index` of a clear. */
export const randomFor = (scene: LineClearScene, index: number): number => noise(scene.seed, index);

/** @returns `count` scaled by the clear's power, rounded to a whole number of parts. */
export const scaledCount = (scene: LineClearScene, count: number): number =>
  Math.round(count * POWER_SCALE[scene.power]);

/** @returns A quick start that slows to a stop: 0 to 1 for `t` from 0 to 1. */
export const easeOut = (t: number): number => 1 - (1 - t) * (1 - t);

/** @returns `value` held between 0 and 1. */
export const clampToUnit = (value: number): number => Math.min(Math.max(value, 0), 1);

/** Every block of the cleared rows, with its place in the well. */
export interface ClearedBlock {
  readonly tetromino: Tetromino;
  readonly x: number;
  readonly y: number;
  readonly column: number;
  /** Position of the block's row among the cleared rows, 0 at the top. */
  readonly rowNumber: number;
  /** A number unique to this block in the clear, for seeding its randomness. */
  readonly index: number;
}

/** @returns The blocks of the cleared rows, top row first, left to right. */
export const clearedBlocks = (scene: LineClearScene): readonly ClearedBlock[] =>
  scene.rows.flatMap((row, rowNumber) =>
    row.cells.map((tetromino, column) => ({
      tetromino,
      x: column * BLOCK_SIZE,
      y: row.y,
      column,
      rowNumber,
      index: rowNumber * row.cells.length + column,
    })),
  );

/** @returns A command that draws a block, whole or in part, at a place in the well. */
export const blockCommand = (
  block: ClearedBlock,
  x = block.x,
  y = block.y,
  coverage = 1,
): DrawCommand => ({
  kind: 'sprite',
  sprite: BLOCK_SPRITES[block.tetromino],
  x,
  y,
  coverage,
});

/** A point in the well, in art pixels. */
export interface PixelPoint {
  readonly x: number;
  readonly y: number;
}

/**
 * A straight line drawn the pixel-art way: horizontal runs that step up or down, rather than
 * smooth diagonal pixels. `thickness` is in art pixels, centered on the line.
 *
 * @returns One rectangle per run.
 */
export const steppedLine = (
  from: PixelPoint,
  to: PixelPoint,
  thickness: number,
  color: string,
  coverage = 1,
): readonly DrawCommand[] => {
  const startX = Math.round(Math.min(from.x, to.x));
  const endX = Math.round(Math.max(from.x, to.x));
  if (endX <= startX) {
    return [];
  }
  const slope = (to.y - from.y) / (to.x - from.x);
  const yAt = (x: number): number => Math.round(from.y + slope * (x - from.x));
  const offset = Math.floor(thickness / 2);
  const runs: DrawCommand[] = [];
  let runStart = startX;
  for (let x = startX + 1; x <= endX; x += 1) {
    if (x === endX || yAt(x) !== yAt(runStart)) {
      runs.push({
        kind: 'rectangle',
        color,
        x: runStart,
        y: yAt(runStart) - offset,
        width: x - runStart,
        height: thickness,
        coverage,
      });
      runStart = x;
    }
  }
  return runs;
};
