import { TRANSPARENT_PIXEL, defineSprite } from '@/graphics/Sprite.ts';
import type { Sprite, SpriteColors } from '@/graphics/Sprite.ts';

/**
 * Builds a sprite by asking `pixelAt` for the character of every pixel, so scenery can be
 * described by a rule instead of written out by hand.
 */
const generateSprite = (
  name: string,
  width: number,
  height: number,
  colors: SpriteColors,
  pixelAt: (column: number, row: number) => string,
): Sprite => {
  const rows = Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (_, column) => pixelAt(column, row)).join(''),
  );
  return defineSprite(name, rows, colors);
};

/** Horizontal distance between two columns of a tile that repeats every `width` pixels. */
const wrappedDistance = (from: number, to: number, width: number): number => {
  const distance = Math.abs(from - to) % width;
  return Math.min(distance, width - distance);
};

/**
 * A repeatable pseudo-random number from two integers, so generated scenery looks hand-placed
 * yet comes out identical every time.
 *
 * @returns A number from 0 (inclusive) to 1 (exclusive).
 */
export const noise = (first: number, second: number): number => {
  let hash = Math.imul(first, 374761393) + Math.imul(second, 668265263);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
};

/** The shape of a {@link definePineTree} tree, in art pixels. */
export interface PineTreeShape {
  /** Odd, so the trunk sits on a centre column. */
  readonly width: number;
  readonly height: number;
  /** How many jagged layers of branches the canopy has. */
  readonly tiers: number;
  readonly trunkHeight: number;
  /** Varies the jagged edge and needle strokes, so trees of the same shape differ. */
  readonly seed: number;
}

/**
 * A pine in the style of 8-bit platformer forests: a dark body under tiers of drooping
 * branches, with needle strokes slanting down and out from the trunk, sparse near the trunk and
 * dense at the branch tips.
 *
 * @param colors - Must define `K` for the shadowed body, `D` and `G` for dark and bright
 *   needles, and `T` for the trunk.
 */
export const definePineTree = (
  name: string,
  shape: PineTreeShape,
  colors: SpriteColors,
): Sprite => {
  const center = (shape.width - 1) / 2;
  const canopyHeight = shape.height - shape.trunkHeight;
  const tierHeight = canopyHeight / shape.tiers;
  const halfWidthAt = (row: number): number => {
    if (row < 0 || row >= canopyHeight) {
      return -1;
    }
    const progress = row / canopyHeight;
    const tierProgress = (row % tierHeight) / tierHeight;
    const envelope = (0.08 + 0.92 * progress) * center;
    const jag = Math.floor(noise(row, shape.seed) * 2.5);
    return Math.max(0, Math.floor(envelope * (0.55 + 0.45 * tierProgress)) - jag);
  };

  return generateSprite(name, shape.width, shape.height, colors, (column, row) => {
    const offset = Math.abs(column - center);
    if (row >= canopyHeight) {
      return offset < 1 ? 'T' : TRANSPARENT_PIXEL;
    }
    const halfWidth = halfWidthAt(row);
    if (offset > halfWidth) {
      return TRANSPARENT_PIXEL;
    }
    const side = column < center ? 0 : 1;
    if (offset === halfWidth) {
      return noise(row * 2 + side, shape.seed + 7) < 0.5 ? 'G' : 'D';
    }
    const reach = halfWidth === 0 ? 1 : offset / halfWidth;
    const strokeLine = row - Math.floor(offset * 0.5);
    const isOnStroke = strokeLine % 5 < 2;
    const dash = noise(Math.floor(strokeLine / 5) * 2 + side, Math.floor(offset / 4) + shape.seed);
    if (isOnStroke && dash < 0.1 + 0.8 * reach) {
      return reach > 0.5 && strokeLine % 5 === 0 ? 'G' : 'D';
    }
    return 'K';
  });
};

/** A peak of a {@link defineMountainRange}. */
export interface MountainPeak {
  readonly column: number;
  /** Height above the bottom of the sprite, in art pixels. */
  readonly height: number;
}

/** The shape of a {@link defineMountainRange}, in art pixels. */
export interface MountainRangeShape {
  readonly width: number;
  readonly height: number;
  readonly peaks: readonly MountainPeak[];
  /** Pixels of height lost per pixel away from a peak. */
  readonly steepness: number;
  /** Height above which slopes are covered in snow. */
  readonly snowLine: number;
  /** Height of the solid foothills along the bottom, so no sky shows below the range. */
  readonly baseHeight: number;
}

