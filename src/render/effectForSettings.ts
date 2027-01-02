import { fade } from '@/graphics/effects/fade.ts';
import type { LineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import type { EffectSettings } from '@/render/Renderer.ts';

/**
 * @returns The level's own effect, or the quiet fade when the player asked for simple clears, or
 *   turned flashes off and the effect is nothing without them.
 */
export const effectForSettings = (
  effect: LineClearEffect,
  settings: EffectSettings,
): LineClearEffect => {
  const isTooBright = !settings.flashes && !effect.canPlayWithoutFlashes;
  return settings.lineClearEffects === 'simple' || isTooBright ? fade : effect;
};
