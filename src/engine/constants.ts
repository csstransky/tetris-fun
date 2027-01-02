import type { HandlingSettings } from '@/engine/types.ts';

export const BOARD_COLUMNS = 10;
export const VISIBLE_ROWS = 20;
/** Rows above the visible field where pieces spawn. Part of the board, but never drawn. */
export const HIDDEN_ROWS = 2;
export const TOTAL_ROWS = VISIBLE_ROWS + HIDDEN_ROWS;

/** Row of the bounding box's top edge when a piece spawns. */
export const SPAWN_ROW = HIDDEN_ROWS - 1;

export const NEXT_PREVIEW_COUNT = 5;

/** How long a piece may rest on the stack or floor before it locks. */
export const LOCK_DELAY_MILLISECONDS = 500;
/**
 * Moves or rotations that may restart the lock delay. Reaching a new lowest row gives the
 * piece a fresh set.
 */
export const MAXIMUM_LOCK_RESETS = 15;

export const STARTING_LEVEL = 1;
export const LINES_PER_LEVEL = 10;
/** Gravity stops speeding up past this level. */
export const MAXIMUM_GRAVITY_LEVEL = 20;

/**
 * Base points for clearing 0, 1, 2, 3 or 4 lines at once, indexed by line count.
 * Multiplied by the level the lines were cleared on.
 */
export const LINE_CLEAR_POINTS = [0, 100, 300, 500, 800] as const;
/**
 * The line-clear pause (`lineClearDurationMilliseconds`) at level 1 is this base plus
 * `LINE_CLEAR_MILLISECONDS_PER_LINE` for each line.
 */
export const LINE_CLEAR_BASE_MILLISECONDS = 240;
export const LINE_CLEAR_MILLISECONDS_PER_LINE = 140;
/** Each level above the first shortens the line-clear pause by this fraction of its length. */
export const LINE_CLEAR_SPEED_UP_PER_LEVEL = 0.025;
/** The line-clear pause never shrinks below this fraction of its level-1 length. */
export const LINE_CLEAR_MINIMUM_SPEED_FACTOR = 0.6;

export const SOFT_DROP_POINTS_PER_ROW = 1;
export const HARD_DROP_POINTS_PER_ROW = 2;

export const DEFAULT_HANDLING: HandlingSettings = {
  delayedAutoShiftMilliseconds: 167,
  autoRepeatRateMilliseconds: 33,
  softDropFactor: 20,
};
