import { useSyncExternalStore } from 'react';
import { createPlayerSetting } from '@/hooks/playerSetting.ts';
import {
  readParticleSetting,
  resolveParticleSetting,
  saveParticleSetting,
} from '@/lib/particleSetting.ts';
import type { ParticleSetting } from '@/lib/particleSetting.ts';

const particleSetting = createPlayerSetting({
  read: readParticleSetting,
  save: saveParticleSetting,
  resolve: resolveParticleSetting,
});

/**
 * @returns What the background's particles should do: the player's saved choice, or the default for
 *   their motion preference. Updates when either changes.
 */
export const useParticleSetting = (): ParticleSetting =>
  useSyncExternalStore(particleSetting.subscribe, particleSetting.getSnapshot);

/** Saves a new choice and applies it everywhere at once. */
export const updateParticleSetting = particleSetting.update;
