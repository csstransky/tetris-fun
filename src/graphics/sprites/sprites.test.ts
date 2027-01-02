import { describe, expect, it } from 'vitest';
import { Tetromino } from '@/engine/index.ts';
import { CLASSIC_ART } from '@/graphics/effects/testScenes.ts';
import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import {
  LANDSCAPE_HEIGHT,
  LANDSCAPE_LAYERS,
  LANDSCAPE_WIDTH,
} from '@/graphics/sprites/landscape.ts';
import { BUTTON_FRAME, PANEL_FRAME } from '@/graphics/sprites/scenery.ts';
import { KEY_CAP, KEY_CAP_SLICES } from '@/graphics/sprites/keys.ts';
import { TOGGLE_OFF, TOGGLE_ON } from '@/graphics/sprites/icons.ts';

const { blocks, boardFrame, flameFrames, gems, ghosts, orbFrames, palette, wellTile } = CLASSIC_ART;
const { smokePuffFrames, sparkleFrames } = CLASSIC_ART;

describe('sprites', () => {
  it.each(Object.values(Tetromino))('draws the %s block and ghost at one cell', (tetromino) => {
    for (const sprite of [blocks[tetromino], ghosts[tetromino]]) {
      expect(sprite).toMatchObject({ width: BLOCK_SIZE, height: BLOCK_SIZE });
    }
  });

  it('sizes the empty-cell tile to one cell', () => {
    expect(wellTile).toMatchObject({ width: BLOCK_SIZE, height: BLOCK_SIZE });
  });

  it.each([boardFrame, PANEL_FRAME, BUTTON_FRAME])('cuts $name into equal slices', (frame) => {
    expect(frame.width).toBe(frame.slice * 3);
    expect(frame.height).toBe(frame.slice * 3);
  });

  it('leaves a middle to stretch when the key cap is cut into slices', () => {
    expect(KEY_CAP_SLICES.left + KEY_CAP_SLICES.right).toBeLessThan(KEY_CAP.width);
    expect(KEY_CAP_SLICES.top + KEY_CAP_SLICES.bottom).toBeLessThan(KEY_CAP.height);
  });

  it('frames the board with a border that fits whole cells inside', () => {
    expect(BLOCK_SIZE % boardFrame.slice).toBe(0);
  });
});

describe('effect sprites', () => {
  it('sizes smoke and flame frames to one cell, so they replace a block in place', () => {
    for (const frame of [...smokePuffFrames, ...flameFrames]) {
      expect(frame, frame.name).toMatchObject({ width: BLOCK_SIZE, height: BLOCK_SIZE });
    }
  });

  it.each([
    ['smoke', smokePuffFrames],
    ['flame', flameFrames],
    ['orb', orbFrames],
    ['sparkle', sparkleFrames],
  ])('keeps every %s frame the same size, so animations do not jump', (_name, frames) => {
    const [first, ...rest] = frames;
    for (const frame of rest) {
      expect(frame).toMatchObject({ width: first?.width, height: first?.height });
    }
  });

  it.each(Object.values(Tetromino))('colors the %s gem with its ramp', (tetromino) => {
    expect(Object.values(gems[tetromino].colors)).toContain(palette.ramps[tetromino].base);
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
