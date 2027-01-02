import { describe, expect, it } from 'vitest';
import { flameBurst } from '@/graphics/effects/flameBurst.ts';
import { sampleScene } from '@/graphics/effects/testScenes.ts';

const flameTops = (power: 1 | 4): number[] =>
  flameBurst
    .commands(sampleScene(power, 0.6))
    .filter((command) => command.kind === 'sprite')
    .map((command) => command.y);

describe('flameBurst', () => {
  it('turns every block into a flame', () => {
    expect(flameTops(1)).toHaveLength(10);
  });

  it('raises the flames higher on a Tetris', () => {
    const bottomRowY = 19 * 16;
    expect(bottomRowY - Math.max(...flameTops(4))).toBeGreaterThan(
      bottomRowY - Math.max(...flameTops(1)),
    );
  });
});
