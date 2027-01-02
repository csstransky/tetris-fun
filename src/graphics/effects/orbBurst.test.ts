import { describe, expect, it } from 'vitest';
import { orbBurst } from '@/graphics/effects/orbBurst.ts';
import { sampleScene } from '@/graphics/effects/testScenes.ts';

const orbCount = (power: 1 | 3 | 4, progress: number): number =>
  orbBurst.commands(sampleScene(power, progress)).length;

describe('orbBurst', () => {
  it('sends one ring of at most eight orbs for a single, those inside the well', () => {
    expect(orbCount(1, 0.4)).toBeGreaterThan(0);
    expect(orbCount(1, 0.4)).toBeLessThanOrEqual(8);
  });

  it('sends more rings for bigger clears', () => {
    expect(orbCount(3, 0.6)).toBeGreaterThan(orbCount(1, 0.6));
    expect(orbCount(4, 0.7)).toBeGreaterThan(orbCount(3, 0.7));
  });
});
