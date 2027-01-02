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

/** How far `to` lies to the right of `from` on a tile that repeats every `width` pixels. */
const wrappedDistanceRight = (from: number, to: number, width: number): number =>
  (((to - from) % width) + width) % width;

/** The value `progress` of the way from `start` to `end`, where `progress` runs from 0 to 1. */
const interpolate = (start: number, end: number, progress: number): number =>
  start + (end - start) * progress;

/**
 * Large primes that {@link noise} multiplies by, so that neighboring inputs land far apart. Any
 * large primes would do, but changing them redraws all the scenery.
 */
const HASH_PRIMES = { first: 374761393, second: 668265263, mix: 1274126177 } as const;

/** How far {@link noise} shifts a hash to fold its high bits, the best mixed, into its low bits. */
const HASH_SHIFTS = { beforeMix: 13, afterMix: 16 } as const;

/** How many values an unsigned 32-bit integer can take. */
const UNSIGNED_32_BIT_RANGE = 2 ** 32;

/**
 * A repeatable pseudo-random number from two integers, so generated scenery looks hand-placed
 * yet comes out identical every time. It hashes the integers in 32-bit arithmetic: multiply by
 * primes, then fold, multiply and fold again.
 *
 * @returns A number from 0 (inclusive) to 1 (exclusive).
 */
export const noise = (first: number, second: number): number => {
  const combined = Math.imul(first, HASH_PRIMES.first) + Math.imul(second, HASH_PRIMES.second);
  const mixed = Math.imul(combined ^ (combined >>> HASH_SHIFTS.beforeMix), HASH_PRIMES.mix);
  const unsignedHash = (mixed ^ (mixed >>> HASH_SHIFTS.afterMix)) >>> 0;
  return unsignedHash / UNSIGNED_32_BIT_RANGE;
};

/** The shape of a {@link definePineTree} tree, in art pixels. */
export interface PineTreeShape {
  /** Odd, so the trunk sits on a center column. */
  readonly width: number;
  readonly height: number;
  /** How many jagged layers of branches the canopy has. */
  readonly tiers: number;
  /** Height of the bare trunk below the branches. */
  readonly trunkHeight: number;
  /** Varies the jagged edge and needle strokes, so trees of the same shape differ. */
  readonly seed: number;
  /** Lays snow on the slopes of the branches. */
  readonly isSnowy?: boolean;
}

/** What the trunk of any tree is drawn from, in art pixels. */
type TrunkShape = Pick<PineTreeShape, 'height' | 'trunkHeight' | 'seed'>;

/**
 * Added to a tree's seed so that each detail draws its own noise instead of repeating another's
 * pattern.
 */
const PINE_SEED_OFFSETS = { edge: 7, bark: 13, snow: 19 } as const;

/** The trunk of a tree. */
const TRUNK = {
  /** Thickness at the ground, as a fraction of the tree's height. */
  thickness: 0.1,
  /** Thickness where the trunk meets the branches, as a fraction of its foot. */
  taper: 0.6,
} as const;

/** The bark on a trunk, drawn as short vertical strips that are each one tone. */
const BARK = {
  /** Rows before a column of bark may change tone. */
  stripHeight: 4,
  /** Share of strips that are dark grooves. */
  grooveShare: 0.3,
  /** Share of strips that catch the light. */
  ridgeShare: 0.15,
  /** Keeps the noise of neighboring columns apart; must exceed the strips in one column. */
  columnSpacing: 31,
} as const;

/** The outline of a pine's canopy. Widths are fractions of the widest the canopy may be there. */
const CANOPY = {
  /** Width at the tip of the tree; the canopy widens evenly from here to the bottom. */
  tipWidth: 0.08,
  /** Width at the top of a tier; each tier flares from here to its full width. */
  tierTopWidth: 0.55,
  /** Up to this many pixels, rounded down, are bitten out of each row to make the edge jagged. */
  jaggedness: 2.5,
  /** Share of the edge drawn in bright needles. */
  brightEdgeShare: 0.5,
} as const;

/**
 * The broken strokes of needles inside a pine's canopy. Density is the share of dashes drawn, and
 * reach is the distance from the trunk as a fraction of the distance to the edge.
 */
