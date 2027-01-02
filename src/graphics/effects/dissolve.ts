import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import { defineLineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import { followThroughProgress, impactProgress } from '@/graphics/effects/impact.ts';
import { WELL_WIDTH } from '@/graphics/effects/DrawCommand.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';
import { blockCommand, clearedBlocks, randomFor } from '@/graphics/effects/parts.ts';

/** Side of one grain of a block, in art pixels: each block breaks into 4 × 4 of them. */
const GRAIN_SIZE = 4;
const GRAINS_PER_SIDE = BLOCK_SIZE / GRAIN_SIZE;
/**
 * Shares of the follow-through: the front crossing a row, the most a grain lags behind it, and a
 * grain's flight. Together they fill it exactly, so the last grain vanishes as the effect ends.
 */
const SWEEP_SHARE = 0.5;
const LAG_SHARE = 0.1;
const FLIGHT_SHARE = 1 - SWEEP_SHARE - LAG_SHARE;
/** How far the wind carries an average grain at power 1, and how much farther per power. */
const DRIFT = 36;
const DRIFT_PER_POWER = 12;
/** The highest a grain rises over its flight, in art pixels. */
const RISE = 20;

/**
 * Blown away as dust: the wind wears each row down from its far end, and every block it reaches
 * breaks into grains of its own colors that stream across the part already cleared, shrinking
 * until they are gone.
 */
export const dissolve = defineLineClearEffect({
  id: 'dust',
  name: 'Dust',
  draw: (scene) => {
    const { palette } = scene.art;
    const colors = palette.effectColors;
    const followThrough = followThroughProgress(scene.progress);
    const commands: DrawCommand[] = [];
    const blocks = clearedBlocks(scene);

    if (followThrough === 0) {
      commands.push(...blocks.map((block) => blockCommand(block)));
      const glow = 1 - impactProgress(scene.progress);
      for (const row of scene.rows) {
        commands.push(
          {
            kind: 'rectangle',
            color: colors.glow,
            x: 0,
            y: row.y - 1,
            width: WELL_WIDTH,
            height: 1,
            coverage: glow,
          },
          {
            kind: 'rectangle',
            color: colors.glow,
            x: 0,
            y: row.y + BLOCK_SIZE,
            width: WELL_WIDTH,
            height: 1,
            coverage: glow,
          },
        );
      }
      return commands;
    }

    const wind = randomFor(scene, 200) < 0.5 ? 1 : -1;
    const drift = DRIFT + DRIFT_PER_POWER * (scene.power - 1);
    for (const block of blocks) {
      const ramp = palette.ramps[block.tetromino];
      for (let grain = 0; grain < GRAINS_PER_SIDE ** 2; grain += 1) {
        const seedIndex = 1000 + (block.index * GRAINS_PER_SIDE ** 2 + grain) * 3;
        const offsetX = (grain % GRAINS_PER_SIDE) * GRAIN_SIZE;
        const offsetY = Math.floor(grain / GRAINS_PER_SIDE) * GRAIN_SIZE;
        const x = block.x + offsetX;
        const y = block.y + offsetY;
        const distanceFromFarEnd = wind === 1 ? WELL_WIDTH - GRAIN_SIZE - x : x;
        const looseAt =
          (distanceFromFarEnd / WELL_WIDTH) * SWEEP_SHARE + randomFor(scene, seedIndex) * LAG_SHARE;
        const flight = (followThrough - looseAt) / FLIGHT_SHARE;
        if (flight <= 0) {
          commands.push({
            kind: 'sprite',
            sprite: block.sprite,
            x,
            y,
            source: { x: offsetX, y: offsetY, width: GRAIN_SIZE, height: GRAIN_SIZE },
          });
        } else if (flight < 1) {
          const size = Math.ceil(GRAIN_SIZE * (1 - flight));
          commands.push({
            kind: 'rectangle',
            color: flight < 0.5 ? ramp.light : ramp.base,
            x: Math.round(x + wind * flight * drift * (0.5 + randomFor(scene, seedIndex + 1))),
            y: Math.round(y - flight * RISE * randomFor(scene, seedIndex + 2)),
            width: size,
            height: size,
          });
        }
      }
    }
    return commands;
  },
});
