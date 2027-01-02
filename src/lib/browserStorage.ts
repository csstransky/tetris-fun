/** The subset of the Web Storage API the game uses, so tests can pass an in-memory version. */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** @returns `localStorage`, or `null` where reading it throws (some privacy modes do). */
export const getBrowserStorage = (): KeyValueStorage | null => {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
};
