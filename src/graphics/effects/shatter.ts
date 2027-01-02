import { EFFECT_COLORS } from '@/graphics/palette.ts';
import { BLOCK_SIZE, BLOCK_SPRITES } from '@/graphics/sprites/blocks.ts';
import { followThroughProgress, impactProgress } from '@/graphics/effects/impact.ts';
import { keepInsideWell } from '@/graphics/effects/DrawCommand.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';
import type { LineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import { blockCommand, clearedBlocks, randomFor } from '@/graphics/effects/parts.ts';

/** How hard shards are thrown, in art pixels over the follow-through. */
const SIDEWAYS_SPEED = 10;
const UPWARD_SPEED = 14;
/** Pulls shards back down, in art pixels over the follow-through. */
const GRAVITY = 36;

/**
 * Breaking blocks: a white crack of light at the contact, then each block bursts into quarters
 * thrown up and out from its center, harder for bigger clears. They fade out before they land.
 */
export const shatter: LineClearEffect = {
  id: 'shatter',
  name: 'Shatter',
  commands: (scene) => {
    const followThrough = followThroughProgress(scene.progress);
    if (followThrough >= 1) {
      return [];
    }
    const commands: DrawCommand[] = [];
    const blocks = clearedBlocks(scene);

    if (followThrough === 0) {
      const flash = 0.75 * (1 - impactProgress(scene.progress));
      for (const block of blocks) {
        commands.push(blockCommand(block), {
          kind: 'rectangle',
          color: EFFECT_COLORS.core,
          x: block.x,
          y: block.y,
          width: BLOCK_SIZE,
          height: BLOCK_SIZE,
          coverage: flash,
        });
      }
      return keepInsideWell(commands);
    }

    const shardsAcross = 2;
    const shardSize = BLOCK_SIZE / shardsAcross;
    const throwStrength = 0.75 + scene.power * 0.25;
    const coverage = 1 - followThrough * followThrough;
    for (const block of blocks) {
      for (let shardRow = 0; shardRow < shardsAcross; shardRow += 1) {
        for (let shardColumn = 0; shardColumn < shardsAcross; shardColumn += 1) {
          const seedIndex = 3000 + block.index * 16 + shardRow * shardsAcross + shardColumn;
          const outward = (shardColumn + 0.5) / shardsAcross - 0.5;
          const sideways =
            outward * 2 * SIDEWAYS_SPEED * throwStrength * (0.6 + randomFor(scene, seedIndex));
          const upward =
            UPWARD_SPEED *
            (0.5 + randomFor(scene, seedIndex + 1)) *
            (1 - shardRow / shardsAcross / 2);
          commands.push({
            kind: 'sprite',
            sprite: BLOCK_SPRITES[block.tetromino],
            x: Math.round(block.x + shardColumn * shardSize + sideways * followThrough),
            y: Math.round(
              block.y +
                shardRow * shardSize -
                upward * followThrough +
                GRAVITY * followThrough * followThrough,
            ),
            source: {
              x: shardColumn * shardSize,
              y: shardRow * shardSize,
              width: shardSize,
              height: shardSize,
            },
            coverage,
          });
        }
      }
    }
    return keepInsideWell(commands);
  },
};
