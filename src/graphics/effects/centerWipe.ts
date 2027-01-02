import { BOARD_COLUMNS } from '@/engine/index.ts';
import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import { SPARKLE_FRAMES } from '@/graphics/sprites/effects.ts';
import { followThroughProgress } from '@/graphics/effects/impact.ts';
import { keepInsideWell } from '@/graphics/effects/DrawCommand.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';
import type { LineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import { blockCommand, clearedBlocks } from '@/graphics/effects/parts.ts';

/** Pairs of cells, from the center out, each vanishing on its own step. */
const WIPE_STEPS = BOARD_COLUMNS / 2;
/** The follow-through is cut into this many steps: the wipe, then time for the last sparkles. */
const TOTAL_STEPS = WIPE_STEPS + 2;
/** Steps a sparkle takes to play its frames. */
const SPARKLE_STEPS = 1.5;

/** @returns The step on which a column vanishes: 1 for the two middle columns, 5 at the walls. */
const vanishStep = (column: number): number =>
  Math.floor(Math.abs(column - (BOARD_COLUMNS - 1) / 2)) + 1;

/**
 * The classic wipe: the cells of each row vanish in pairs, from the middle out to the walls in
 * five quick steps, each one popping a sparkle as it goes. Bigger clears pop a second sparkle.
 */
export const centerWipe: LineClearEffect = {
  id: 'center-wipe',
  name: 'Center wipe',
  commands: (scene) => {
    const followThrough = followThroughProgress(scene.progress);
    if (followThrough >= 1) {
      return [];
    }
    const step = followThrough * TOTAL_STEPS;
    const commands: DrawCommand[] = [];
    for (const block of clearedBlocks(scene)) {
      const vanishesAt = vanishStep(block.column);
      if (step < vanishesAt) {
        commands.push(blockCommand(block));
        continue;
      }
      const frameIndex = Math.floor(((step - vanishesAt) / SPARKLE_STEPS) * SPARKLE_FRAMES.length);
      const sparkle = SPARKLE_FRAMES[frameIndex];
      if (sparkle === undefined) {
        continue;
      }
      const offset = (BLOCK_SIZE - sparkle.width) / 2;
      commands.push({ kind: 'sprite', sprite: sparkle, x: block.x + offset, y: block.y + offset });
      if (scene.power >= 3) {
        const drift = block.column < BOARD_COLUMNS / 2 ? -1 : 1;
        commands.push({
          kind: 'sprite',
          sprite: sparkle,
          x: block.x + offset + drift * 5,
          y: block.y + offset - 5,
        });
      }
    }
    return keepInsideWell(commands);
  },
};
