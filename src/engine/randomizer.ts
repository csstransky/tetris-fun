import { ALL_TETROMINOES } from '@/engine/tetrominoes.ts';
import type { SevenBag, Tetromino } from '@/engine/types.ts';

/** One step of {@link nextRandom}. */
export interface RandomResult {
  /** Uniform value in [0, 1). */
  readonly value: number;
  readonly nextSeed: number;
}

/**
 * Mulberry32, a small seedable generator. It is pure: the caller stores `nextSeed` and passes
 * it back in, so a game replays identically from the same seed.
 *
 * @param seed - Any 32-bit integer; the previous call's `nextSeed`.
 * @example
 * const first = nextRandom(seed);
 * const second = nextRandom(first.nextSeed);
 */
export const nextRandom = (seed: number): RandomResult => {
  const nextSeed = (seed + 0x6d2b79f5) | 0;
  let mixed = nextSeed;
  mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
  mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
  const value = ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  return { value, nextSeed };
};

/**
 * Fisher–Yates shuffle driven by {@link nextRandom}.
 *
 * @returns A shuffled copy of `items` and the seed to continue from.
 */
const shuffle = (
  items: readonly Tetromino[],
  seed: number,
): { readonly shuffled: Tetromino[]; readonly nextSeed: number } => {
  const shuffled = [...items];
  let currentSeed = seed;
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const random = nextRandom(currentSeed);
    currentSeed = random.nextSeed;
    const swapIndex = Math.floor(random.value * (index + 1));
    const current = shuffled[index];
    const swap = shuffled[swapIndex];
    if (current !== undefined && swap !== undefined) {
      shuffled[index] = swap;
      shuffled[swapIndex] = current;
    }
  }
  return { shuffled, nextSeed: currentSeed };
};

/** @returns An empty bag; the first {@link drawFromBag} shuffles a full set using `seed`. */
export const createSevenBag = (seed: number): SevenBag => {
  return { remaining: [], randomSeed: seed };
};

export interface DrawResult {
  readonly tetromino: Tetromino;
  readonly bag: SevenBag;
}

/**
 * Deals the next piece, refilling with a freshly shuffled set of all seven when empty.
 *
 * @returns The piece and the bag to draw from next time. The input bag is not changed.
 */
export const drawFromBag = (bag: SevenBag): DrawResult => {
  let { remaining, randomSeed } = bag;
  if (remaining.length === 0) {
    const refill = shuffle(ALL_TETROMINOES, randomSeed);
    remaining = refill.shuffled;
    randomSeed = refill.nextSeed;
  }
  const [tetromino, ...rest] = remaining;
  if (tetromino === undefined) {
    throw new Error('Seven-bag refill produced no pieces');
  }
  return { tetromino, bag: { remaining: rest, randomSeed } };
};
