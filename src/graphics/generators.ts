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

/** The shape of a {@link definePineTree} tree, in art pixels. */
export interface PineTreeShape {
  /** Odd, so the trunk sits on a centre column. */
  readonly width: number;
  readonly height: number;
  /** How many jagged layers of branches the canopy has. */
  readonly tiers: number;
  readonly trunkHeight: number;
}

/**
 * A pine tree with stepped tiers of branches: lit on the left, shaded on the right and outlined.
 *
 * @param colors - Must define `K` outline, `S` shadow, `B` base and `L` light for the needles,
 *   and `T` for the trunk.
 */
export const definePineTree = (
  name: string,
  shape: PineTreeShape,
  colors: SpriteColors,
): Sprite => {
  const center = (shape.width - 1) / 2;
  const canopyHeight = shape.height - shape.trunkHeight;
  const halfWidthAt = (row: number): number => {
    if (row < 0 || row >= canopyHeight) {
      return -1;
    }
    const progress = (row + 1) / canopyHeight;
    const tierProgress = ((row * shape.tiers) / canopyHeight) % 1;
    return Math.floor(progress * center * (0.55 + 0.45 * tierProgress));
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
    const isEdge = offset === halfWidth || offset > halfWidthAt(row + 1);
    if (isEdge || row === 0) {
      return 'K';
    }
    if (column < center - halfWidth / 3) {
      return 'L';
    }
    return column > center + halfWidth / 3 ? 'S' : 'B';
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
}

/**
 * A seamless range of mountains: slopes facing left are lit, slopes facing right are shaded,
 * and everything above the snow line is snow. Tiles horizontally.
 *
 * @param colors - Must define `L` lit rock, `S` shaded rock, `W` lit snow and `w` shaded snow.
 */
export const defineMountainRange = (
  name: string,
  shape: MountainRangeShape,
  colors: SpriteColors,
): Sprite =>
  generateSprite(name, shape.width, shape.height, colors, (column, row) => {
    let tallestHeight = -1;
    let tallestPeak: MountainPeak | null = null;
    for (const peak of shape.peaks) {
      const height =
        peak.height - wrappedDistance(column, peak.column, shape.width) * shape.steepness;
      if (height > tallestHeight) {
        tallestHeight = height;
        tallestPeak = peak;
      }
    }
    const elevation = shape.height - row;
    if (tallestPeak === null || elevation > tallestHeight) {
      return TRANSPARENT_PIXEL;
    }
    const isLitSlope =
      (column - tallestPeak.column + shape.width * 1.5) % shape.width < shape.width / 2;
    const ragged = (column * 7) % 3;
    if (elevation > shape.snowLine + ragged) {
      return isLitSlope ? 'W' : 'w';
    }
    return isLitSlope ? 'L' : 'S';
  });

/** One puff of a {@link defineCloudBank}. */
export interface CloudPuff {
  readonly column: number;
  readonly row: number;
  readonly radius: number;
}

/** The shape of a {@link defineCloudBank}, in art pixels. */
export interface CloudBankShape {
  readonly width: number;
  readonly height: number;
  readonly puffs: readonly CloudPuff[];
  /** Rows from here down are flattened away, giving clouds a flat base. */
  readonly baseRow: number;
}

/**
 * Clouds made of round puffs with a flat base and a shaded underside. Tiles horizontally.
 *
 * @param colors - Must define `W` for the lit cloud and `S` for its underside.
 */
export const defineCloudBank = (
  name: string,
  shape: CloudBankShape,
  colors: SpriteColors,
): Sprite => {
  const isCloud = (column: number, row: number): boolean =>
    row < shape.baseRow &&
    shape.puffs.some(
      (puff) =>
        wrappedDistance(column, puff.column, shape.width) ** 2 + (row - puff.row) ** 2 <=
        puff.radius ** 2,
    );

  return generateSprite(name, shape.width, shape.height, colors, (column, row) => {
    if (!isCloud(column, row)) {
      return TRANSPARENT_PIXEL;
    }
    const isUnderside = row >= shape.baseRow - 2 || !isCloud(column, row + 2);
    return isUnderside ? 'S' : 'W';
  });
};
