import { BLOCK_SIZE, BLOCK_SPRITES } from '@/graphics/sprites/blocks.ts';
import { followThroughProgress } from '@/render/effects/impact.ts';
import { keepInsideWell } from '@/render/effects/LineClearEffect.ts';
import type { DrawCommand, LineClearEffect } from '@/render/effects/LineClearEffect.ts';

/**
 * The quiet effect: the rows hold still through the impact, then dither away. No movement and
 * no flashes, for the Simple setting and for players who prefer reduced motion.
 */
export const fade: LineClearEffect = {
  id: 'fade',
  name: 'Simple fade',
  commands: (scene) => {
    const coverage = 1 - followThroughProgress(scene.progress);
    if (coverage <= 0) {
      return [];
    }
    const commands: DrawCommand[] = scene.rows.flatMap((row) =>
      row.cells.map((tetromino, column): DrawCommand => ({
        kind: 'sprite',
        sprite: BLOCK_SPRITES[tetromino],
        x: column * BLOCK_SIZE,
        y: row.y,
        coverage,
      })),
    );
    return keepInsideWell(commands);
  },
};
