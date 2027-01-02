import { defineCloudLayer, defineMountainRange, definePineTree } from '@/graphics/generators.ts';
import type { CloudBank, PineTreeShape } from '@/graphics/generators.ts';
import { defineSprite } from '@/graphics/Sprite.ts';
import type { Sprite } from '@/graphics/Sprite.ts';

/**
 * Colours of the daytime forest behind the game, taken mostly from the NES palette.
 */
export const LANDSCAPE_COLORS = {
  sky: '#3cbcfc',

  cloud: '#fcfcfc',
  cloudRim: '#a4e4fc',

  mountainLight: '#a8c8f8',
  mountainShade: '#7898e0',
  mountainGully: '#5870c8',
  snow: '#fcfcfc',
  snowShade: '#c8dcfc',

  farTreeBody: '#004058',
  farTreeDark: '#005870',
  farTreeLight: '#007890',
  farTrunkShade: '#002c40',

  pineBody: '#000000',
  pineDark: '#005810',
  pineLight: '#108c20',
  trunkShade: '#301c00',
  trunk: '#5c3800',
  trunkLight: '#8c5c10',

  grassLight: '#b8f818',
  grass: '#00a800',
  soilEdge: '#000000',
  dirtCrack: '#503000',
  dirt: '#ac7c00',
  dirtLight: '#c89c30',
} as const;

const cloudBank = (
  column: number,
  row: number,
  widths: readonly number[],
  lean = -2,
  wisp = false,
): CloudBank => ({ column, row, widths, lean, wisp });

const CLOUDS = defineCloudLayer(
  'landscape.clouds',
  {
    width: 128,
    height: 56,
    banks: [
      cloudBank(56, 4, [8, 8, 24, 24, 40, 40, 56, 56, 72, 72, 84, 84, 76, 76, 52, 52, 28], -2),
      cloudBank(114, 30, [8, 8, 20, 20, 32, 32, 40, 40, 30, 30, 14], -2),
      cloudBank(18, 36, [12, 24, 24, 14], -2, true),
      cloudBank(86, 48, [16, 30, 30, 18], -2, true),
      cloudBank(6, 4, [6, 6, 14, 14, 22, 22, 16], -1),
    ],
  },
  { W: LANDSCAPE_COLORS.cloud, S: LANDSCAPE_COLORS.cloudRim },
);

const MOUNTAINS = defineMountainRange(
  'landscape.mountains',
  {
    width: 128,
    height: 72,
    steepness: 1,
    snowLine: 54,
    baseHeight: 24,
    peaks: [
      { column: 20, height: 64 },
      { column: 56, height: 46 },
      { column: 88, height: 70 },
      { column: 116, height: 42 },
    ],
  },
  {
    L: LANDSCAPE_COLORS.mountainLight,
    S: LANDSCAPE_COLORS.mountainShade,
    D: LANDSCAPE_COLORS.mountainGully,
    W: LANDSCAPE_COLORS.snow,
    w: LANDSCAPE_COLORS.snowShade,
  },
);

const FOREST_FLOOR = defineSprite(
  'landscape.forestFloor',
  Array.from({ length: 32 }, () => 'FFFFFFFF'),
  { F: LANDSCAPE_COLORS.farTreeBody },
);

const FAR_TREE_COLORS = {
  K: LANDSCAPE_COLORS.farTreeBody,
  D: LANDSCAPE_COLORS.farTreeDark,
  G: LANDSCAPE_COLORS.farTreeLight,
  L: LANDSCAPE_COLORS.farTreeLight,
  T: LANDSCAPE_COLORS.farTreeDark,
  S: LANDSCAPE_COLORS.farTrunkShade,
};

const PINE_COLORS = {
  K: LANDSCAPE_COLORS.pineBody,
  D: LANDSCAPE_COLORS.pineDark,
  G: LANDSCAPE_COLORS.pineLight,
  L: LANDSCAPE_COLORS.trunkLight,
  T: LANDSCAPE_COLORS.trunk,
  S: LANDSCAPE_COLORS.trunkShade,
};

const FAR_TREE_SHAPE: Omit<PineTreeShape, 'seed'> = {
  width: 21,
  height: 48,
  tiers: 5,
  trunkHeight: 6,
};

