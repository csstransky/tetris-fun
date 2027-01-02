import { useSyncExternalStore } from 'react';
import { createPlayerSetting } from '@/hooks/playerSetting.ts';
import {
  readEffectSettings,
  resolveEffectSettings,
  saveEffectSettings,
} from '@/lib/effectSettings.ts';
import type { EffectSettings } from '@/render/Renderer.ts';

const effectSettings = createPlayerSetting({
  read: readEffectSettings,
  save: saveEffectSettings,
  resolve: resolveEffectSettings,
});

/**
 * @returns How line clears should look: the player's saved settings, or the defaults for their
 *   motion preference. Updates when either changes.
 */
export const useEffectSettings = (): EffectSettings =>
  useSyncExternalStore(effectSettings.subscribe, effectSettings.getSnapshot);

/** Saves new effect settings and applies them everywhere at once. */
export const updateEffectSettings = effectSettings.update;
