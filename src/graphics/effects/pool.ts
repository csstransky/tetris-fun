import { noise } from '@/graphics/generators.ts';
import { centerWipe } from '@/graphics/effects/centerWipe.ts';
import { dissolve } from '@/graphics/effects/dissolve.ts';
import { fade } from '@/graphics/effects/fade.ts';
import { flameBurst } from '@/graphics/effects/flameBurst.ts';
import { katanaSlash } from '@/graphics/effects/katanaSlash.ts';
import { lightBurst } from '@/graphics/effects/lightBurst.ts';
import { orbBurst } from '@/graphics/effects/orbBurst.ts';
import { shatter } from '@/graphics/effects/shatter.ts';
import { smokePuff } from '@/graphics/effects/smokePuff.ts';
import type { LineClearEffect } from '@/graphics/effects/LineClearEffect.ts';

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

const EFFECTS_WITHOUT_FLASHES = LINE_CLEAR_EFFECTS.filter((effect) => effect.canPlayWithoutFlashes);

/**
 * @param allowsFlashes - `false` leaves out the effects that cannot play without flashing.
 * @returns The effect for the clear with this seed: random, but the same for its every frame.
 */
export const pickLineClearEffect = (seed: number, allowsFlashes = true): LineClearEffect => {
  const effects = allowsFlashes ? LINE_CLEAR_EFFECTS : EFFECTS_WITHOUT_FLASHES;
  const index = Math.floor(noise(seed, PICK_NOISE_INDEX) * effects.length);
  return effects[index] ?? fade;
};
