import { describe, expect, it } from 'vitest';
import {
  EFFECT_SETTINGS_STORAGE_KEY,
  REDUCED_MOTION_EFFECT_SETTINGS,
  readEffectSettings,
  resolveEffectSettings,
  saveEffectSettings,
} from '@/lib/effectSettings.ts';
import type { KeyValueStorage } from '@/lib/highScoreStorage.ts';
import { DEFAULT_EFFECT_SETTINGS } from '@/render/Renderer.ts';

const memoryStorage = (initial: Record<string, string> = {}): KeyValueStorage => {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
  };
};

const brokenStorage: KeyValueStorage = {
  getItem: () => {
    throw new Error('denied');
  },
  setItem: () => {
    throw new Error('full');
  },
};

describe('effect settings storage', () => {
  it('saves settings and reads them back', () => {
    const storage = memoryStorage();
    const settings = { lineClearEffects: 'simple', screenShake: true, flashes: false } as const;
    saveEffectSettings(settings, storage);
    expect(readEffectSettings(storage)).toEqual(settings);
  });

  it.each([
    'not json',
    '{"lineClearEffects":"loud","screenShake":true,"flashes":true}',
    '{}',
    'null',
  ])('ignores bad saved data: %s', (stored) => {
    expect(readEffectSettings(memoryStorage({ [EFFECT_SETTINGS_STORAGE_KEY]: stored }))).toBeNull();
  });

  it('never throws when storage is missing or broken', () => {
    expect(readEffectSettings(null)).toBeNull();
    expect(readEffectSettings(brokenStorage)).toBeNull();
    expect(() => {
      saveEffectSettings(DEFAULT_EFFECT_SETTINGS, brokenStorage);
    }).not.toThrow();
  });
});

describe('resolveEffectSettings', () => {
  it('uses the saved settings whatever the motion preference', () => {
    const saved = { lineClearEffects: 'full', screenShake: false, flashes: true } as const;
    expect(resolveEffectSettings(saved, true)).toBe(saved);
  });

  it('defaults to quiet clears for players who prefer reduced motion', () => {
    expect(resolveEffectSettings(null, true)).toBe(REDUCED_MOTION_EFFECT_SETTINGS);
    expect(resolveEffectSettings(null, false)).toBe(DEFAULT_EFFECT_SETTINGS);
  });
});