const PINE_SHAPE: Omit<PineTreeShape, 'seed'> = {
  width: 45,
  height: 98,
  tiers: 7,
  trunkHeight: 10,
};

const FAR_TREES = [1, 2, 3].map((seed) =>
  definePineTree(`landscape.farTree${seed}`, { ...FAR_TREE_SHAPE, seed }, FAR_TREE_COLORS),
);

const PINES = [1, 2].map((seed) =>
  definePineTree(`landscape.pine${seed}`, { ...PINE_SHAPE, seed }, PINE_COLORS),
);

const GROUND = defineSprite(
  'landscape.ground',
  [
    '..HH......H.........HH.....H....',
    '.HHHH....HHH..H....HHHH...HHH..H',
    'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
    'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
    'HHGHHHHGGHHHHHGHHHGHHHHHGGHHHGHH',
    'GGGGHGGGGGGHGGGGGGGGGHGGGGGGGGHG',
    'GKGGGGKGGGGGGGKGGGKGGGKGGGGKGGGG',
    'KKGKKKKKGKKKGKKKKKKGKKKKGKKKKKGK',
    'DDDDdDDDDDDDdDDDDDDdDDDDDDDdDDDD',
    'DEEDdDEEDDDdDDEEDDDdDEEDDDDdDDEE',
    'DEDDdDEDDDDdDDEDDDddDEDDDDdDDDED',
    'DDDddDDDDDDdDDDDDdDDDDDDDdDDDDDD',
    'ddddDdddDDdddddddDDDdddddDdddddD',
    'DDdDDDDdDDDDDdDDDDDdDDDDDDDDdDDD',
    'DEdDDEEdDDDEEdDDDEEdDDDDEEDDdDEE',
    'DDdDDEDddDDEDdDDDEDDddDDEDDDdDED',
    'DDddDDDDdDDDDddDDDDDDdDDDDDddDDD',
    'ddDdddddDdddDDdddddddDdddddDDddd',
    'DDDDdDDDDDDDDDDdDDDDDDDdDDDDDDDD',
    'DEEDdDEEDDDDEEDdDDEEDDDdDDEEDDDD',
  ],
  {
    H: LANDSCAPE_COLORS.grassLight,
    G: LANDSCAPE_COLORS.grass,
    K: LANDSCAPE_COLORS.soilEdge,
    d: LANDSCAPE_COLORS.dirtCrack,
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

/** Width of the landscape strip, in art pixels. Every layer tiles within it. */
export const LANDSCAPE_WIDTH = 128;

/** Height of the landscape strip, in art pixels. The sky continues above it. */
export const LANDSCAPE_HEIGHT = 176;

const placed = (sprite: Sprite | undefined, column: number, row: number): LandscapeLayer => {
  if (sprite === undefined) {
    throw new Error('Landscape layer has no sprite');
  }
  return { sprite, column, row, repeat: false };
};

/** The landscape's layers, back to front. The sky behind them is one flat colour. */
export const LANDSCAPE_LAYERS: readonly LandscapeLayer[] = [
  { sprite: CLOUDS, column: 0, row: 4, repeat: true },
  { sprite: MOUNTAINS, column: 0, row: 60, repeat: false },
  { sprite: FOREST_FLOOR, column: 0, row: 128, repeat: true },
  placed(FAR_TREES[0], -4, 100),
  placed(FAR_TREES[1], 10, 96),
  placed(FAR_TREES[2], 24, 102),
  placed(FAR_TREES[0], 38, 98),
  placed(FAR_TREES[1], 53, 103),
  placed(FAR_TREES[2], 67, 97),
  placed(FAR_TREES[0], 81, 101),
  placed(FAR_TREES[1], 95, 96),
  placed(FAR_TREES[2], 109, 100),
  placed(PINES[0], -12, 68),
  placed(PINES[1], 20, 74),
  placed(PINES[0], 54, 66),
  placed(PINES[1], 88, 72),
  { sprite: GROUND, column: 0, row: 156, repeat: true },
];

/** Every landscape sprite, for the sprite gallery. */
export const LANDSCAPE_SPRITES: readonly Sprite[] = [
  CLOUDS,
  MOUNTAINS,
  FOREST_FLOOR,
  ...FAR_TREES,
  ...PINES,
  GROUND,
];