/**
 * A seamless range of faceted mountains with stair-stepped slopes. Each peak has a lit face on
 * its left, a shaded face on its right and a darker outer facet on each side; everything above
 * the snow line is snow. Tiles horizontally.
 *
 * @param colors - Must define `L` lit rock, `S` shaded rock, `D` dark rock, `W` lit snow and `w`
 *   shaded snow.
 */
export const defineMountainRange = (
  name: string,
  shape: MountainRangeShape,
  colors: SpriteColors,
): Sprite =>
  generateSprite(name, shape.width, shape.height, colors, (column, row) => {
    const stepColumn = column - (column % 2);
    let tallestHeight = shape.baseHeight;
    let tallestPeak: MountainPeak | null = null;
    for (const peak of shape.peaks) {
      const distance = wrappedDistance(stepColumn, peak.column, shape.width);
      const height = peak.height - distance * shape.steepness;
      if (height > tallestHeight) {
        tallestHeight = height;
        tallestPeak = peak;
      }
    }
    const elevation = shape.height - row;
    if (elevation > tallestHeight) {
      return TRANSPARENT_PIXEL;
    }
    if (tallestPeak === null) {
      return 'S';
    }
    const offset = (column - tallestPeak.column + shape.width * 1.5) % shape.width;
    const isLitSlope = offset < shape.width / 2;
    const distance = wrappedDistance(column, tallestPeak.column, shape.width);
    if (elevation > shape.snowLine + ((column * 7) % 3)) {
      return isLitSlope ? 'W' : 'w';
    }
    const depthBelowPeak = tallestPeak.height - elevation;
    if (isLitSlope) {
      return distance > depthBelowPeak * 0.6 ? 'S' : 'L';
    }
    return distance > depthBelowPeak * 0.3 ? 'D' : 'S';
  });

/** One slanted bank of cloud in a {@link defineCloudLayer}. */
export interface CloudBank {
  /** Centre of the top row, in art pixels. */
  readonly column: number;
  /** Top row, in art pixels. */
  readonly row: number;
  /** Width of each row, top to bottom. */
  readonly widths: readonly number[];
  /** Columns each row shifts by from the one above; negative leans the bank to the left. */
  readonly lean: number;
  /** A thin wisp, drawn entirely in the rim colour. */
  readonly wisp: boolean;
}

/** The shape of a {@link defineCloudLayer}, in art pixels. */
export interface CloudLayerShape {
  readonly width: number;
  readonly height: number;
  readonly banks: readonly CloudBank[];
}

/**
 * Long, slanted cloud banks with stair-stepped edges and a pale rim along the left end and the
 * underside.
 * Tiles horizontally.
 *
 * @param colors - Must define `W` for the cloud body and `S` for its rim and wisps.
 */
export const defineCloudLayer = (
  name: string,
  shape: CloudLayerShape,
  colors: SpriteColors,
): Sprite => {
  const spanCovers = (
    bank: CloudBank,
    rowIndex: number,
    column: number,
    margin: number,
  ): boolean => {
    const width = bank.widths[rowIndex];
    if (width === undefined) {
      return false;
    }
    const center = bank.column + rowIndex * bank.lean;
    return wrappedDistance(column, center, shape.width) * 2 <= width - margin * 2;
  };

  const isNearLeftEnd = (bank: CloudBank, rowIndex: number, column: number): boolean => {
    const width = bank.widths[rowIndex] ?? 0;
    const leftEnd = bank.column + rowIndex * bank.lean - width / 2;
    const fromLeft = (column - leftEnd + shape.width * 2) % shape.width;
    return fromLeft < 4;
  };

  return generateSprite(name, shape.width, shape.height, colors, (column, row) => {
    let pixel = TRANSPARENT_PIXEL;
    for (const bank of shape.banks) {
      const rowIndex = row - bank.row;
      if (!spanCovers(bank, rowIndex, column, 0)) {
        continue;
      }
      if (bank.wisp) {
        pixel = pixel === 'W' ? 'W' : 'S';
        continue;
      }
      const isRim =
        rowIndex >= bank.widths.length - 2 ||
        isNearLeftEnd(bank, rowIndex, column) ||
        !spanCovers(bank, rowIndex + 2, column, 0);
      pixel = isRim && pixel !== 'W' ? 'S' : 'W';
    }
    return pixel;
  });
};
