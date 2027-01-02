import { describe, expect, it } from 'vitest';
import { LINE_CLEAR_THEMES } from '@/graphics/levels/lineClearThemes.ts';
import { UI_COLORS } from '@/graphics/palette.ts';
import type { BlockPalette } from '@/graphics/palettes/BlockPalette.ts';
import { colorDistance, contrastRatio } from '@/graphics/testColors.ts';

const HEX_COLOR = /^#[0-9a-f]{6}$/;

/**
 * The closest two pieces of one palette may look, as a {@link colorDistance}. The grays of the
 * smoke palette come nearest; the emblems tell them apart as well.
 */
const MINIMUM_PIECE_DISTANCE = 0.06;

/** The closest two palettes may look, as the average distance to the nearest color in the other. */
const MINIMUM_PALETTE_DISTANCE = 0.09;

/** What WCAG asks of graphics a player must be able to make out. */
const MINIMUM_GHOST_CONTRAST = 3;

const palettes = LINE_CLEAR_THEMES.map((theme) => theme.art.palette);
const byName = palettes.map((palette) => [palette.name, palette] as const);

const pairsOf = <Item>(items: readonly Item[]): readonly (readonly [Item, Item])[] =>
  items.flatMap((first, index) => items.slice(index + 1).map((second) => [first, second] as const));

const baseColors = (palette: BlockPalette): readonly string[] =>
  Object.values(palette.ramps).map((ramp) => ramp.base);

const averageDistanceToNearest = (from: readonly string[], to: readonly string[]): number =>
  from.reduce(
    (total, color) => total + Math.min(...to.map((other) => colorDistance(color, other))),
    0,
  ) / from.length;

describe.each(byName)('%s palette', (_name, palette) => {
  it('writes every color as a six-digit lowercase hex code', () => {
    const colors = [
      ...Object.values(palette.ramps).flatMap((ramp) => Object.values(ramp) as string[]),
      ...Object.values(palette.ghostColors),
      ...(Object.values(palette.boardColors) as string[]),
      ...(Object.values(palette.effectColors) as string[]),
    ];
    for (const color of colors) {
      expect(color).toMatch(HEX_COLOR);
    }
  });

  it('gives every piece a color of its own', () => {
    for (const [first, second] of pairsOf(Object.entries(palette.ramps))) {
      expect(
        colorDistance(first[1].base, second[1].base),
        `${first[0]} and ${second[0]}`,
      ).toBeGreaterThan(MINIMUM_PIECE_DISTANCE);
    }
  });

  it('shades every ramp from dark to light', () => {
    for (const [tetromino, ramp] of Object.entries(palette.ramps)) {
      const tones = [ramp.outline, ramp.shadow, ramp.base, ramp.light];
      const contrasts = tones.map((tone) => contrastRatio(tone, '#000000'));
      expect(contrasts, tetromino).toEqual(contrasts.toSorted((first, second) => first - second));
    }
  });

  it('keeps every ghost visible in the well', () => {
    for (const [tetromino, ramp] of Object.entries(palette.ramps)) {
      const ghost = palette.ghostColors[tetromino as keyof typeof palette.ramps] ?? ramp.base;
      expect(contrastRatio(ghost, palette.boardColors.well), tetromino).toBeGreaterThanOrEqual(
        MINIMUM_GHOST_CONTRAST,
      );
    }
  });
});

describe('palettes', () => {
  it('look clearly different from each other', () => {
    for (const [first, second] of pairsOf(palettes)) {
      const distance =
        (averageDistanceToNearest(baseColors(first), baseColors(second)) +
          averageDistanceToNearest(baseColors(second), baseColors(first))) /
        2;
      expect(distance, `${first.name} and ${second.name}`).toBeGreaterThan(
        MINIMUM_PALETTE_DISTANCE,
      );
    }
  });

  it('have unique ids for links', () => {
    expect(new Set(palettes.map((palette) => palette.id)).size).toBe(palettes.length);
  });

  it('write the screen colors as six-digit lowercase hex codes too', () => {
    for (const color of Object.values(UI_COLORS)) {
      expect(color).toMatch(HEX_COLOR);
    }
  });
});
