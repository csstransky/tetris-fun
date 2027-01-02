import { describe, expect, it } from 'vitest';
import {
  gravityIntervalMilliseconds,
  levelForTotalLines,
  lineClearDurationMilliseconds,
  scoreForClearedLines,
} from '@/engine/scoring.ts';

describe('scoreForClearedLines', () => {
  it.each([
    [0, 1, 0],
    [1, 1, 100],
    [2, 1, 300],
    [3, 1, 500],
    [4, 1, 800],
    [4, 3, 2400],
  ])('%i lines at level %i scores %i', (lines, level, expected) => {
    expect(scoreForClearedLines(lines, level)).toBe(expected);
  });
});

describe('levelForTotalLines', () => {
  it('starts at level 1 and rises every 10 lines', () => {
    expect(levelForTotalLines(0)).toBe(1);
    expect(levelForTotalLines(9)).toBe(1);
    expect(levelForTotalLines(10)).toBe(2);
    expect(levelForTotalLines(25)).toBe(3);
  });
});

describe('gravityIntervalMilliseconds', () => {
  it('follows the guideline curve', () => {
    expect(gravityIntervalMilliseconds(1)).toBeCloseTo(1000);
    expect(gravityIntervalMilliseconds(2)).toBeCloseTo(793);
    expect(gravityIntervalMilliseconds(10)).toBeCloseTo(64.15, 1);
  });

  it('gets strictly faster up to the cap and stays fixed beyond it', () => {
    for (let level = 1; level < 20; level += 1) {
      expect(gravityIntervalMilliseconds(level + 1)).toBeLessThan(
        gravityIntervalMilliseconds(level),
      );
    }
    expect(gravityIntervalMilliseconds(30)).toBe(gravityIntervalMilliseconds(20));
    expect(gravityIntervalMilliseconds(20)).toBeGreaterThan(0);
  });
});

describe('lineClearDurationMilliseconds', () => {
  it.each([
    [1, 1, 190],
    [4, 1, 400],
    [1, 10, 147.25],
    [4, 10, 310],
    [1, 17, 114],
    [4, 17, 240],
  ])('%i lines at level %i pause for %f ms', (lines, level, expected) => {
    expect(lineClearDurationMilliseconds(lines, level)).toBeCloseTo(expected);
  });

  it('grows by the same amount for every extra line', () => {
    const single = lineClearDurationMilliseconds(1, 5);
    const step = lineClearDurationMilliseconds(2, 5) - single;
    expect(step).toBeGreaterThan(0);
    expect(lineClearDurationMilliseconds(3, 5) - single).toBeCloseTo(step * 2);
    expect(lineClearDurationMilliseconds(4, 5) - single).toBeCloseTo(step * 3);
  });

  it('is never longer at a higher level, and stops shrinking at the floor', () => {
    for (let level = 1; level < 25; level += 1) {
      expect(lineClearDurationMilliseconds(4, level + 1)).toBeLessThanOrEqual(
        lineClearDurationMilliseconds(4, level),
      );
    }
    expect(lineClearDurationMilliseconds(4, 30)).toBe(lineClearDurationMilliseconds(4, 17));
    expect(lineClearDurationMilliseconds(4, 0)).toBe(lineClearDurationMilliseconds(4, 1));
  });
});
