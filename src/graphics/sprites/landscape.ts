import { defineCloudBank, defineMountainRange, definePineTree } from '@/graphics/generators.ts';
import { defineSprite } from '@/graphics/Sprite.ts';
import type { Sprite } from '@/graphics/Sprite.ts';

/** Colours of the daytime forest behind the game. */
export const LANDSCAPE_COLORS = {
  skyTop: '#2a64d8',
  skyHigh: '#3a86f0',
  skyMiddle: '#4ca6f8',
  skyLow: '#78c8fc',

  cloud: '#ffffff',
  cloudShade: '#b8e4fc',

  mountainLight: '#8cb2e6',
  mountainShade: '#5f86c8',
  snow: '#f2f8ff',
  snowShade: '#c2d6f2',

  farTreeOutline: '#1a5a6a',
  farTreeShade: '#23707a',
  farTree: '#2c8a84',
  farTreeLight: '#3ea48c',

  nearTreeOutline: '#04200c',
  nearTreeShade: '#0c4a1a',
  nearTree: '#167628',
  nearTreeLight: '#2ca43a',
  trunk: '#4a2a10',

  grassShade: '#2a8a18',
  grass: '#5ac828',
  grassLight: '#acf04a',
  dirtOutline: '#1c0c04',
  dirtShade: '#5a3410',
  dirt: '#8a5a1c',
  dirtLight: '#b07a2a',
} as const;

const CLOUDS = defineCloudBank(
  'landscape.clouds',
  {
    width: 128,
    height: 30,
    baseRow: 26,
    puffs: [
      { column: 8, row: 20, radius: 6 },
      { column: 17, row: 14, radius: 9 },
      { column: 28, row: 17, radius: 8 },
      { column: 37, row: 21, radius: 5 },
      { column: 72, row: 21, radius: 5 },
      { column: 80, row: 17, radius: 7 },
      { column: 89, row: 20, radius: 5 },
      { column: 110, row: 9, radius: 4 },
      { column: 116, row: 7, radius: 5 },
      { column: 122, row: 9, radius: 3 },
    ],
  },
  { W: LANDSCAPE_COLORS.cloud, S: LANDSCAPE_COLORS.cloudShade },
);

const MOUNTAINS = defineMountainRange(
  'landscape.mountains',
  {
    width: 128,
    height: 56,
    steepness: 1.2,
    snowLine: 40,
    peaks: [
      { column: 18, height: 50 },
      { column: 52, height: 38 },
      { column: 84, height: 54 },
      { column: 112, height: 34 },
    ],
  },
  {
    L: LANDSCAPE_COLORS.mountainLight,
    S: LANDSCAPE_COLORS.mountainShade,
    W: LANDSCAPE_COLORS.snow,
    w: LANDSCAPE_COLORS.snowShade,
  },
);

const FAR_TREE = definePineTree(
  'landscape.farTree',
  { width: 17, height: 36, tiers: 4, trunkHeight: 2 },
  {
    K: LANDSCAPE_COLORS.farTreeOutline,
    S: LANDSCAPE_COLORS.farTreeShade,
    B: LANDSCAPE_COLORS.farTree,
    L: LANDSCAPE_COLORS.farTreeLight,
    T: LANDSCAPE_COLORS.farTreeOutline,
  },
);

const NEAR_TREE = definePineTree(
  'landscape.nearTree',
  { width: 31, height: 66, tiers: 6, trunkHeight: 4 },
  {
    K: LANDSCAPE_COLORS.nearTreeOutline,
    S: LANDSCAPE_COLORS.nearTreeShade,
    B: LANDSCAPE_COLORS.nearTree,
    L: LANDSCAPE_COLORS.nearTreeLight,
    T: LANDSCAPE_COLORS.trunk,
  },
);

const FOREST_FLOOR = defineSprite(
  'landscape.forestFloor',
  Array.from({ length: 16 }, () => 'FFFFFFFF'),
  { F: LANDSCAPE_COLORS.farTreeShade },
);

