import { getBrowserStorage } from '@/lib/browserStorage.ts';
import type { KeyValueStorage } from '@/lib/browserStorage.ts';

export const PARTICLE_SETTING_STORAGE_KEY = 'tetris-fun:particles';

/** What the petals, snow and other specks in front of the background do. */
export const ParticleSetting = {
  Moving: 'moving',
  /** Shown, but standing still. */
  Still: 'still',
  Off: 'off',
} as const;
export type ParticleSetting = (typeof ParticleSetting)[keyof typeof ParticleSetting];

const isParticleSetting = (value: string | null): value is ParticleSetting =>
  Object.values<string | null>(ParticleSetting).includes(value);

/**
 * Reads the player's saved choice. Never throws.
 *
 * @param storage - Defaults to `localStorage`; `null` means no storage is available.
 * @returns The saved choice, or `null` when nothing valid is saved, so the default applies.
 */
export const readParticleSetting = (
  storage: KeyValueStorage | null = getBrowserStorage(),
): ParticleSetting | null => {
  try {
    const stored = storage?.getItem(PARTICLE_SETTING_STORAGE_KEY) ?? null;
    return isParticleSetting(stored) ? stored : null;
  } catch {
    return null;
  }
};

/**
 * Saves the player's choice. Never throws: if storage is full or missing, the choice still applies
 * for this session.
 *
 * @param storage - Defaults to `localStorage`; `null` means no storage is available.
 */
export const saveParticleSetting = (
  setting: ParticleSetting,
  storage: KeyValueStorage | null = getBrowserStorage(),
): void => {
  try {
    storage?.setItem(PARTICLE_SETTING_STORAGE_KEY, setting);
  } catch {
    // Storage full or unavailable: the choice still applies until the page closes.
  }
};

/** @returns The saved choice, or else the default for the player's motion preference. */
export const resolveParticleSetting = (
  saved: ParticleSetting | null,
  prefersReducedMotion: boolean,
): ParticleSetting =>
  saved ?? (prefersReducedMotion ? ParticleSetting.Still : ParticleSetting.Moving);
