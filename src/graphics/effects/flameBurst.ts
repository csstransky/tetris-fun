import { EFFECT_COLORS } from '@/graphics/palette.ts';
import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import { FLAME_FRAMES } from '@/graphics/sprites/effects.ts';
import { followThroughProgress, impactProgress } from '@/graphics/effects/impact.ts';
import { keepInsideWell } from '@/graphics/effects/DrawCommand.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';
import type { LineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import { blockCommand, clearedBlocks, randomFor, scaledCount } from '@/graphics/effects/parts.ts';

/** Share of the follow-through the flames flicker before they gutter low. */
const FLICKER_SHARE = 0.65;
/** Flame flickers over the follow-through. */
const FLICKERS = 9;
/** How far flames rise at power 1, in art pixels; more at higher power. */
const FLAME_RISE = 3;
/** Embers each row throws at power 1, and how high they fly. */
const EMBERS_PER_ROW = 3;
const EMBER_RISE = 26;

/**
 * Burning up: the blocks glow hot through the impact, then each one goes up in a flickering
 * flame that rises, gutters low and goes out, throwing a few embers.
 */
export const flameBurst: LineClearEffect = {
  id: 'flame-burst',
  name: 'Flame burst',
  commands: (scene) => {
    const followThrough = followThroughProgress(scene.progress);
    if (followThrough >= 1) {
      return [];
    }
    const commands: DrawCommand[] = [];
    const blocks = clearedBlocks(scene);

    if (followThrough === 0) {
      const heat = 0.25 + 0.5 * impactProgress(scene.progress);
      for (const block of blocks) {
        commands.push(blockCommand(block), {
          kind: 'rectangle',
          color: EFFECT_COLORS.flameLight,
          x: block.x,
          y: block.y,
          width: BLOCK_SIZE,
          height: BLOCK_SIZE,
          coverage: heat,
        });
      }
      return keepInsideWell(commands);
    }

    const rise = Math.round(followThrough * FLAME_RISE * scene.power);
    const coverage = followThrough < 0.6 ? 1 : 1 - (followThrough - 0.6) / 0.4;
    for (const block of blocks) {
      const frame =
        followThrough < FLICKER_SHARE
          ? FLAME_FRAMES[(Math.floor(followThrough * FLICKERS) + block.column) % 2]
          : FLAME_FRAMES[2];
      if (frame !== undefined) {
        commands.push({ kind: 'sprite', sprite: frame, x: block.x, y: block.y - rise, coverage });
      }
    }

    const embersPerRow = scaledCount(scene, EMBERS_PER_ROW);
    scene.rows.forEach((row, rowNumber) => {
      for (let ember = 0; ember < embersPerRow; ember += 1) {
        const seedIndex = 5000 + rowNumber * 32 + ember;
        const life = followThrough / (0.6 + randomFor(scene, seedIndex) * 0.3);
        if (life >= 1) {
          continue;
        }
        const x = randomFor(scene, seedIndex + 1) * row.cells.length * BLOCK_SIZE;
        const sway = Math.sin((life + randomFor(scene, seedIndex + 2)) * Math.PI * 4) * 2;
        commands.push({
          kind: 'rectangle',
          color: life < 0.5 ? EFFECT_COLORS.flameCore : EFFECT_COLORS.flameBase,
          x: Math.round(x + sway),
          y: Math.round(row.y + BLOCK_SIZE / 2 - life * EMBER_RISE),
          width: 1,
          height: 1,
        });
      }
    });
    return keepInsideWell(commands);
  },
};
