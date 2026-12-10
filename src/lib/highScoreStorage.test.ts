import { describe, expect, it } from 'vitest';
import { HIGH_SCORE_STORAGE_KEY, readHighScore, saveHighScore } from '@/lib/highScoreStorage.ts';
import type { KeyValueStorage } from '@/lib/highScoreStorage.ts';

const createMemoryStorage = (initial: Record<string, string> = {}): KeyValueStorage => {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
  };
};

describe('readHighScore', () => {
  it('returns 0 when nothing is stored or storage is unavailable', () => {
    expect(readHighScore(createMemoryStorage())).toBe(0);
    expect(readHighScore(null)).toBe(0);
  });

  it.each(['abc', '-5', '1.5', 'Infinity', ''])('treats malformed value "%s" as 0', (stored) => {
    expect(readHighScore(createMemoryStorage({ [HIGH_SCORE_STORAGE_KEY]: stored }))).toBe(0);
  });

  it('reads a valid stored score', () => {
    expect(readHighScore(createMemoryStorage({ [HIGH_SCORE_STORAGE_KEY]: '4200' }))).toBe(4200);
  });
});

describe('saveHighScore', () => {
  it('saves only a better score', () => {
    const storage = createMemoryStorage({ [HIGH_SCORE_STORAGE_KEY]: '1000' });
    expect(saveHighScore(500, storage)).toBe(1000);
    expect(readHighScore(storage)).toBe(1000);
    expect(saveHighScore(1500, storage)).toBe(1500);
    expect(readHighScore(storage)).toBe(1500);
  });

  it('survives storage that throws', () => {
    const throwing: KeyValueStorage = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
    };
    expect(readHighScore(throwing)).toBe(0);
    expect(saveHighScore(300, throwing)).toBe(300);
  });
});