const NEEDLES = {
  /** Rows from the top of one stroke to the top of the next. */
  strokeSpacing: 5,
  strokeThickness: 2,
  /** Rows a stroke drops per column away from the trunk. */
  slope: 0.5,
  /** Columns in each dash of a stroke. */
  dashLength: 4,
  densityAtTrunk: 0.1,
  densityAtEdge: 0.9,
  /** Beyond this reach, the top row of a stroke is bright. */
  brightReach: 0.5,
} as const;

/** The snow on a pine's branches, lying along the sloped top of each tier. */
const SNOW = {
  /** Columns of snow in from the canopy's edge: at least this many. */
  minimumDepth: 2,
  /** Up to this many more columns, varied row by row. */
  extraDepth: 5,
  /** Share of each tier, from its top, that holds snow; the underside of the branches stays bare. */
  tierShare: 0.7,
  /** Snow never reaches further in than this share of the way, so thin tops stay dark inside. */
  widestShare: 0.45,
  /** Columns of shaded snow along its inner edge. */
  shadedColumns: 1,
} as const;

/**
 * One pixel of a tree's trunk, which narrows from the ground up to the branches. The bark is lit
 * along the left edge and shaded along the right, with broken vertical grooves between.
 *
 * @param offset - Columns right of the trunk's center; negative to the left.
 * @param row - Rows below the branches.
 * @returns `L` for lit bark, `T` for plain bark, `S` for shaded bark, or a transparent pixel
 *   outside the trunk.
 */
const treeTrunkPixelAt = (offset: number, row: number, shape: TrunkShape): string => {
  const footHalfWidth = Math.round((shape.height * TRUNK.thickness) / 2);
  const progress = (row + 1) / shape.trunkHeight;
  const halfWidth = Math.round(footHalfWidth * interpolate(TRUNK.taper, 1, progress));
  if (Math.abs(offset) > halfWidth) {
    return TRANSPARENT_PIXEL;
  }
  if (offset === halfWidth) {
    return 'S';
  }
  if (offset === -halfWidth) {
    return 'L';
  }
  const strip = Math.floor(row / BARK.stripHeight + noise(offset, shape.seed));
  const tone = noise(offset * BARK.columnSpacing + strip, shape.seed + PINE_SEED_OFFSETS.bark);
  if (tone < BARK.grooveShare) {
    return 'S';
  }
  return tone > 1 - BARK.ridgeShare ? 'L' : 'T';
};

/** Distance from the trunk's center to the edge of a pine's canopy, in whole columns. */
const pineTreeCanopyHalfWidthAt = (row: number, shape: PineTreeShape): number => {
  const canopyHeight = shape.height - shape.trunkHeight;
  const tierHeight = canopyHeight / shape.tiers;
  const tierProgress = (row % tierHeight) / tierHeight;
  const widestHalfWidth = (shape.width - 1) / 2;
  const fullHalfWidth = interpolate(CANOPY.tipWidth, 1, row / canopyHeight) * widestHalfWidth;
  const flaredHalfWidth = fullHalfWidth * interpolate(CANOPY.tierTopWidth, 1, tierProgress);
  const bite = Math.floor(noise(row, shape.seed) * CANOPY.jaggedness);
  return Math.max(0, Math.floor(flaredHalfWidth) - bite);
};

/**
 * @param offset - Columns right of the trunk's center; negative to the left.
 * @returns `W` for snow, `w` for its shaded edge, or `null` where a pine's canopy has none.
 */
const pineTreeSnowPixelAt = (offset: number, row: number, shape: PineTreeShape): string | null => {
  const tierHeight = (shape.height - shape.trunkHeight) / shape.tiers;
  const isUnderside = (row % tierHeight) / tierHeight > SNOW.tierShare;
  if (isUnderside) {
    return null;
  }
  const side = offset < 0 ? 0 : 1;
  const extraDepth = noise(row * 2 + side, shape.seed + PINE_SEED_OFFSETS.snow) * SNOW.extraDepth;
  const halfWidth = pineTreeCanopyHalfWidthAt(row, shape);
  const depth = Math.min(
    SNOW.minimumDepth + Math.floor(extraDepth),
    Math.ceil(halfWidth * SNOW.widestShare),
  );
  const fromEdge = halfWidth - Math.abs(offset);
  if (fromEdge >= depth) {
    return null;
  }
  return fromEdge >= depth - SNOW.shadedColumns ? 'w' : 'W';
};

