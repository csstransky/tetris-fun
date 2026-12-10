import { describe, expect, it } from 'vitest';
import { defineCloudBank, defineMountainRange, definePineTree } from '@/graphics/generators.ts';
import { TRANSPARENT_PIXEL } from '@/graphics/Sprite.ts';
import type { Sprite } from '@/graphics/Sprite.ts';

const COLORS = { K: '#000000', S: '#111111', B: '#222222', L: '#333333', T: '#444444' };
const SNOW_COLORS = { L: '#000000', S: '#111111', W: '#ffffff', w: '#eeeeee' };
const CLOUD_COLORS = { W: '#ffffff', S: '#cccccc' };

const silhouette = (sprite: Sprite): string[] =>
  sprite.rows.map((row) =>
    Array.from(row, (character) => (character === TRANSPARENT_PIXEL ? '.' : '#')).join(''),
  );

const column = (sprite: Sprite, index: number): string =>
  silhouette(sprite)
    .map((row) => row.charAt(index))
    .join('');

describe('definePineTree', () => {
  const tree = definePineTree('tree', { width: 9, height: 16, tiers: 3, trunkHeight: 2 }, COLORS);

  it('is as large as its shape', () => {
    expect(tree).toMatchObject({ width: 9, height: 16 });
  });

  it('has a mirror-image outline', () => {
    for (const row of silhouette(tree)) {
      expect(row).toBe(Array.from(row).reverse().join(''));
    }
  });

  it('stands on a one-pixel trunk', () => {
    expect(tree.rows.slice(-2)).toEqual(['....T....', '....T....']);
  });

  it('starts at a single-pixel tip', () => {
    expect(tree.rows[0]).toBe('....K....');
  });
});

describe('defineMountainRange', () => {
  const range = defineMountainRange(
    'range',
    {
      width: 32,
      height: 12,
      steepness: 1,
      snowLine: 9,
      peaks: [
        { column: 0, height: 11 },
        { column: 16, height: 8 },
      ],
    },
    SNOW_COLORS,
  );

  it('tiles seamlessly, wrapping peaks across the edges', () => {
    expect(column(range, 1)).toBe(column(range, 31));
  });

  it('caps only the peaks taller than the snow line', () => {
    const pixelsDown = (index: number): string =>
      range.rows.map((row) => row.charAt(index)).join('');

    expect(pixelsDown(0)).toMatch(/[Ww]/);
    expect(pixelsDown(16)).not.toMatch(/[Ww]/);
  });

  it('lights the slope left of a peak and shades the slope right of it', () => {
    const bottomRow = range.rows.at(-1) ?? '';

    expect(bottomRow.charAt(14)).toBe('L');
    expect(bottomRow.charAt(18)).toBe('S');
  });
});

describe('defineCloudBank', () => {
  const clouds = defineCloudBank(
    'clouds',
    { width: 16, height: 8, baseRow: 7, puffs: [{ column: 0, row: 4, radius: 3 }] },
    CLOUD_COLORS,
  );

  it('wraps puffs that cross the edge to the other side', () => {
    expect(column(clouds, 1)).toBe(column(clouds, 15));
  });

  it('flattens the base and shades the underside', () => {
    expect(clouds.rows[7]).toBe('................');
    expect(clouds.rows[6]?.charAt(0)).toBe('S');
    expect(clouds.rows[2]?.charAt(0)).toBe('W');
  });
});
