import { EFFECT_COLORS } from '@/graphics/palette.ts';
import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import { followThroughProgress, impactProgress } from '@/graphics/effects/impact.ts';
import { WELL_WIDTH, keepInsideWell } from '@/graphics/effects/DrawCommand.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';
import type { LineClearEffect, LineClearPower } from '@/graphics/effects/LineClearEffect.ts';
import { blockCommand, clearedBlocks } from '@/graphics/effects/parts.ts';

/** The core grows through these sizes, in art pixels, like a light switching on in steps. */
const CORE_SIZES = [2, 4, 8, 12, BLOCK_SIZE] as const;
/** How far the glow bleeds past the rows at each power, in art pixels. */
const GLOW_SIZE: Readonly<Record<LineClearPower, number>> = { 1: 1, 2: 2, 3: 3, 4: 4 };

/** A dithered halo around a band of light: denser near it, sparser further out. */
const halo = (y: number, height: number, size: number, strength: number): DrawCommand[] => {
  const rings: DrawCommand[] = [];
  for (let ring = 1; ring <= size; ring += 1) {
    const coverage = strength * (1 - ring / (size + 1)) * 0.75;
    rings.push(
      {
        kind: 'rectangle',
        color: EFFECT_COLORS.glow,
        x: 0,
        y: y - ring,
        width: WELL_WIDTH,
        height: 1,
        coverage,
      },
      {
        kind: 'rectangle',
        color: EFFECT_COLORS.glow,
        x: 0,
        y: y + height + ring - 1,
        width: WELL_WIDTH,
        height: 1,
        coverage,
      },
    );
  }
  return rings;
};

/**
 * An explosion of light: a white core switches on in the middle of every block and grows until
 * the whole row is white, glowing past its edges. Then the band of light narrows to a thread and
 * blinks out.
 */
export const lightBurst: LineClearEffect = {
  id: 'light-burst',
  name: 'Light burst',
  commands: (scene) => {
    const followThrough = followThroughProgress(scene.progress);
    if (followThrough >= 1) {
      return [];
    }
    const commands: DrawCommand[] = [];
    const glowSize = GLOW_SIZE[scene.power];

    if (followThrough === 0) {
      const impact = impactProgress(scene.progress);
      const step = Math.min(Math.floor(impact * CORE_SIZES.length), CORE_SIZES.length - 1);
      const core = CORE_SIZES[step] ?? BLOCK_SIZE;
      const inset = (BLOCK_SIZE - core) / 2;
      for (const block of clearedBlocks(scene)) {
        commands.push(blockCommand(block), {
          kind: 'rectangle',
          color: EFFECT_COLORS.core,
          x: block.x + inset,
          y: block.y + inset,
          width: core,
          height: core,
        });
      }
      for (const row of scene.rows) {
        commands.push(...halo(row.y, BLOCK_SIZE, glowSize, impact));
      }
      return keepInsideWell(commands);
    }

    const remaining = (1 - followThrough) * (1 - followThrough);
    for (const row of scene.rows) {
      const height = Math.max(1, Math.round(BLOCK_SIZE * remaining));
      const y = row.y + Math.round((BLOCK_SIZE - height) / 2);
      const isBlinkingOut = followThrough > 0.8 && Math.floor(followThrough * 40) % 2 === 1;
      if (!isBlinkingOut) {
        commands.push({
          kind: 'rectangle',
          color: EFFECT_COLORS.core,
          x: 0,
          y,
          width: WELL_WIDTH,
          height,
        });
      }
      commands.push(...halo(y, height, glowSize, 1 - followThrough));
    }
    return keepInsideWell(commands);
  },
};
