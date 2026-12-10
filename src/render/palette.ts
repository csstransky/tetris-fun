import type { Tetromino } from '../engine/index.ts';

/** Standard guideline colours, one CSS colour per tetromino. */
export const TETROMINO_COLORS: Readonly<Record<Tetromino, string>> = {
  I: '#00e5f0',
  O: '#f0d800',
  T: '#a040f0',
  S: '#30d040',
  Z: '#f03030',
  J: '#3060f0',
  L: '#f09020',
};

export const BOARD_BACKGROUND_COLOR = '#11142a';
export const GRID_LINE_COLOR = '#1d2142';
export const BOARD_BORDER_COLOR = '#3a4080';
export const CELL_SHADE_COLOR = 'rgba(0, 0, 0, 0.25)';
export const CELL_HIGHLIGHT_COLOR = 'rgba(255, 255, 255, 0.25)';
/** Opacity of the ghost piece, from 0 to 1. */
export const GHOST_ALPHA = 0.25;
