import { describe, expect, it } from 'vitest';
import { defineCloudLayer, defineMountainRange, definePineTree } from '@/graphics/generators.ts';
import { TRANSPARENT_PIXEL } from '@/graphics/Sprite.ts';
import type { Sprite } from '@/graphics/Sprite.ts';

const PINE_COLORS = {
  K: '#000000',
  D: '#111111',
  G: '#222222',
  L: '#555555',
  T: '#444444',
  S: '#333333',
};
const ROCK_COLORS = { L: '#000000', S: '#111111', D: '#222222', W: '#ffffff', w: '#eeeeee' };
const CLOUD_COLORS = { W: '#ffffff', S: '#cccccc' };

const silhouette = (sprite: Sprite): string[] =>
  sprite.rows.map((row) =>
    Array.from(row, (character) => (character === TRANSPARENT_PIXEL ? '.' : '#')).join(''),
  );

const columnPixels = (sprite: Sprite, index: number): string =>
  sprite.rows.map((row) => row.charAt(index)).join('');

const columnHeight = (sprite: Sprite, index: number): number =>
  Array.from(columnPixels(sprite, index)).filter((pixel) => pixel !== TRANSPARENT_PIXEL).length;

describe('definePineTree', () => {
  const shape = { width: 15, height: 30, tiers: 3, trunkHeight: 2, seed: 1 };
  const tree = definePineTree('tree', shape, PINE_COLORS);

  it('is as large as its shape', () => {
    expect(tree).toMatchObject({ width: 15, height: 30 });
  });

  it('has a mirror-image outline', () => {
    for (const row of silhouette(tree)) {
      expect(row).toBe(Array.from(row).reverse().join(''));
    }
  });

  it('rises to a single-pixel tip', () => {
    expect(silhouette(tree)[0]).toBe('.......#.......');
  });

  describe('trunk', () => {
    const tallShape = { width: 45, height: 100, tiers: 7, trunkHeight: 12, seed: 1 };
    const trunk = definePineTree('tall', tallShape, PINE_COLORS).rows.slice(-12);
    const widths = trunk.map((row) => row.replaceAll('.', '').length);

    it('is a tenth as thick at the ground as the tree is tall', () => {
      expect(widths.at(-1)).toBe(11);
      expect(silhouette(tree).at(-1)).toBe('.....#####.....');
    });

    it('narrows from the ground up to the branches', () => {
      expect(widths).toEqual(widths.toSorted((first, second) => first - second));
      expect(widths[0]).toBe(7);
    });

    it('is grooved bark, lit on the left and shaded on the right', () => {
      for (const row of trunk) {
        expect(row).toMatch(/^\.+L[LTS]+S\.+$/);
      }
      expect(trunk.join('')).toMatch(/T[LS]+T/);
    });
  });

  it('comes out the same for the same seed and differently for another', () => {
    expect(definePineTree('again', shape, PINE_COLORS).rows).toEqual(tree.rows);
    expect(definePineTree('other', { ...shape, seed: 2 }, PINE_COLORS).rows).not.toEqual(tree.rows);
  });
});

describe('defineMountainRange', () => {
  const range = defineMountainRange(
    'range',
    {
      width: 32,
      height: 14,
      steepness: 1,
      snowLine: 10,
      baseHeight: 3,
      peaks: [
        { column: 0, height: 13 },
        { column: 16, height: 8 },
      ],
    },
    ROCK_COLORS,
  );

  it('tiles seamlessly, wrapping peaks across the edges', () => {
    expect(Math.abs(columnHeight(range, 31) - columnHeight(range, 0))).toBeLessThanOrEqual(2);
  });

  it('fills the foothills so no sky shows below the range', () => {
    for (const row of silhouette(range).slice(-3)) {
      expect(row).not.toContain('.');
    }
  });

  it('caps only the peaks taller than the snow line', () => {
    expect(columnPixels(range, 0)).toMatch(/[Ww]/);
    expect(columnPixels(range, 16)).not.toMatch(/[Ww]/);
  });

  it('lights the face left of a peak and shades the faces right of it, darker further out', () => {
    const rowBelowSnow = range.rows[5] ?? '';

    expect(rowBelowSnow.charAt(30)).toBe('L');
    expect(rowBelowSnow.charAt(1)).toBe('S');
    expect(rowBelowSnow.charAt(3)).toBe('D');
  });
});

describe('defineCloudLayer', () => {
  const clouds = defineCloudLayer(
    'clouds',
    {
      width: 24,
      height: 8,
      banks: [
        { column: 0, row: 1, widths: [8, 12, 12, 8], lean: 0, wisp: false },
        { column: 12, row: 6, widths: [6], lean: 0, wisp: true },
      ],
    },
    CLOUD_COLORS,
  );

  it('wraps a bank that crosses the edge to the other side', () => {
    const shape = silhouette(clouds);

    expect(shape.map((row) => row.charAt(1))).toEqual(shape.map((row) => row.charAt(23)));
  });

  it('rims the underside of a bank with the pale colour', () => {
    expect(clouds.rows[4]?.charAt(0)).toBe('S');
    expect(clouds.rows[1]?.charAt(0)).toBe('W');
  });

  it('draws wisps entirely in the pale colour', () => {
    expect(clouds.rows[6]?.slice(9, 16)).toBe('SSSSSSS');
  });
});
