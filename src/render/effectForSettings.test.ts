import { describe, expect, it } from 'vitest';
import { fade } from '@/graphics/effects/fade.ts';
import { LINE_CLEAR_THEMES } from '@/graphics/levels/lineClearThemes.ts';
import { effectForSettings } from '@/render/effectForSettings.ts';
import { DEFAULT_EFFECT_SETTINGS } from '@/render/Renderer.ts';

const effects = LINE_CLEAR_THEMES.map((theme) => theme.effect);

describe('effectForSettings', () => {
  it("plays the level's own effect by default", () => {
    for (const effect of effects) {
      expect(effectForSettings(effect, DEFAULT_EFFECT_SETTINGS)).toBe(effect);
    }
  });

  it('always fades on the simple setting', () => {
    for (const effect of effects) {
      expect(
        effectForSettings(effect, { ...DEFAULT_EFFECT_SETTINGS, lineClearEffects: 'simple' }),
      ).toBe(fade);
    }
  });

  it('with flashes off, swaps only effects that cannot play without them', () => {
    for (const effect of effects) {
      expect(effectForSettings(effect, { ...DEFAULT_EFFECT_SETTINGS, flashes: false })).toBe(
        effect.canPlayWithoutFlashes ? effect : fade,
      );
    }
  });
});
