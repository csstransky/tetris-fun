import { noise } from '@/graphics/generators.ts';
import { fade } from '@/render/effects/fade.ts';
import type { LineClearEffect } from '@/render/effects/LineClearEffect.ts';

/** Every effect a line clear can play; one is picked at random for each clear. */
export const LINE_CLEAR_EFFECTS: readonly LineClearEffect[] = [fade];

/** @returns The effect for the clear with this seed: random, but the same for its every frame. */
export const pickLineClearEffect = (seed: number): LineClearEffect => {
  const index = Math.floor(noise(seed, 0) * LINE_CLEAR_EFFECTS.length);
  return LINE_CLEAR_EFFECTS[index] ?? fade;
};
