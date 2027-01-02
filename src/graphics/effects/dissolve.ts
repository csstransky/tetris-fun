import { BOARD_COLUMNS } from '@/engine/index.ts';
import { EFFECT_COLORS, TETROMINO_RAMPS } from '@/graphics/palette.ts';
import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import { followThroughProgress, impactProgress } from '@/graphics/effects/impact.ts';
import { WELL_WIDTH, keepInsideWell } from '@/graphics/effects/DrawCommand.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';
import type { LineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import { clampToUnit } from '@/graphics/effects/easing.ts';
import { blockCommand, clearedBlocks, randomFor, scaledCount } from '@/graphics/effects/parts.ts';

/** Share of the follow-through the front takes to cross a row. */
const SWEEP_SHARE = 0.45;
/** Share of the follow-through one speck of dust lives. */
const DUST_LIFE = 0.4;
/** Specks each block gives off at power 1. */
const DUST_PER_BLOCK = 3;
/** How far dust rises and drifts with the wind over its life, in art pixels. */
const DUST_RISE = 14;
const DUST_DRIFT = 10;

/**
 * Crumbling into dust: a front sweeps across each row from one side, and each block it reaches
 * comes apart pixel by pixel into specks that drift up on the wind, darkening through the
 * block's own colors until they are gone.
 */
export const dissolve: LineClearEffect = {
  id: 'dust',
  name: 'Dust',
  commands: (scene) => {
    const followThrough = followThroughProgress(scene.progress);
    if (followThrough >= 1) {
      return [];
    }
    const commands: DrawCommand[] = [];
    const blocks = clearedBlocks(scene);

    if (followThrough === 0) {
      commands.push(...blocks.map((block) => blockCommand(block)));
      const glow = 1 - impactProgress(scene.progress);
      for (const row of scene.rows) {
        commands.push(
          {
            kind: 'rectangle',
            color: EFFECT_COLORS.glow,
            x: 0,
            y: row.y - 1,
            width: WELL_WIDTH,
            height: 1,
            coverage: glow,
          },
          {
            kind: 'rectangle',
            color: EFFECT_COLORS.glow,
            x: 0,
            y: row.y + BLOCK_SIZE,
            width: WELL_WIDTH,
            height: 1,
            coverage: glow,
          },
        );
      }
      return keepInsideWell(commands);
    }

    const fromLeft = randomFor(scene, 200) < 0.5;
    const wind = fromLeft ? 1 : -1;
    const dustPerBlock = scaledCount(scene, DUST_PER_BLOCK);
    for (const block of blocks) {
      const order = fromLeft ? block.column : BOARD_COLUMNS - 1 - block.column;
      const reachedAt = (order / (BOARD_COLUMNS - 1)) * SWEEP_SHARE;
      const crumbled = clampToUnit((followThrough - reachedAt) / (1 - SWEEP_SHARE - DUST_LIFE / 2));
      if (crumbled < 1) {
        commands.push(blockCommand(block, block.x, block.y, 1 - crumbled));
      }
      const ramp = TETROMINO_RAMPS[block.tetromino];
      for (let speck = 0; speck < dustPerBlock; speck += 1) {
        const seedIndex = 1000 + block.index * 16 + speck;
        const bornAt = reachedAt + randomFor(scene, seedIndex) * 0.1;
        const life = (followThrough - bornAt) / DUST_LIFE;
        if (life <= 0 || life >= 1) {
          continue;
        }
        const startX = block.x + Math.floor(randomFor(scene, seedIndex + 7) * BLOCK_SIZE);
        const startY = block.y + Math.floor(randomFor(scene, seedIndex + 13) * BLOCK_SIZE);
        const color = life < 0.33 ? ramp.light : life < 0.66 ? ramp.base : ramp.shadow;
        commands.push({
          kind: 'rectangle',
          color,
          x: Math.round(
            startX + wind * life * DUST_DRIFT * (0.5 + randomFor(scene, seedIndex + 3)),
          ),
          y: Math.round(startY - life * DUST_RISE),
          width: 1,
          height: 1,
        });
      }
    }
    return keepInsideWell(commands);
  },
};
