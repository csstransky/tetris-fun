import { describe, expect, it } from 'vitest';
import {
  PARTICLE_SETTING_STORAGE_KEY,
  ParticleSetting,
  readParticleSetting,
  resolveParticleSetting,
  saveParticleSetting,
} from '@/lib/particleSetting.ts';
import { brokenStorage, memoryStorage } from '@/lib/testStorage.ts';

describe('particle setting storage', () => {
  it.each(Object.values(ParticleSetting))('saves "%s" and reads it back', (setting) => {
    const storage = memoryStorage();
    saveParticleSetting(setting, storage);
    expect(readParticleSetting(storage)).toBe(setting);
  });

  it.each(['', 'sideways', 'null'])('ignores bad saved data: "%s"', (stored) => {
    expect(
      readParticleSetting(memoryStorage({ [PARTICLE_SETTING_STORAGE_KEY]: stored })),
    ).toBeNull();
  });

  it('never throws when storage is missing or broken', () => {
    expect(readParticleSetting(null)).toBeNull();
    expect(readParticleSetting(memoryStorage())).toBeNull();
    expect(readParticleSetting(brokenStorage)).toBeNull();
    expect(() => {
      saveParticleSetting(ParticleSetting.Off, brokenStorage);
    }).not.toThrow();
  });
});

describe('resolveParticleSetting', () => {
  it('uses the saved choice whatever the motion preference', () => {
    expect(resolveParticleSetting(ParticleSetting.Moving, true)).toBe(ParticleSetting.Moving);
  });

  it('stands still by default for players who prefer reduced motion', () => {
    expect(resolveParticleSetting(null, true)).toBe(ParticleSetting.Still);
    expect(resolveParticleSetting(null, false)).toBe(ParticleSetting.Moving);
  });
});
