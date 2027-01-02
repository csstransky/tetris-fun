import { beforeEach, describe, expect, it, vi } from 'vitest';
import { noise } from '@/graphics/generators.ts';
import { dissolve } from '@/graphics/effects/dissolve.ts';
import { flameBurst } from '@/graphics/effects/flameBurst.ts';
import { shatter } from '@/graphics/effects/shatter.ts';
import { smokePuff } from '@/graphics/effects/smokePuff.ts';
import { PROGRESS_SAMPLES, sampleScene } from '@/graphics/effects/testScenes.ts';

vi.mock('@/graphics/generators.ts', { spy: true });

describe.each(
  [dissolve, flameBurst, shatter, smokePuff].map((effect) => [effect.name, effect] as const),
)('%s', (_name, effect) => {
  beforeEach(() => {
    vi.mocked(noise).mockClear();
  });

  it('never uses one random number for two things, so its parts move independently', () => {
    let numbersDrawn = 0;
    for (const progress of PROGRESS_SAMPLES) {
      for (const power of [1, 2, 3, 4] as const) {
        vi.mocked(noise).mockClear();
        effect.commands(sampleScene(power, progress));
        const indexes = vi.mocked(noise).mock.calls.map(([, index]) => index);
        expect(new Set(indexes).size).toBe(indexes.length);
        numbersDrawn += indexes.length;
      }
    }
    expect(numbersDrawn).toBeGreaterThan(0);
  });
});
