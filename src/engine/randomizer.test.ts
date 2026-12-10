import { describe, expect, it } from 'vitest';
import { createSevenBag, drawFromBag, nextRandom } from '@/engine/randomizer.ts';
import { ALL_TETROMINOES } from '@/engine/tetrominoes.ts';
import type { SevenBag, Tetromino } from '@/engine/types.ts';

const drawMany = (seed: number, count: number): Tetromino[] => {
  const pieces: Tetromino[] = [];
  let bag: SevenBag = createSevenBag(seed);
  for (let drawIndex = 0; drawIndex < count; drawIndex += 1) {
    const result = drawFromBag(bag);
    pieces.push(result.tetromino);
    bag = result.bag;
  }
  return pieces;
};

describe('nextRandom', () => {
  it('produces values in [0, 1) and is deterministic for a seed', () => {
    let seed = 42;
    const values: number[] = [];
    for (let index = 0; index < 1000; index += 1) {
      const result = nextRandom(seed);
      values.push(result.value);
      seed = result.nextSeed;
    }
    expect(values.every((value) => value >= 0 && value < 1)).toBe(true);
    expect(nextRandom(42)).toEqual(nextRandom(42));
    expect(nextRandom(42).value).not.toBe(nextRandom(43).value);
  });
});

describe('seven-bag randomizer', () => {
  it.each([1, 7, 12345, 987654321])('deals every piece exactly once per bag (seed %i)', (seed) => {
    const pieces = drawMany(seed, 7 * 20);
    for (let bagIndex = 0; bagIndex < 20; bagIndex += 1) {
      const bagPieces = pieces.slice(bagIndex * 7, bagIndex * 7 + 7);
      expect(new Set(bagPieces)).toEqual(new Set(ALL_TETROMINOES));
    }
  });

  it('never deals the same piece more than twice in a row', () => {
    const pieces = drawMany(2024, 7 * 200);
    let longestRun = 1;
    let currentRun = 1;
    for (let index = 1; index < pieces.length; index += 1) {
      currentRun = pieces[index] === pieces[index - 1] ? currentRun + 1 : 1;
      longestRun = Math.max(longestRun, currentRun);
    }
    expect(longestRun).toBeLessThanOrEqual(2);
  });

  it('replays the same sequence from the same seed', () => {
    expect(drawMany(99, 50)).toEqual(drawMany(99, 50));
    expect(drawMany(99, 50)).not.toEqual(drawMany(100, 50));
  });

  it('does not mutate the bag it draws from', () => {
    const bag = drawFromBag(createSevenBag(5)).bag;
    const snapshot = [...bag.remaining];
    drawFromBag(bag);
    expect(bag.remaining).toEqual(snapshot);
  });
});
