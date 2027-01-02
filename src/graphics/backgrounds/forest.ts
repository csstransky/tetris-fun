import {
  LANDSCAPE_HEIGHT,
  LANDSCAPE_WIDTH,
  placeInEachHalf,
  tileAcross,
} from '@/graphics/backgrounds/Background.ts';
import type { LandscapeLayer } from '@/graphics/backgrounds/Background.ts';
import { defineCloudLayer, defineMountainRange, definePineTree } from '@/graphics/generators.ts';
import type { CloudBank, PineTreeShape } from '@/graphics/generators.ts';
import { defineSprite } from '@/graphics/Sprite.ts';
import type { Sprite, SpriteColors } from '@/graphics/Sprite.ts';

/** The forest repeats twice across the strip, so scenery that stands out can repeat once. */
const FOREST_PERIOD = LANDSCAPE_WIDTH / 2;

export const cloudBank = (
  column: number,
  row: number,
  widths: readonly number[],
  lean = -2,
  wisp = false,
): CloudBank => ({ column, row, widths, lean, wisp });

/** Long, slanted banks of fair-weather cloud. */
const SLANTED_BANKS: readonly CloudBank[] = [
  cloudBank(56, 4, [8, 8, 24, 24, 40, 40, 56, 56, 72, 72, 84, 84, 76, 76, 52, 52, 28], -2),
  cloudBank(114, 30, [8, 8, 20, 20, 32, 32, 40, 40, 30, 30, 14], -2),
  cloudBank(18, 36, [12, 24, 24, 14], -2, true),
  cloudBank(86, 48, [16, 30, 30, 18], -2, true),
  cloudBank(6, 4, [6, 6, 14, 14, 22, 22, 16], -1),
];

/** @param colors - As for `defineCloudLayer`. */
export const cloudLayer = (
  background: string,
  colors: SpriteColors,
  banks: readonly CloudBank[] = SLANTED_BANKS,
): LandscapeLayer =>
  tileAcross(
    defineCloudLayer(`${background}.clouds`, { width: FOREST_PERIOD, height: 56, banks }, colors),
    4,
  );

/**
 * @param snowLine - Height above the foot of the mountains where their snow starts, in art pixels.
 *   The tallest peak is 70.
 * @param colors - As for `defineMountainRange`.
 */
export const mountainLayer = (
  background: string,
  snowLine: number,
  colors: SpriteColors,
): LandscapeLayer =>
  tileAcross(
    defineMountainRange(
      `${background}.mountains`,
      {
        width: FOREST_PERIOD,
        height: 72,
        steepness: 1,
        snowLine,
        baseHeight: 24,
        peaks: [
          { column: 20, height: 64 },
          { column: 56, height: 46 },
          { column: 88, height: 70 },
          { column: 116, height: 42 },
        ],
      },
      colors,
    ),
    60,
  );

const FAR_TREE_SHAPE: Omit<PineTreeShape, 'seed'> = {
  width: 21,
  height: 48,
  tiers: 5,
  trunkHeight: 6,
};

/** The top left corner of a tree within half of the strip, in art pixels. */
type TreePlace = readonly [column: number, row: number];

/**
 * Plants trees in both halves of the strip, back to front.
 *
 * @param trees - Used in turn, one per place.
 */
export const plantTrees = (
  trees: readonly Sprite[],
  places: readonly TreePlace[],
): readonly LandscapeLayer[] =>
  places.flatMap(([column, row], index) => {
    const tree = trees[index % trees.length];
    return tree === undefined ? [] : placeInEachHalf(tree, column, row);
  });

/** Where each distant pine stands within half of the strip. */
const FAR_TREE_PLACES: readonly TreePlace[] = [
  [-4, 100],
  [10, 96],
  [24, 102],
  [38, 98],
  [53, 103],
  [67, 97],
  [81, 101],
  [95, 96],
  [109, 100],
];

/**
 * The band of distant pines in front of the mountains, with solid color below so no mountain shows
 * between their trunks.
 *
 * @param colors - As for `definePineTree`; `K` also fills the forest floor.
 */
export const farForestLayers = (
  background: string,
  colors: SpriteColors,
  isSnowy = false,
): readonly LandscapeLayer[] => {
  const floor = defineSprite(
    `${background}.forestFloor`,
    Array.from({ length: 32 }, () => 'KKKKKKKK'),
    colors,
  );
  const trees = [1, 2, 3].map((seed) =>
    definePineTree(
      `${background}.farTree${String(seed)}`,
      { ...FAR_TREE_SHAPE, seed, isSnowy },
      colors,
    ),
  );
  return [tileAcross(floor, 128), ...plantTrees(trees, FAR_TREE_PLACES)];
};

/**
 * A big pine for the front of the forest, 45 × 98 art pixels.
 *
 * @param colors - As for `definePineTree`.
 */
export const nearPine = (
  background: string,
  seed: number,
  colors: SpriteColors,
  isSnowy = false,
): Sprite =>
  definePineTree(
    `${background}.pine${String(seed)}`,
    { width: 45, height: 98, tiers: 7, trunkHeight: 10, seed, isSnowy },
    colors,
  );

/** Where each big pine stands within half of the strip. */
const NEAR_PINE_PLACES: readonly TreePlace[] = [
  [-12, 68],
  [20, 74],
  [54, 66],
  [88, 72],
];

/** The four big pines at the front of the forest; each overlaps the one to its left. */
export const nearPineLayers = (pines: readonly Sprite[]): readonly LandscapeLayer[] =>
  plantTrees(pines, NEAR_PINE_PLACES);

/** Grass over cobbled dirt: `H` / `G` lit and plain grass, `K` its edge, `D` / `E` / `d` dirt. */
export const GRASSY_GROUND: readonly string[] = [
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
];

/** Snow lying in smooth drifts over the same dirt: `H` / `G` lit and shaded snow. */
export const SNOWY_GROUND: readonly string[] = [
  '.....HHHHHHHH...............HHH.',
  '..HHHHHHHHHHHHHH......HHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHGGGGHHHHHHHHGGGGGHHHHHHHHHHH',
  'GGGGGGGGGGHHHGGGGGGGGGGGHHHGGGGG',
  'GGGKGGGGGGGGGGGGKKGGGGGGGGGGKGGG',
  ...GRASSY_GROUND.slice(8),
];

/**
 * The strip of ground the forest stands on.
 *
 * @param rows - {@link GRASSY_GROUND} or {@link SNOWY_GROUND}.
 */
export const groundLayer = (
  background: string,
  rows: readonly string[],
  colors: SpriteColors,
): LandscapeLayer =>
  tileAcross(defineSprite(`${background}.ground`, rows, colors), LANDSCAPE_HEIGHT - rows.length);

/**
 * Stands a sprite on the ground with its foot in the grass.
 *
 * @param depth - How far its foot sinks below the tips of the grass, in art pixels. Further down
 *   looks nearer.
 */
export const standOnGround = (sprite: Sprite, column: number, depth = 5): LandscapeLayer => ({
  sprite,
  column,
  row: LANDSCAPE_HEIGHT - GRASSY_GROUND.length + depth - sprite.height,
  repeat: false,
});
