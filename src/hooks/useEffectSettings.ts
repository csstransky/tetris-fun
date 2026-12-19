import { useSyncExternalStore } from 'react';
import {
  readEffectSettings,
  resolveEffectSettings,
  saveEffectSettings,
} from '@/lib/effectSettings.ts';
import type { EffectSettings } from '@/render/Renderer.ts';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** The player's saved choice, read once per page; `null` until they change a setting. */
let savedSettings: EffectSettings | null = readEffectSettings();
const listeners = new Set<() => void>();

const subscribe = (onChange: () => void): (() => void) => {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  listeners.add(onChange);
  query.addEventListener('change', onChange);
  return () => {
    listeners.delete(onChange);
    query.removeEventListener('change', onChange);
  };
};

/** Returns stored references only (the saved object or a constant), as the selector rule asks. */
const getSnapshot = (): EffectSettings =>
  resolveEffectSettings(savedSettings, window.matchMedia(REDUCED_MOTION_QUERY).matches);

/**
 * @returns How line clears should look: the player's saved settings, or the defaults for their
 *   motion preference. Updates when either changes.
 */
export const useEffectSettings = (): EffectSettings => useSyncExternalStore(subscribe, getSnapshot);

/** Saves new effect settings and applies them everywhere at once. */
export const updateEffectSettings = (settings: EffectSettings): void => {
  savedSettings = settings;
  saveEffectSettings(settings);
  for (const listener of listeners) {
    listener();
  }
};
