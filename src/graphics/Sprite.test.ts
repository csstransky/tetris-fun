import { describe, expect, it } from 'vitest';
import {
  TRANSPARENT_PIXEL,
  defineBevelledNineSlice,
  defineSprite,
  forEachOpaquePixel,
} from '@/graphics/Sprite.ts';

describe('defineSprite', () => {
  it('measures the sprite from its rows', () => {
    const sprite = defineSprite('dot', ['.X.', 'XXX'], { X: '#ffffff' });

    expect(sprite).toMatchObject({ name: 'dot', width: 3, height: 2 });
  });

  it('rejects an empty sprite', () => {
    expect(() => defineSprite('empty', [], {})).toThrow('"empty" has no pixels');
  });

  it('rejects rows of different widths', () => {
    expect(() => defineSprite('ragged', ['XX', 'X'], { X: '#ffffff' })).toThrow(
      '"ragged" row 1 is 1 pixels wide; expected 2',
    );
  });

  it('rejects a character that has no colour', () => {
    expect(() => defineSprite('typo', ['XY'], { X: '#ffffff' })).toThrow(
      '"typo" row 0 uses "Y", which has no colour',
    );
  });
});

describe('forEachOpaquePixel', () => {
  it('visits opaque pixels in reading order and skips transparent ones', () => {
    const sprite = defineSprite('pair', ['A.', '.B'], { A: '#000000', B: '#ffffff' });
    const visited: string[] = [];

    forEachOpaquePixel(sprite, (column, row, color) => {
      visited.push(`${column},${row} ${color}`);
    });

    expect(visited).toEqual(['0,0 #000000', '1,1 #ffffff']);
  });
});

describe('defineBevelledNineSlice', () => {
  const colors = { K: '#000000', L: '#ffffff', S: '#808080', C: '#ff0000' };
  const frame = defineBevelledNineSlice('frame', { lit: 'KL', shaded: 'KS', center: 'C' }, colors);

  it('is three slices wide and high', () => {
    expect(frame).toMatchObject({ slice: 2, width: 6, height: 6 });
  });

  it('lights the top and left, shades the bottom and right, and rounds the corners', () => {
    expect(frame.rows).toEqual(['.KKKK.', 'KLLLLK', 'KLCCSK', 'KLCCSK', 'KLSSSK', '.KKKK.']);
  });

  it('can leave the middle see-through', () => {
    const hollow = defineBevelledNineSlice(
      'hollow',
      { lit: 'K', shaded: 'K', center: TRANSPARENT_PIXEL },
      colors,
    );

    expect(hollow.rows).toEqual(['.K.', 'K.K', '.K.']);
  });

  it('rejects mismatched bands', () => {
    expect(() =>
      defineBevelledNineSlice('uneven', { lit: 'KL', shaded: 'K', center: 'C' }, colors),
    ).toThrow('"uneven" needs as many shaded bands as lit bands');
  });
});
