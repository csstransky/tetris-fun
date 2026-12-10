export const HIGH_SCORE_STORAGE_KEY = 'tetris-fun:high-score';

/** The subset of the Web Storage API we use, so tests can pass an in-memory version. */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

function getBrowserStorage(): KeyValueStorage | null {
  try {
    return globalThis.localStorage;
  } catch {
    // Accessing localStorage throws in some privacy modes.
    return null;
  }
}

/** Reads the saved high score, treating anything missing or malformed as 0. */
export function readHighScore(storage: KeyValueStorage | null = getBrowserStorage()): number {
  if (storage === null) {
    return 0;
  }
  try {
    const stored = storage.getItem(HIGH_SCORE_STORAGE_KEY);
    if (stored === null) {
      return 0;
    }
    const parsed = Number(stored);
    return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

/** Saves the score if it beats the stored one. Returns the high score after saving. */
export function saveHighScore(
  score: number,
  storage: KeyValueStorage | null = getBrowserStorage(),
): number {
  const current = readHighScore(storage);
  if (score <= current || storage === null) {
    return Math.max(score, current);
  }
  try {
    storage.setItem(HIGH_SCORE_STORAGE_KEY, String(score));
  } catch {
    // Storage full or unavailable: the score still counts for this session.
  }
  return score;
}
