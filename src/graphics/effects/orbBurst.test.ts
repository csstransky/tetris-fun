import { describe, expect, it } from 'vitest';
import { WELL_WIDTH, commandBounds } from '@/graphics/effects/DrawCommand.ts';
import { orbBurst } from '@/graphics/effects/orbBurst.ts';
import { sampleScene } from '@/graphics/effects/testScenes.ts';

const orbCount = (power: 1 | 3 | 4, progress: number): number =>
  orbBurst.commands(sampleScene(power, progress)).length;

/** Just after the impact, when each ring is still a tight cluster around its center. */
const SETTING_OFF = 0.31;

describe('orbBurst', () => {
  it('sends one ring of eight orbs from each of three places for a single', () => {
    expect(orbCount(1, SETTING_OFF)).toBe(24);
  });

  it('centers the bursts on the thirds of the row', () => {
    const centers = orbBurst.commands(sampleScene(4, SETTING_OFF)).map((command) => {
      const { x, width } = commandBounds(command);
      return x + width / 2;
    });
    for (const third of [0, 1, 2]) {
      const burst = centers.filter((center) => Math.floor((center / WELL_WIDTH) * 3) === third);
      const middle = (Math.min(...burst) + Math.max(...burst)) / 2;
      expect(Math.abs(middle - ((third + 0.5) / 3) * WELL_WIDTH)).toBeLessThanOrEqual(1);
    }
  });

  it('sends more rings for bigger clears', () => {
    expect(orbCount(3, 0.6)).toBeGreaterThan(orbCount(1, 0.6));
    expect(orbCount(4, 0.7)).toBeGreaterThan(orbCount(3, 0.7));
  });
});
