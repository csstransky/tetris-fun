import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import type { EffectColors } from '@/graphics/palettes/BlockPalette.ts';
import { defineLineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import { followThroughProgress, impactProgress } from '@/graphics/effects/impact.ts';
import { WELL_WIDTH } from '@/graphics/effects/DrawCommand.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';
import type { LineClearScene } from '@/graphics/effects/LineClearEffect.ts';
import { clampToUnit, easeOut } from '@/graphics/effects/easing.ts';
import { blockCommand, clearedBlocks, randomFor, steppedLine } from '@/graphics/effects/parts.ts';

/** The slash crosses the well in this long: two frames, a smear rather than a sweep. */
const SWEEP_MILLISECONDS = 33;
const MINIMUM_ANGLE_DEGREES = 2;
const ANGLE_RANGE_DEGREES = 4;
/** How far the top halves slide up and the bottom halves fall, in art pixels. */
const SLIDE_DISTANCE = 6;
const FALL_DISTANCE = 14;
/** Keeps both halves of a cut block at least this tall, so neither becomes a sliver. */
const MINIMUM_HALF = 3;

/**
 * The slope of the slash across one row: a few degrees, a different tilt for every row and every
 * clear, and alternating direction from row to row so a big clear's slashes cross.
 */
const slopeForRow = (scene: LineClearScene, rowNumber: number): number => {
  const degrees = MINIMUM_ANGLE_DEGREES + ANGLE_RANGE_DEGREES * randomFor(scene, rowNumber);
  const startsUp = randomFor(scene, 100) < 0.5;
  const direction = (rowNumber % 2 === 0) === startsUp ? -1 : 1;
  return Math.tan((degrees * Math.PI) / 180) * direction;
};

/** @returns The slash's height at `x`, through the middle of the row. */
const slashY = (rowY: number, slope: number, x: number): number =>
  rowY + BLOCK_SIZE / 2 + slope * (x - WELL_WIDTH / 2);

/** A white core with a cold edge either side; `length` is how far it has crossed the well. */
const streak = (
  colors: EffectColors,
  rowY: number,
  slope: number,
  length: number,
  thickness: number,
  coverage: number,
): readonly DrawCommand[] => {
  const end = { x: length, y: slashY(rowY, slope, length) };
  const start = { x: 0, y: slashY(rowY, slope, 0) };
  return [
    ...steppedLine(start, end, thickness + 2, colors.edge, coverage * 0.5),
    ...steppedLine(start, end, thickness, colors.core, coverage),
  ];
};

/** On a Tetris, a great X slash over the whole clear. */
const crossSlash = (scene: LineClearScene, coverage: number): readonly DrawCommand[] => {
  const top = (scene.rows[0]?.y ?? 0) - BLOCK_SIZE / 2;
  const bottom = (scene.rows.at(-1)?.y ?? 0) + BLOCK_SIZE * 1.5;
  const { core } = scene.art.palette.effectColors;
  return [
    ...steppedLine({ x: 0, y: top }, { x: WELL_WIDTH, y: bottom }, 2, core, coverage),
    ...steppedLine({ x: 0, y: bottom }, { x: WELL_WIDTH, y: top }, 2, core, coverage),
  ];
};

/**
 * A katana cut: a white streak whips across each row in two frames and hangs there through the
 * hit-stop. Then every block falls apart along the cut, the top halves sliding up and the
 * bottom halves dropping away, both fading out.
 */
export const katanaSlash = defineLineClearEffect({
  id: 'katana-slash',
  name: 'Katana slash',
  draw: (scene) => {
    const { effectColors } = scene.art.palette;
    const followThrough = followThroughProgress(scene.progress);
    const slopes = scene.rows.map((_row, rowNumber) => slopeForRow(scene, rowNumber));
    const commands: DrawCommand[] = [];

    if (followThrough === 0) {
      const sweep = clampToUnit(scene.elapsedMilliseconds / SWEEP_MILLISECONDS);
      const thickness = impactProgress(scene.progress) < 0.5 ? 1 : 3;
      commands.push(...clearedBlocks(scene).map((block) => blockCommand(block)));
      scene.rows.forEach((row, rowNumber) => {
        commands.push(
          ...streak(effectColors, row.y, slopes[rowNumber] ?? 0, sweep * WELL_WIDTH, thickness, 1),
        );
      });
      if (scene.power === 4 && impactProgress(scene.progress) >= 0.5) {
        commands.push(...crossSlash(scene, 1));
      }
      return commands;
    }

    const slide = Math.round(easeOut(followThrough) * SLIDE_DISTANCE);
    const fall = Math.round(followThrough * followThrough * FALL_DISTANCE);
    const coverage = 1 - followThrough;
    for (const block of clearedBlocks(scene)) {
      const slope = slopes[block.rowNumber] ?? 0;
      const cut = Math.round(slashY(block.y, slope, block.x + BLOCK_SIZE / 2) - block.y);
      const split = Math.min(Math.max(cut, MINIMUM_HALF), BLOCK_SIZE - MINIMUM_HALF);
      const { sprite } = block;
      commands.push(
        {
          kind: 'sprite',
          sprite,
          x: block.x - Math.round(slide * 0.5),
          y: block.y - slide,
          source: { x: 0, y: 0, width: BLOCK_SIZE, height: split },
          coverage,
        },
        {
          kind: 'sprite',
          sprite,
          x: block.x + Math.round(slide * 0.5),
          y: block.y + split + fall,
          source: { x: 0, y: split, width: BLOCK_SIZE, height: BLOCK_SIZE - split },
          coverage,
        },
      );
    }
    const streakCoverage = 1 - followThrough * 3;
    if (streakCoverage > 0) {
      scene.rows.forEach((row, rowNumber) => {
        commands.push(
          ...streak(effectColors, row.y, slopes[rowNumber] ?? 0, WELL_WIDTH, 1, streakCoverage),
        );
      });
      if (scene.power === 4) {
        commands.push(...crossSlash(scene, streakCoverage));
      }
    }
    return commands;
  },
});