/**
 * One pixel of a pine's canopy: an edge of mixed needles around a dark body crossed by broken
 * needle strokes.
 *
 * @param offset - Columns right of the trunk's center; negative to the left.
 * @param row - Rows below the tip of the tree.
 * @returns `G` for bright needles, `D` for dark needles, `K` for the body, `W` or `w` for snow, or a
 *   transparent pixel outside the canopy.
 */
const pineTreeCanopyPixelAt = (offset: number, row: number, shape: PineTreeShape): string => {
  const distance = Math.abs(offset);
  const halfWidth = pineTreeCanopyHalfWidthAt(row, shape);
  if (distance > halfWidth) {
    return TRANSPARENT_PIXEL;
  }
  const snow = shape.isSnowy === true ? pineTreeSnowPixelAt(offset, row, shape) : null;
  if (snow !== null) {
    return snow;
  }
  /** Gives the left and right of the same row or stroke different noise. */
  const numberedBySide = (index: number): number => index * 2 + (offset < 0 ? 0 : 1);

  if (distance === halfWidth) {
    const edgeTone = noise(numberedBySide(row), shape.seed + PINE_SEED_OFFSETS.edge);
    return edgeTone < CANOPY.brightEdgeShare ? 'G' : 'D';
  }
  const reach = distance / halfWidth;
  const unslantedRow = row - Math.floor(distance * NEEDLES.slope);
  const stroke = Math.floor(unslantedRow / NEEDLES.strokeSpacing);
  const rowInStroke = unslantedRow % NEEDLES.strokeSpacing;
  const dash = Math.floor(distance / NEEDLES.dashLength);
  const density = interpolate(NEEDLES.densityAtTrunk, NEEDLES.densityAtEdge, reach);
  const isNeedle =
    rowInStroke < NEEDLES.strokeThickness &&
    noise(numberedBySide(stroke), dash + shape.seed) < density;
  if (!isNeedle) {
    return 'K';
  }
  return reach > NEEDLES.brightReach && rowInStroke === 0 ? 'G' : 'D';
};

/**
 * A pine in the style of 8-bit platformer forests: a dark body under tiers of drooping
 * branches, with needle strokes slanting down and out from the trunk, sparse near the trunk and
 * dense at the branch tips, standing on a tapered trunk of grooved bark.
 *
 * @param colors - Must define `K` for the shadowed body, `D` and `G` for dark and bright
 *   needles, and `L`, `T` and `S` for lit, plain and shaded bark. A snowy pine also needs `W` and
 *   `w` for lit and shaded snow.
 */
export const definePineTree = (
  name: string,
  shape: PineTreeShape,
  colors: SpriteColors,
): Sprite => {
  const center = (shape.width - 1) / 2;
  const canopyHeight = shape.height - shape.trunkHeight;
  return generateSprite(name, shape.width, shape.height, colors, (column, row) =>
    row < canopyHeight
      ? pineTreeCanopyPixelAt(column - center, row, shape)
      : treeTrunkPixelAt(column - center, row - canopyHeight, shape),
  );
};

