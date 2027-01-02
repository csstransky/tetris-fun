import { describe, expect, it } from 'vitest';
import { dissolve } from '@/graphics/effects/dissolve.ts';
import { sampleScene } from '@/graphics/effects/testScenes.ts';

const dustCount = (power: 1 | 4, progress: number): number =>
  dissolve
    .commands(sampleScene(power, progress))
    .filter(
      (command) => command.kind === 'rectangle' && command.width === 1 && command.height === 1,
    ).length;

describe('dissolve', () => {
  it('holds the rows whole through the impact', () => {
    const sprites = dissolve
      .commands(sampleScene(1, 0.1))
      .filter((command) => command.kind === 'sprite');
    expect(sprites.every((sprite) => (sprite.coverage ?? 1) === 1)).toBe(true);
  });

  it('gives off more dust on a Tetris', () => {
    expect(dustCount(4, 0.55)).toBeGreaterThan(dustCount(1, 0.55) * 4);
  });
});
