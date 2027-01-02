import { describe, expect, it } from 'vitest';
import { shatter } from '@/graphics/effects/shatter.ts';
import { sampleScene } from '@/graphics/effects/testScenes.ts';

describe('shatter', () => {
  it('breaks every block into four shards', () => {
    expect(shatter.commands(sampleScene(1, 0.35))).toHaveLength(40);
  });

  it('throws shards further on a Tetris', () => {
    const spread = (power: 1 | 4): number => {
      const xs = shatter.commands(sampleScene(power, 0.6)).map((command) => command.x);
      return Math.max(...xs) - Math.min(...xs);
    };
    expect(spread(4)).toBeGreaterThanOrEqual(spread(1));
  });
});
