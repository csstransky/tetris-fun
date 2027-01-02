/**
 * Picks from a list with one entry per level, starting over after the last one.
 *
 * @param level - Counted from 1.
 */
export const entryForLevel = <Entry>(entries: readonly [Entry, ...Entry[]], level: number): Entry =>
  entries[(level - 1) % entries.length] ?? entries[0];