/** A round bunch of leaves in a {@link defineLeafyTree}, in fractions of the canopy's size. */
interface LeafClump {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

/** The bunches of a canopy, back to front: the crown, its shoulders, then the skirt in front. */
const LEAF_CLUMPS: readonly LeafClump[] = [
  { x: 0.5, y: 0.26, radius: 0.27 },
  { x: 0.27, y: 0.42, radius: 0.25 },
  { x: 0.74, y: 0.4, radius: 0.25 },
  { x: 0.5, y: 0.5, radius: 0.27 },
  { x: 0.2, y: 0.68, radius: 0.2 },
  { x: 0.8, y: 0.66, radius: 0.2 },
  { x: 0.38, y: 0.76, radius: 0.22 },
  { x: 0.63, y: 0.75, radius: 0.23 },
];

/** Share of a canopy's height, from the bottom, where the trunk shows through between bunches. */
const TRUNK_SHOWS_SHARE = 0.3;

/** The leaves of a canopy. */
const LEAVES = {
  /** Size of one leaf, in art pixels. */
  width: 2,
  height: 1,
  /** How far the edge of a bunch wanders, as a fraction of its radius. */
  raggedness: 0.16,
  /** How far noise shifts the light on a leaf, where 1 is the whole range from lit to shaded. */
  flicker: 0.5,
  /** How lit a leaf must be for each tone, from -1 (lower right) to 1 (upper left). */
  highlightAbove: 0.62,
  lightAbove: 0.08,
  darkAbove: -0.5,
} as const;

/** The shape of a {@link defineLeafyTree}, in art pixels. */
export interface LeafyTreeShape {
  readonly width: number;
  readonly height: number;
  /** Height of the bare trunk below the leaves; `0` makes a bush. */
  readonly trunkHeight: number;
  /** Varies the leaves, so trees of the same shape differ. */
  readonly seed: number;
  /** Share of leaves that are berries. None by default. */
  readonly berryShare?: number;
}

/**
 * One pixel of a round canopy: overlapping bunches of leaves, each lit from the upper left and dark
 * along its lower right, where it stands out from the bunch behind.
 *
 * @returns `H`, `G`, `D` or `K` from the brightest leaves to the darkest, `R` for a berry, or a
 *   transparent pixel outside the canopy.
 */
const leafyCanopyPixelAt = (column: number, row: number, shape: LeafyTreeShape): string => {
  const canopyHeight = shape.height - shape.trunkHeight;
  const leaf = Math.floor(column / LEAVES.width) + Math.floor(row / LEAVES.height) * shape.width;
  const raggedness = (noise(leaf, shape.seed) - 0.5) * 2 * LEAVES.raggedness;
  const clump = LEAF_CLUMPS.findLast(({ x, y, radius }) => {
    const across = (column + 0.5) / shape.width - x;
    const down = (row + 0.5) / canopyHeight - y;
    return Math.hypot(across, down) < radius * (1 + raggedness);
  });
  if (clump === undefined) {
    return TRANSPARENT_PIXEL;
  }
  if (noise(leaf, shape.seed + 2) < (shape.berryShare ?? 0)) {
    return 'R';
  }
  const across = ((column + 0.5) / shape.width - clump.x) / clump.radius;
  const down = ((row + 0.5) / canopyHeight - clump.y) / clump.radius;
  const flicker = (noise(leaf, shape.seed + 1) - 0.5) * LEAVES.flicker;
  const light = -(across + down) / Math.SQRT2 + flicker;
  if (light > LEAVES.highlightAbove) {
    return 'H';
  }
  if (light > LEAVES.lightAbove) {
    return 'G';
  }
  return light > LEAVES.darkAbove ? 'D' : 'K';
};

/**
 * A round, leafy tree in the same style as the pines: overlapping bunches of leaves on a tapered
 * trunk of grooved bark. Without a trunk it is a bush.
 *
 * @param colors - Must define `H`, `G`, `D` and `K` for leaves from bright to dark; `L`, `T` and `S`
 *   for lit, plain and shaded bark when it has a trunk; and `R` when it has berries.
 */
export const defineLeafyTree = (
  name: string,
  shape: LeafyTreeShape,
  colors: SpriteColors,
): Sprite => {
  const center = Math.floor(shape.width / 2);
  const canopyHeight = shape.height - shape.trunkHeight;
  return generateSprite(name, shape.width, shape.height, colors, (column, row) => {
    const leaf = row < canopyHeight ? leafyCanopyPixelAt(column, row, shape) : TRANSPARENT_PIXEL;
    if (leaf !== TRANSPARENT_PIXEL || shape.trunkHeight === 0) {
      return leaf;
    }
    return row < canopyHeight * (1 - TRUNK_SHOWS_SHARE)
      ? TRANSPARENT_PIXEL
      : treeTrunkPixelAt(column - center, Math.max(row - canopyHeight, 0), shape);
  });
};

/** One kind of speck in a {@link defineParticleTile}, as rows of pixel characters. */
export type ParticleShape = readonly string[];

/** The layout of a {@link defineParticleTile}, in art pixels. */
export interface ParticleTileShape {
  /** Width and height of the tile. */
  readonly size: number;
  readonly count: number;
  readonly seed: number;
  /** Scattered in turn, so each shape appears equally often. */
  readonly shapes: readonly ParticleShape[];
}

/**
 * Scatters specks such as snowflakes or petals over a tile that repeats in both directions. Each
 * falls somewhere in its own slice of the tile's height, so they spread out evenly.
 *
 * @param colors - Must define every character used in the shapes.
 */
export const defineParticleTile = (
  name: string,
  { size, count, seed, shapes }: ParticleTileShape,
  colors: SpriteColors,
): Sprite => {
  const pixels = new Map<number, string>();
  for (let particle = 0; particle < count; particle += 1) {
    const left = Math.floor(noise(particle * 2, seed) * size);
    const top = Math.floor(((particle + noise(particle * 2 + 1, seed)) / count) * size);
    shapes[particle % shapes.length]?.forEach((shapeRow, rowOffset) => {
      Array.from(shapeRow).forEach((character, columnOffset) => {
        if (character !== TRANSPARENT_PIXEL) {
          const column = (left + columnOffset) % size;
          const row = (top + rowOffset) % size;
          pixels.set(row * size + column, character);
        }
      });
    });
  }
  return generateSprite(
    name,
    size,
    size,
    colors,
    (column, row) => pixels.get(row * size + column) ?? TRANSPARENT_PIXEL,
  );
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

/** Columns in each stair step of a mountain's slopes. */
const SLOPE_STEP_WIDTH = 2;

/**
 * Columns the inner facet of each mountain face widens by per row below the peak. Beyond it lies
 * the darker outer facet.
 */
const INNER_FACET_SPREAD = { lit: 0.6, shaded: 0.3 } as const;

/** How many pixels above the snow line each column's snow ends, repeated along the range. */
const SNOW_EDGE = [0, 1, 2] as const;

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
    const stepColumn = column - (column % SLOPE_STEP_WIDTH);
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
    const isLitSlope =
      wrappedDistanceRight(tallestPeak.column, column, shape.width) >= shape.width / 2;
    const distance = wrappedDistance(column, tallestPeak.column, shape.width);
    const snowEdge = SNOW_EDGE[column % SNOW_EDGE.length] ?? 0;
    if (elevation > shape.snowLine + snowEdge) {
      return isLitSlope ? 'W' : 'w';
    }
    const depthBelowPeak = tallestPeak.height - elevation;
    if (isLitSlope) {
      return distance > depthBelowPeak * INNER_FACET_SPREAD.lit ? 'S' : 'L';
    }
    return distance > depthBelowPeak * INNER_FACET_SPREAD.shaded ? 'D' : 'S';
  });

