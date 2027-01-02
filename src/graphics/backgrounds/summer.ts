import type { Background } from '@/graphics/backgrounds/Background.ts';
import {
  GRASSY_GROUND,
  cloudBank,
  cloudLayer,
  farForestLayers,
  groundLayer,
  mountainLayer,
  nearPine,
  plantTrees,
  standOnGround,
} from '@/graphics/backgrounds/forest.ts';
import { defineLeafyTree, defineParticleTile } from '@/graphics/generators.ts';
import { defineSprite } from '@/graphics/Sprite.ts';
import type { Sprite } from '@/graphics/Sprite.ts';

const SKY = '#2878f0';

/** Tall heaps of cloud with flat undersides, as on a hot afternoon. */
const HEAPED_BANKS = [
  cloudBank(
    46,
    0,
    [10, 16, 20, 22, 22, 30, 38, 42, 44, 44, 56, 62, 66, 68, 68, 68, 74, 78, 80, 80, 76],
    0,
  ),
  cloudBank(64, 8, [8, 14, 18, 20, 20, 24, 30, 34, 36, 40, 42, 42, 40], 0),
  cloudBank(112, 30, [8, 12, 14, 14, 22, 26, 28, 28, 34, 36, 34], 0),
  cloudBank(16, 40, [14, 30, 30, 20], 0, true),
];

const BARK = { L: '#a87038', T: '#704818', S: '#382008' };
const LEAF_COLORS = { H: '#a0e020', G: '#38b018', D: '#087820', K: '#003814', ...BARK };

const PINE = nearPine('summer', 1, { K: '#001008', D: '#006018', G: '#18982c', ...BARK });
const leafyTree = (seed: number): Sprite =>
  defineLeafyTree(
    `summer.tree${String(seed)}`,
    { width: 58, height: 88, trunkHeight: 24, seed },
    LEAF_COLORS,
  );
const FIRST_TREE = leafyTree(3);
const SECOND_TREE = leafyTree(4);

const SUNFLOWER = defineSprite(
  'summer.sunflower',
  [
    '....Y.Y.Y....',
    '..Y.YYYYY.Y..',
    '...YYOOOYY...',
    '.YYYOBBBOYYY.',
    '..YOBBbBBOY..',
    '.YYOBbBbBOYY.',
    '..YOBBbBBOY..',
    '.YYYOBBBOYYY.',
    '...YYOOOYY...',
    '..Y.YYYYY.Y..',
    '....Y.Y.Y....',
    '......G......',
    '......G......',
    '..GG..G......',
    '.GGGG.G..GG..',
    '..GGGGG.GGGG.',
    '....GGGGGGG..',
    '......GGG....',
    '......G......',
    '......G......',
    '......G......',
    '......G......',
  ],
  { Y: '#fcd820', O: '#f09000', B: '#703808', b: '#a86020', G: '#50c818' },
);

const BERRY_BUSH = defineLeafyTree(
  'summer.berryBush',
  { width: 30, height: 18, trunkHeight: 0, seed: 9, berryShare: 0.12 },
  { ...LEAF_COLORS, R: '#f83868' },
);

const FIREFLY_COLORS = { Y: '#fcfc98', y: '#c8e838' };

/** High summer: heaped clouds, bare peaks and leafy trees among the pines. */
export const SUMMER: Background = {
  id: 'summer',
  name: 'Summer',
  sky: SKY,
  layers: [
    cloudLayer('summer', { W: '#fcfcfc', S: '#a8ccfc' }, HEAPED_BANKS),
    mountainLayer('summer', 99, {
      L: '#90b8b0',
      S: '#608c98',
      D: '#406c84',
      W: '#fcfcfc',
      w: '#c8dcfc',
    }),
    ...farForestLayers('summer', {
      K: '#004830',
      D: '#006038',
      G: '#088848',
      L: '#088848',
      T: '#006038',
      S: '#003020',
    }),
    ...plantTrees(
      [PINE, FIRST_TREE, PINE, SECOND_TREE],
      [
        [-12, 68],
        [18, 77],
        [60, 70],
        [88, 80],
      ],
    ),
    groundLayer('summer', GRASSY_GROUND, {
      H: '#90e010',
      G: '#008c18',
      K: '#001c00',
      d: '#583008',
      D: '#b87828',
      E: '#d8a050',
    }),
    standOnGround(BERRY_BUSH, 6, 3),
    standOnGround(SUNFLOWER, 38, 5),
    standOnGround(SUNFLOWER, 51, 7),
    standOnGround(BERRY_BUSH, 92, 4),
    standOnGround(SUNFLOWER, 144, 4),
    standOnGround(BERRY_BUSH, 184, 4),
    standOnGround(SUNFLOWER, 218, 6),
    standOnGround(SUNFLOWER, 231, 4),
  ],
  particles: {
    far: defineParticleTile(
      'summer.fireflies.far',
      { size: 128, count: 8, seed: 31, shapes: [['y']] },
      FIREFLY_COLORS,
    ),
    near: defineParticleTile(
      'summer.fireflies.near',
      { size: 128, count: 5, seed: 32, shapes: [['.y.', 'yYy', '.y.']] },
      FIREFLY_COLORS,
    ),
    motion: 'hover',
  },
};
