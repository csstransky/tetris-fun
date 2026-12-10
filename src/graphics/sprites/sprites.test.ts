import { describe, expect, it } from 'vitest';
import { Tetromino } from '@/engine/index.ts';
import { TETROMINO_RAMPS, UI_COLORS } from '@/graphics/palette.ts';
import { BLOCK_SIZE, BLOCK_SPRITES, GHOST_SPRITES } from '@/graphics/sprites/blocks.ts';
import {
  BACKGROUND_TILE,
  BOARD_FRAME,
  BUTTON_FRAME,
  PANEL_FRAME,
  WELL_TILE,
} from '@/graphics/sprites/scenery.ts';

const HEX_COLOR = /^#[0-9a-f]{6}$/;

describe('sprites', () => {
  it.each(Object.values(Tetromino))('draws the %s block and ghost at one cell', (tetromino) => {
    for (const sprite of [BLOCK_SPRITES[tetromino], GHOST_SPRITES[tetromino]]) {
      expect(sprite).toMatchObject({ width: BLOCK_SIZE, height: BLOCK_SIZE });
    }
  });

  it('sizes the empty-cell tile to one cell', () => {
    expect(WELL_TILE).toMatchObject({ width: BLOCK_SIZE, height: BLOCK_SIZE });
  });

  it('uses a square background tile', () => {
    expect(BACKGROUND_TILE.width).toBe(BACKGROUND_TILE.height);
  });

  it.each([BOARD_FRAME, PANEL_FRAME, BUTTON_FRAME])('cuts $name into equal slices', (frame) => {
    expect(frame.width).toBe(frame.slice * 3);
    expect(frame.height).toBe(frame.slice * 3);
  });

  it('frames the board with a border that fits whole cells inside', () => {
    expect(BLOCK_SIZE % BOARD_FRAME.slice).toBe(0);
  });
});

describe('palette', () => {
  it('writes every colour as a six-digit lowercase hex code', () => {
    const rampColors = Object.values(TETROMINO_RAMPS).flatMap((ramp) => [
      ramp.outline,
      ramp.shadow,
      ramp.base,
      ramp.light,
      ramp.shine,
    ]);

    for (const color of [...rampColors, ...Object.values(UI_COLORS)]) {
      expect(color).toMatch(HEX_COLOR);
    }
  });
});
