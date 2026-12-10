export const HIGH_SCORE_STORAGE_KEY = 'tetris-fun:high-score';

/** The subset of the Web Storage API this module uses, so tests can pass an in-memory version. */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** @returns `localStorage`, or `null` where reading it throws (some privacy modes do). */
const getBrowserStorage = (): KeyValueStorage | null => {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
};

/**
 * Reads the saved high score. Never throws.
 *
 * @param storage - Defaults to `localStorage`; `null` means no storage is available.
 * @returns The stored score, or `0` when it is missing, malformed or unreadable.
 */
export const readHighScore = (storage: KeyValueStorage | null = getBrowserStorage()): number => {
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
};

/**
 * Saves the score if it beats the stored one. Never throws: if storage is full or missing,
 * the score still counts as the best for this session.
 *
 * @param storage - Defaults to `localStorage`; `null` means no storage is available.
 * @returns The best score, `score` or the stored one, whether or not it could be saved.
 */
export const saveHighScore = (
  score: number,
  storage: KeyValueStorage | null = getBrowserStorage(),
): number => {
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
};
