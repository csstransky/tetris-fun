import type { KeyValueStorage } from '@/lib/browserStorage.ts';

/** Storage that lives only as long as the test. */
export const memoryStorage = (initial: Record<string, string> = {}): KeyValueStorage => {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
  };
};

/** Storage that throws on every use, as when it is full or blocked. */
export const brokenStorage: KeyValueStorage = {
  getItem: () => {
    throw new Error('denied');
  },
  setItem: () => {
    throw new Error('full');
  },
};
