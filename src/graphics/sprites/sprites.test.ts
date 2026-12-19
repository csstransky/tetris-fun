import { describe, expect, it } from 'vitest';
import { Tetromino } from '@/engine/index.ts';
import { EFFECT_COLORS, TETROMINO_RAMPS, UI_COLORS } from '@/graphics/palette.ts';
import { BLOCK_SIZE, BLOCK_SPRITES, GHOST_SPRITES } from '@/graphics/sprites/blocks.ts';
import {
  LANDSCAPE_COLORS,
  LANDSCAPE_HEIGHT,
  LANDSCAPE_LAYERS,
  LANDSCAPE_WIDTH,
} from '@/graphics/sprites/landscape.ts';
import { BOARD_FRAME, BUTTON_FRAME, PANEL_FRAME, WELL_TILE } from '@/graphics/sprites/scenery.ts';
import { KEY_CAP, KEY_CAP_SLICES } from '@/graphics/sprites/keys.ts';
import {
  FLAME_FRAMES,
  GEM_SPRITES,
  ORB_FRAMES,
  SMOKE_PUFF_FRAMES,
  SPARKLE_FRAMES,
} from '@/graphics/sprites/effects.ts';
import { TOGGLE_OFF, TOGGLE_ON } from '@/graphics/sprites/icons.ts';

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

  it.each([BOARD_FRAME, PANEL_FRAME, BUTTON_FRAME])('cuts $name into equal slices', (frame) => {
    expect(frame.width).toBe(frame.slice * 3);
    expect(frame.height).toBe(frame.slice * 3);
  });

  it('leaves a middle to stretch when the key cap is cut into slices', () => {
    expect(KEY_CAP_SLICES.left + KEY_CAP_SLICES.right).toBeLessThan(KEY_CAP.width);
    expect(KEY_CAP_SLICES.top + KEY_CAP_SLICES.bottom).toBeLessThan(KEY_CAP.height);
  });

  it('frames the board with a border that fits whole cells inside', () => {
    expect(BLOCK_SIZE % BOARD_FRAME.slice).toBe(0);
  });
});

describe('effect sprites', () => {
  it('sizes smoke and flame frames to one cell, so they replace a block in place', () => {
    for (const frame of [...SMOKE_PUFF_FRAMES, ...FLAME_FRAMES]) {
      expect(frame, frame.name).toMatchObject({ width: BLOCK_SIZE, height: BLOCK_SIZE });
    }
  });

  it.each([
    ['smoke', SMOKE_PUFF_FRAMES],
    ['flame', FLAME_FRAMES],
    ['orb', ORB_FRAMES],
    ['sparkle', SPARKLE_FRAMES],
  ])('keeps every %s frame the same size, so animations do not jump', (_name, frames) => {
    const [first, ...rest] = frames;
    for (const frame of rest) {
      expect(frame).toMatchObject({ width: first?.width, height: first?.height });
    }
  });

  it.each(Object.values(Tetromino))('colours the %s gem with its ramp', (tetromino) => {
    expect(Object.values(GEM_SPRITES[tetromino].colors)).toContain(TETROMINO_RAMPS[tetromino].base);
  });

  it('draws both switch positions at the same size', () => {
    expect(TOGGLE_ON).toMatchObject({ width: TOGGLE_OFF.width, height: TOGGLE_OFF.height });
  });
});

describe('landscape', () => {
  it('repeats each tiling layer a whole number of times across the strip', () => {
    for (const layer of LANDSCAPE_LAYERS.filter((candidate) => candidate.repeat)) {
      expect(LANDSCAPE_WIDTH % layer.sprite.width, layer.sprite.name).toBe(0);
    }
  });

  it('keeps every layer inside the strip vertically', () => {
    for (const layer of LANDSCAPE_LAYERS) {
      expect(layer.row, layer.sprite.name).toBeGreaterThanOrEqual(0);
      expect(layer.row + layer.sprite.height, layer.sprite.name).toBeLessThanOrEqual(
        LANDSCAPE_HEIGHT,
      );
    }
  });

  it('ends at the bottom with ground that covers the full width', () => {
    const ground = LANDSCAPE_LAYERS.at(-1);

    expect(ground?.repeat).toBe(true);
    expect((ground?.row ?? 0) + (ground?.sprite.height ?? 0)).toBe(LANDSCAPE_HEIGHT);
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

    const otherColors = [
      ...Object.values(UI_COLORS),
      ...Object.values(LANDSCAPE_COLORS),
      ...Object.values(EFFECT_COLORS),
    ];

    for (const color of [...rampColors, ...otherColors]) {
      expect(color).toMatch(HEX_COLOR);
    }
  });
});
