import { describe, expect, it } from 'vitest';
import { HIGH_SCORE_STORAGE_KEY, readHighScore, saveHighScore } from '@/lib/highScoreStorage.ts';
import { brokenStorage, memoryStorage } from '@/lib/testStorage.ts';

describe('readHighScore', () => {
  it('returns 0 when nothing is stored or storage is unavailable', () => {
    expect(readHighScore(memoryStorage())).toBe(0);
    expect(readHighScore(null)).toBe(0);
  });

  it.each(['abc', '-5', '1.5', 'Infinity', ''])('treats malformed value "%s" as 0', (stored) => {
    expect(readHighScore(memoryStorage({ [HIGH_SCORE_STORAGE_KEY]: stored }))).toBe(0);
  });

  it('reads a valid stored score', () => {
    expect(readHighScore(memoryStorage({ [HIGH_SCORE_STORAGE_KEY]: '4200' }))).toBe(4200);
  });
});

describe('saveHighScore', () => {
  it('saves only a better score', () => {
    const storage = memoryStorage({ [HIGH_SCORE_STORAGE_KEY]: '1000' });
    expect(saveHighScore(500, storage)).toBe(1000);
    expect(readHighScore(storage)).toBe(1000);
    expect(saveHighScore(1500, storage)).toBe(1500);
    expect(readHighScore(storage)).toBe(1500);
  });

  it('survives storage that throws', () => {
    expect(readHighScore(brokenStorage)).toBe(0);
    expect(saveHighScore(300, brokenStorage)).toBe(300);
  });
});