/** One slanted bank of cloud in a {@link defineCloudLayer}. */
export interface CloudBank {
  /** Center of the top row, in art pixels. */
  readonly column: number;
  /** Top row, in art pixels. */
  readonly row: number;
  /** Width of each row, top to bottom. */
  readonly widths: readonly number[];
  /** Columns each row shifts by from the one above; negative leans the bank to the left. */
  readonly lean: number;
  /** A thin wisp, drawn entirely in the rim color. */
  readonly wisp: boolean;
}

/** The shape of a {@link defineCloudLayer}, in art pixels. */
export interface CloudLayerShape {
  readonly width: number;
  readonly height: number;
  readonly banks: readonly CloudBank[];
}

/** Thickness of the pale rim on a cloud bank, in art pixels. */
const CLOUD_RIM = { leftEndWidth: 4, undersideHeight: 2 } as const;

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
  const spanCovers = (bank: CloudBank, rowIndex: number, column: number): boolean => {
    const width = bank.widths[rowIndex];
    if (width === undefined) {
      return false;
    }
    const center = bank.column + rowIndex * bank.lean;
    return wrappedDistance(column, center, shape.width) <= width / 2;
  };

  const isNearLeftEnd = (bank: CloudBank, rowIndex: number, column: number): boolean => {
    const width = bank.widths[rowIndex] ?? 0;
    const leftEnd = bank.column + rowIndex * bank.lean - width / 2;
    return wrappedDistanceRight(leftEnd, column, shape.width) < CLOUD_RIM.leftEndWidth;
  };

  return generateSprite(name, shape.width, shape.height, colors, (column, row) => {
    let pixel = TRANSPARENT_PIXEL;
    for (const bank of shape.banks) {
      const rowIndex = row - bank.row;
      if (!spanCovers(bank, rowIndex, column)) {
        continue;
      }
      if (bank.wisp) {
        pixel = pixel === 'W' ? 'W' : 'S';
        continue;
      }
      const isRim =
        isNearLeftEnd(bank, rowIndex, column) ||
        !spanCovers(bank, rowIndex + CLOUD_RIM.undersideHeight, column);
      pixel = isRim && pixel !== 'W' ? 'S' : 'W';
    }
    return pixel;
  });
};
