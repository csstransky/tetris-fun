/** The character that marks a transparent pixel in every sprite. */
export const TRANSPARENT_PIXEL = '.';

/** Maps each pixel character of a sprite to a CSS hex colour. */
export type SpriteColors = Readonly<Record<string, string>>;

/**
 * A piece of pixel art, one character per art pixel. Rows run top to bottom; characters are looked
 * up in `colors`, except {@link TRANSPARENT_PIXEL}.
 */
export interface Sprite {
  /** Shown in the sprite gallery and in validation errors, for example `block.T`. */
  readonly name: string;
  readonly width: number;
  readonly height: number;
  readonly rows: readonly string[];
  readonly colors: SpriteColors;
}

/**
 * A sprite drawn as a 3×3 grid: the corners are drawn once and the edges and centre repeat to
 * fill any size that is a multiple of `slice`.
 */
export interface NineSliceSprite extends Sprite {
  /** Width and height of each of the nine parts, in art pixels. */
  readonly slice: number;
}

/**
 * Builds a sprite from rows of pixel characters.
 *
 * @throws Error when the sprite is empty, its rows differ in width, or a character has no colour.
 * @example
 * const dot = defineSprite('dot', ['.X.', 'XXX', '.X.'], { X: '#ffffff' });
 */
export const defineSprite = (
  name: string,
  rows: readonly string[],
  colors: SpriteColors,
): Sprite => {
  const width = rows[0]?.length ?? 0;
  if (width === 0) {
    throw new Error(`Sprite "${name}" has no pixels`);
  }
  rows.forEach((row, rowIndex) => {
    if (row.length !== width) {
      throw new Error(
        `Sprite "${name}" row ${rowIndex} is ${row.length} pixels wide; expected ${width}`,
      );
    }
    for (const character of row) {
      if (character !== TRANSPARENT_PIXEL && !Object.hasOwn(colors, character)) {
        throw new Error(
          `Sprite "${name}" row ${rowIndex} uses "${character}", which has no colour`,
        );
      }
    }
  });
  return { name, width, height: rows.length, rows, colors };
};

/**
 * Calls `paint` once for every opaque pixel of `sprite`, in reading order.
 *
 * @param paint - Receives the pixel's column, row and CSS colour.
 */
export const forEachOpaquePixel = (
  sprite: Sprite,
  paint: (column: number, row: number, color: string) => void,
): void => {
  sprite.rows.forEach((row, rowIndex) => {
    Array.from(row).forEach((character, columnIndex) => {
      const color = sprite.colors[character];
      if (color !== undefined) {
        paint(columnIndex, rowIndex, color);
      }
    });
  });
};

/** Colours, from the outside in, for each ring of a {@link defineBevelledNineSlice} frame. */
export interface BevelBands {
  /** Used on the top and left sides, which face the light. One character per ring. */
  readonly lit: string;
  /** Used on the bottom and right sides. Same length as `lit`. */
  readonly shaded: string;
  /** Fills the middle part, or {@link TRANSPARENT_PIXEL} to leave it see-through. */
  readonly center: string;
}

/**
 * Builds a square nine-slice frame from rings of colour, so a frame's look is a few characters
 * instead of hundreds. The top-left half of each ring uses `bands.lit`, the bottom-right half
 * `bands.shaded`, and the four outermost corner pixels are cut away for a rounded look.
 *
 * @throws Error when `lit` and `shaded` differ in length, or any character has no colour.
 * @example
 * defineBevelledNineSlice('panel', { lit: 'KW', shaded: 'KG', center: 'F' }, colors);
 */
export const defineBevelledNineSlice = (
  name: string,
  bands: BevelBands,
  colors: SpriteColors,
): NineSliceSprite => {
  const slice = bands.lit.length;
  if (bands.shaded.length !== slice) {
    throw new Error(`Nine-slice "${name}" needs as many shaded bands as lit bands`);
  }
  const size = slice * 3;
  const last = size - 1;
  const rows = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => {
      const fromLitSide = Math.min(row, column);
      const fromShadedSide = Math.min(last - row, last - column);
      const depth = Math.min(fromLitSide, fromShadedSide);
      const isOuterCorner = (row === 0 || row === last) && (column === 0 || column === last);
      if (isOuterCorner) {
        return TRANSPARENT_PIXEL;
      }
      if (depth >= slice) {
        return bands.center;
      }
      const bandsForSide = fromLitSide <= fromShadedSide ? bands.lit : bands.shaded;
      return bandsForSide.charAt(depth);
    }).join(''),
  );
  return { ...defineSprite(name, rows, colors), slice };
};
