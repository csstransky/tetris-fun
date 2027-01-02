import type { KeyValueStorage } from '@/lib/highScoreStorage.ts';
import { DEFAULT_EFFECT_SETTINGS } from '@/render/Renderer.ts';
import type { EffectSettings } from '@/render/Renderer.ts';

export const EFFECT_SETTINGS_STORAGE_KEY = 'tetris-fun:effects';

/** Quiet clears with no shake or flash: the default for players who prefer reduced motion. */
export const REDUCED_MOTION_EFFECT_SETTINGS: EffectSettings = {
  lineClearEffects: 'simple',
  screenShake: false,
  flashes: false,
};

/** @returns `localStorage`, or `null` where reading it throws (some privacy modes do). */
const getBrowserStorage = (): KeyValueStorage | null => {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
};

const isEffectSettings = (value: unknown): value is EffectSettings => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    (candidate.lineClearEffects === 'full' || candidate.lineClearEffects === 'simple') &&
    typeof candidate.screenShake === 'boolean' &&
    typeof candidate.flashes === 'boolean'
  );
};

/**
 * Reads the player's saved effect settings. Never throws.
 *
 * @param storage - Defaults to `localStorage`; `null` means no storage is available.
 * @returns The saved settings, or `null` when nothing valid is saved, so the defaults apply.
 */
export const readEffectSettings = (
  storage: KeyValueStorage | null = getBrowserStorage(),
): EffectSettings | null => {
  try {
    const stored = storage?.getItem(EFFECT_SETTINGS_STORAGE_KEY) ?? null;
    if (stored === null) {
      return null;
    }
    const parsed: unknown = JSON.parse(stored);
    return isEffectSettings(parsed)
      ? {
          lineClearEffects: parsed.lineClearEffects,
          screenShake: parsed.screenShake,
          flashes: parsed.flashes,
        }
      : null;
  } catch {
    return null;
  }
};

/**
 * Saves the player's effect settings. Never throws: if storage is full or missing, the settings
 * still apply for this session.
 *
 * @param storage - Defaults to `localStorage`; `null` means no storage is available.
 */
export const saveEffectSettings = (
  settings: EffectSettings,
  storage: KeyValueStorage | null = getBrowserStorage(),
): void => {
  try {
    storage?.setItem(EFFECT_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage full or unavailable: the settings still apply until the page closes.
  }
};

/**
 * @returns The settings to use: the saved ones, or else the defaults for the player's motion
 *   preference.
 */
export const resolveEffectSettings = (
  saved: EffectSettings | null,
  prefersReducedMotion: boolean,
): EffectSettings => {
  if (saved !== null) {
    return saved;
  }
  return prefersReducedMotion ? REDUCED_MOTION_EFFECT_SETTINGS : DEFAULT_EFFECT_SETTINGS;
};
