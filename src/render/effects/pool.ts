import { noise } from '@/graphics/generators.ts';
import { centerWipe } from '@/render/effects/centerWipe.ts';
import { dissolve } from '@/render/effects/dissolve.ts';
import { fade } from '@/render/effects/fade.ts';
import { flameBurst } from '@/render/effects/flameBurst.ts';
import { katanaSlash } from '@/render/effects/katanaSlash.ts';
import { lightBurst } from '@/render/effects/lightBurst.ts';
import { orbBurst } from '@/render/effects/orbBurst.ts';
import { shatter } from '@/render/effects/shatter.ts';
import { smokePuff } from '@/render/effects/smokePuff.ts';
import type { LineClearEffect } from '@/render/effects/LineClearEffect.ts';

/** Every effect a line clear can play; one is picked at random for each clear. */
export const LINE_CLEAR_EFFECTS: readonly LineClearEffect[] = [
  katanaSlash,
  dissolve,
  lightBurst,
  centerWipe,
  shatter,
  smokePuff,
  orbBurst,
  flameBurst,
];

/**
 * The noise index the pick draws from. Effects draw from 0 up through `randomFor`, so a negative
 * index keeps the pick from deciding an effect's own random choices.
 */
const PICK_NOISE_INDEX = -1;

/** @returns The effect for the clear with this seed: random, but the same for its every frame. */
export const pickLineClearEffect = (seed: number): LineClearEffect => {
  const index = Math.floor(noise(seed, PICK_NOISE_INDEX) * LINE_CLEAR_EFFECTS.length);
  return LINE_CLEAR_EFFECTS[index] ?? fade;
};
