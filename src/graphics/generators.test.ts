import { describe, expect, it } from 'vitest';
import {
  defineCloudLayer,
  defineLeafyTree,
  defineMountainRange,
  defineParticleTile,
  definePineTree,
} from '@/graphics/generators.ts';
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

describe('a snowy pine', () => {
  const shape = { width: 45, height: 98, tiers: 7, trunkHeight: 10, seed: 1 };
  const snowColors = { ...PINE_COLORS, W: '#ffffff', w: '#eeeeee' };
  const bare = definePineTree('bare', shape, snowColors);
  const snowy = definePineTree('snowy', { ...shape, isSnowy: true }, snowColors);

  it('keeps the shape of the bare tree', () => {
    expect(silhouette(snowy)).toEqual(silhouette(bare));
  });

  it('carries snow along the outside of its branches, never on the trunk', () => {
    expect(bare.rows.join('')).not.toMatch(/[Ww]/);
    expect(
      snowy.rows.slice(0, -10).filter((row) => /^\.*W.*W\.*$/.test(row)).length,
    ).toBeGreaterThan(40);
    expect(snowy.rows.slice(-10).join('')).not.toMatch(/[Ww]/);
  });
});

describe('defineLeafyTree', () => {
  const colors = { ...PINE_COLORS, H: '#666666', R: '#ff0000' };
  const shape = { width: 56, height: 88, trunkHeight: 24, seed: 3 };
  const count = (rows: readonly string[], character: string): number =>
    rows.join('').split(character).length - 1;

  it('is lit from the upper left', () => {
    const { rows } = defineLeafyTree('tree', shape, colors);
    const canopy = rows.slice(0, 64);
    expect(count(canopy.slice(0, 32), 'H')).toBeGreaterThan(count(canopy.slice(32), 'H'));
  });

  it('stands on a trunk that reaches the ground without a gap under the leaves', () => {
    const { rows } = defineLeafyTree('tree', shape, colors);
    for (const row of rows.slice(-34)) {
      expect(row.charAt(28)).not.toBe(TRANSPARENT_PIXEL);
    }
  });

  it('grows berries only when asked, and no trunk at a height of 0', () => {
    const bush = { width: 30, height: 18, trunkHeight: 0, seed: 1 };
    const leafOnlyColors = { H: '#000000', G: '#111111', D: '#222222', K: '#333333' };
    expect(() => defineLeafyTree('bush', bush, leafOnlyColors)).not.toThrow();
    expect(
      count(defineLeafyTree('berries', { ...bush, berryShare: 0.2 }, colors).rows, 'R'),
    ).toBeGreaterThan(5);
  });
});

describe('defineParticleTile', () => {
  it('draws the same whole specks wherever they land, wrapping at the edges', () => {
    const tile = defineParticleTile(
      'specks',
      { size: 32, count: 4, seed: 5, shapes: [['XX', 'XX']] },
      { X: '#ffffff' },
    );
    expect(tile).toMatchObject({ width: 32, height: 32 });
    expect(tile.rows.join('').replaceAll('.', '')).toHaveLength(16);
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

  it('rims the underside of a bank with the pale color', () => {
    expect(clouds.rows[4]?.charAt(0)).toBe('S');
    expect(clouds.rows[1]?.charAt(0)).toBe('W');
  });

  it('draws wisps entirely in the pale color', () => {
    expect(clouds.rows[6]?.slice(9, 16)).toBe('SSSSSSS');
  });
});