const GROUND = defineSprite(
  'landscape.ground',
  [
    '....H...........H.........H.....',
    '...HGH....H....HGH...H...HGH..H.',
    'HHGGGGHHHHGHHHHGGGGHHGHHHGGGGHHG',
    'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG',
    'GgGGGgGGGGGGgGGGGgGGGGGGGgGGGGGg',
    'gggggggggggggggggggggggggggggggg',
    'KgKKgKggKgKKgKKggKgKKgKggKgKKgKK',
    'DDEDDDDDDDdDDDDEDDDDDDDdDDDDDDDD',
    'DEEDDDdDDDDDDDEEDDDdDDDDDDDEDDDD',
    'DDDDDddDDEDDDDDDDDddDDDDEDDDDDdD',
    'DDdDDDDDEEDDDdDDDDDDDDEEDDDDDDDD',
    'DDDDEDDDDDDDDDDDDEDDDDDDDDdDDEDD',
    'dDDDEEDDDDdDDDDDDEEDDDDDDDDDDEED',
    'DDDDDDDDDDDDDdDDDDDDDdDDEDDDDDDD',
    'DDdDDDDEDDDDDDDDDdDDDDDDEEDDDDdD',
    'DDDDDDDEEDDDDDDDDDDDDDDDDDDDDDDD',
  ],
  {
    H: LANDSCAPE_COLORS.grassLight,
    G: LANDSCAPE_COLORS.grass,
    g: LANDSCAPE_COLORS.grassShade,
    K: LANDSCAPE_COLORS.dirtOutline,
    d: LANDSCAPE_COLORS.dirtShade,
    D: LANDSCAPE_COLORS.dirt,
    E: LANDSCAPE_COLORS.dirtLight,
  },
);

/** A sprite placed in the landscape strip. */
export interface LandscapeLayer {
  readonly sprite: Sprite;
  /** Left edge, in art pixels. Sprites crossing the strip's edge wrap around. */
  readonly column: number;
  /** Top edge, in art pixels. */
  readonly row: number;
  /** Repeat the sprite across the whole strip, starting at `column`. */
  readonly repeat: boolean;
}

/** A flat band of sky colour. */
export interface SkyBand {
  readonly color: string;
  /** The band's top row, in art pixels. It runs down to the next band. */
  readonly row: number;
}

/** Width of the landscape strip, in art pixels. Every layer tiles within it. */
export const LANDSCAPE_WIDTH = 128;

/** Height of the landscape strip, in art pixels. The sky continues above it in `skyTop`. */
export const LANDSCAPE_HEIGHT = 168;

/** Sky bands, top to bottom: flat colours rather than a gradient. */
export const SKY_BANDS: readonly SkyBand[] = [
  { color: LANDSCAPE_COLORS.skyTop, row: 0 },
  { color: LANDSCAPE_COLORS.skyHigh, row: 36 },
  { color: LANDSCAPE_COLORS.skyMiddle, row: 66 },
  { color: LANDSCAPE_COLORS.skyLow, row: 92 },
];

const farTree = (column: number, row: number): LandscapeLayer => ({
  sprite: FAR_TREE,
  column,
  row,
  repeat: false,
});

const nearTree = (column: number, row: number): LandscapeLayer => ({
  sprite: NEAR_TREE,
  column,
  row,
  repeat: false,
});

/** The landscape's layers, back to front. */
export const LANDSCAPE_LAYERS: readonly LandscapeLayer[] = [
  { sprite: CLOUDS, column: 0, row: 10, repeat: true },
  { sprite: MOUNTAINS, column: 0, row: 66, repeat: false },
  { sprite: FOREST_FLOOR, column: 0, row: 138, repeat: true },
  farTree(0, 108),
  farTree(9, 113),
  farTree(18, 106),
  farTree(27, 112),
  farTree(37, 109),
  farTree(46, 114),
  farTree(55, 107),
  farTree(64, 112),
  farTree(74, 108),
  farTree(83, 113),
  farTree(92, 106),
  farTree(101, 111),
  farTree(110, 108),
  farTree(119, 113),
  nearTree(-10, 92),
  nearTree(18, 96),
  nearTree(46, 89),
  nearTree(76, 94),
  nearTree(104, 90),
  { sprite: GROUND, column: 0, row: 152, repeat: true },
];

/** Every landscape sprite, for the sprite gallery. */
export const LANDSCAPE_SPRITES: readonly Sprite[] = [
  CLOUDS,
  MOUNTAINS,
  FOREST_FLOOR,
  FAR_TREE,
  NEAR_TREE,
  GROUND,
];
