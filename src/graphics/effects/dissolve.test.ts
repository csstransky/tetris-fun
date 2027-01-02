import { describe, expect, it } from 'vitest';
import { WELL_WIDTH } from '@/graphics/effects/DrawCommand.ts';
import { dissolve } from '@/graphics/effects/dissolve.ts';
import { sampleScene } from '@/graphics/effects/testScenes.ts';

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];

/** @returns Where each grain in the air is, from the left of the well. */
const flyingGrains = (power: 1 | 4, progress: number, seed?: number): readonly number[] =>
  dissolve
    .commands(sampleScene(power, progress, seed))
    .filter((command) => command.kind === 'rectangle')
    .map((command) => command.x);

describe('dissolve', () => {
  it('holds the rows whole through the impact', () => {
    const sprites = dissolve
      .commands(sampleScene(1, 0.1))
      .filter((command) => command.kind === 'sprite');
    expect(sprites).toHaveLength(10);
    expect(sprites.every((sprite) => (sprite.coverage ?? 1) === 1)).toBe(true);
  });

  it.each(SEEDS)('fills the row from end to end with dust (seed %i)', (seed) => {
    const grains = flyingGrains(1, 0.62, seed);
    for (let quarter = 0; quarter < 4; quarter += 1) {
      const start = (quarter * WELL_WIDTH) / 4;
      const inQuarter = grains.filter((x) => x >= start && x < start + WELL_WIDTH / 4);
      expect(inQuarter.length, `quarter ${String(quarter)}`).toBeGreaterThan(5);
    }
  });

  it('keeps dust in the air for most of the clear', () => {
    expect(flyingGrains(1, 0.35).length).toBeGreaterThan(0);
    expect(flyingGrains(1, 0.8).length).toBeGreaterThan(0);
  });

  it('gives off more dust on a Tetris', () => {
    expect(flyingGrains(4, 0.55).length).toBeGreaterThan(flyingGrains(1, 0.55).length * 3);
  });
});
