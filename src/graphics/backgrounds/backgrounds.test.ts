import { describe, expect, it } from 'vitest';
import { LANDSCAPE_HEIGHT, LANDSCAPE_WIDTH, spritesOf } from '@/graphics/backgrounds/Background.ts';
import { outlined } from '@/graphics/backgrounds/outline.ts';
import { LEVEL_BACKGROUNDS, backgroundForLevel } from '@/graphics/levels/levelBackgrounds.ts';

const HEX_COLOR = /^#[0-9a-f]{6}$/;

const backgrounds = [...new Set(LEVEL_BACKGROUNDS)].map(
  (background) => [background.name, background] as const,
);

describe('backgroundForLevel', () => {
  it.each([
    [1, 'spring'],
    [2, 'spring'],
    [3, 'summer'],
    [4, 'summer'],
    [5, 'fall'],
    [6, 'fall'],
    [7, 'winter'],
    [8, 'winter'],
    [9, 'spring'],
    [11, 'summer'],
  ])('shows level %i against %s', (level, backgroundId) => {
    expect(backgroundForLevel(level).id).toBe(backgroundId);
  });

  it('returns the same object every time, as selectors need', () => {
    expect(backgroundForLevel(3)).toBe(backgroundForLevel(3));
  });
});

describe.each(backgrounds)('%s background', (_name, background) => {
  it('repeats each tiling layer a whole number of times across the strip', () => {
    for (const layer of background.layers.filter((candidate) => candidate.repeat)) {
      expect(LANDSCAPE_WIDTH % layer.sprite.width, layer.sprite.name).toBe(0);
    }
  });

  it('keeps every layer inside the strip vertically', () => {
    for (const layer of background.layers) {
      expect(layer.row, layer.sprite.name).toBeGreaterThanOrEqual(0);
      expect(layer.row + layer.sprite.height, layer.sprite.name).toBeLessThanOrEqual(
        LANDSCAPE_HEIGHT,
      );
    }
  });

  it('has ground that covers the full width down to the bottom', () => {
    const ground = background.layers.find((layer) => layer.sprite.name.endsWith('.ground'));
    expect(ground?.repeat).toBe(true);
    expect((ground?.row ?? 0) + (ground?.sprite.height ?? 0)).toBe(LANDSCAPE_HEIGHT);
  });

  it('uses particle tiles of one size, so both drift in step', () => {
    const { far, near } = background.particles;
    expect(far).toMatchObject({ width: near.width, height: near.height });
    expect(near.width).toBe(near.height);
  });

  it('names its own sprites and writes its colors as six-digit lowercase hex codes', () => {
    const sprites = spritesOf(background);
    expect(new Set(sprites.map((sprite) => sprite.name)).size).toBe(sprites.length);
    for (const color of [
      background.sky,
      ...sprites.flatMap(({ colors }) => Object.values(colors)),
    ]) {
      expect(color).toMatch(HEX_COLOR);
    }
  });
});

describe('outlined', () => {
  it('surrounds a shape on its four sides, leaving the corners cut', () => {
    expect(outlined(['X'], 'K')).toEqual(['.K.', 'KXK', '.K.']);
  });
});
