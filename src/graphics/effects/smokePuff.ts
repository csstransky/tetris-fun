import { EFFECT_COLORS } from '@/graphics/palette.ts';
import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import { GEM_SPRITES, SMOKE_PUFF_FRAMES } from '@/graphics/sprites/effects.ts';
import { followThroughProgress, impactProgress } from '@/graphics/effects/impact.ts';
import { keepInsideWell } from '@/graphics/effects/DrawCommand.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';
import type { LineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import { easeOut } from '@/graphics/effects/easing.ts';
import { blockCommand, clearedBlocks, randomFor, scaledCount } from '@/graphics/effects/parts.ts';

/** Share of the follow-through the smoke takes to play its frames. */
const SMOKE_SHARE = 0.8;
/** Gems each row scatters at power 1. */
const GEMS_PER_ROW = 2;
/** How high gems pop, in art pixels, and how far they drift sideways. */
const GEM_RISE = 24;
const GEM_DRIFT = 12;
/** Share of the follow-through gems take to reach the top of their arc, where they fade. */
const GEM_RISE_SHARE = 0.6;

/**
 * A defeated foe's farewell: the blocks flash white at the contact, then each bursts into a puff
 * of smoke while gems in the pieces' colors pop up out of it and wink out at the top of their
 * arc.
 */
export const smokePuff: LineClearEffect = {
  id: 'smoke-puff',
  name: 'Smoke puff',
  commands: (scene) => {
    const followThrough = followThroughProgress(scene.progress);
    if (followThrough >= 1) {
      return [];
    }
    const commands: DrawCommand[] = [];
    const blocks = clearedBlocks(scene);

    if (followThrough === 0) {
      const isWhite = impactProgress(scene.progress) < 0.6;
      for (const block of blocks) {
        commands.push(
          isWhite
            ? {
                kind: 'rectangle',
                color: EFFECT_COLORS.core,
                x: block.x,
                y: block.y,
                width: BLOCK_SIZE,
                height: BLOCK_SIZE,
              }
            : blockCommand(block),
        );
      }
      return keepInsideWell(commands);
    }

    const smokeFrame =
      SMOKE_PUFF_FRAMES[Math.floor((followThrough / SMOKE_SHARE) * SMOKE_PUFF_FRAMES.length)];
    if (smokeFrame !== undefined) {
      for (const block of blocks) {
        commands.push({ kind: 'sprite', sprite: smokeFrame, x: block.x, y: block.y });
      }
    }

    const rise = easeOut(Math.min(followThrough / GEM_RISE_SHARE, 1));
    const gemCoverage =
      followThrough < GEM_RISE_SHARE ? 1 : 1 - (followThrough - GEM_RISE_SHARE) / 0.25;
    const gemsPerRow = scaledCount(scene, GEMS_PER_ROW);
    scene.rows.forEach((row, rowNumber) => {
      for (let gem = 0; gem < gemsPerRow; gem += 1) {
        const seedIndex = 4000 + rowNumber * 32 + gem;
        const column = Math.floor(randomFor(scene, seedIndex) * row.cells.length);
        const tetromino = row.cells[column];
        if (tetromino === undefined) {
          continue;
        }
        const sprite = GEM_SPRITES[tetromino];
        const drift = (randomFor(scene, seedIndex + 1) - 0.5) * 2 * GEM_DRIFT;
        const height = GEM_RISE * (0.6 + randomFor(scene, seedIndex + 2) * 0.6);
        commands.push({
          kind: 'sprite',
          sprite,
          x: Math.round(column * BLOCK_SIZE + (BLOCK_SIZE - sprite.width) / 2 + drift * rise),
          y: Math.round(row.y + (BLOCK_SIZE - sprite.height) / 2 - height * rise),
          coverage: gemCoverage,
        });
      }
    });
    return keepInsideWell(commands);
  },
};
