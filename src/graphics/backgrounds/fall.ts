import type { Background } from '@/graphics/backgrounds/Background.ts';
import {
  GRASSY_GROUND,
  cloudLayer,
  farForestLayers,
  groundLayer,
  mountainLayer,
  nearPine,
  plantTrees,
  standOnGround,
} from '@/graphics/backgrounds/forest.ts';
import { outlined } from '@/graphics/backgrounds/outline.ts';
import { defineLeafyTree, defineParticleTile } from '@/graphics/generators.ts';
import { defineSprite } from '@/graphics/Sprite.ts';
import type { Sprite, SpriteColors } from '@/graphics/Sprite.ts';

const SKY = '#fcc890';
const INK = '#2c1008';

const BARK = { L: '#a06840', T: '#683c20', S: '#341808' };
const RED_LEAVES = { H: '#f88848', G: '#d84020', D: '#981c18', K: '#480c10' };
const ORANGE_LEAVES = { H: '#fcc848', G: '#f08820', D: '#b85010', K: '#5c2008' };
const GOLD_LEAVES = { H: '#fcec78', G: '#f0bc20', D: '#b88008', K: '#5c3c00' };

const leafyTree = (color: string, seed: number, leaves: SpriteColors): Sprite =>
  defineLeafyTree(
    `fall.tree.${color}`,
    { width: 56, height: 90, trunkHeight: 24, seed },
    { ...leaves, ...BARK },
  );
const RED_TREE = leafyTree('red', 5, RED_LEAVES);
const GOLD_TREE = leafyTree('gold', 6, GOLD_LEAVES);
const ORANGE_TREE = leafyTree('orange', 7, ORANGE_LEAVES);

const PINE = nearPine('fall', 2, { K: '#101008', D: '#304818', G: '#587820', ...BARK });

const PUMPKIN = defineSprite(
  'fall.pumpkin',
  outlined(
    [
      '.......gG......',
      '......GG.......',
      '...OOOoGoOOO...',
      '..OLOOoOOoOOD..',
      '.OLLOoOOOoOOOD.',
      '.OLOOoLOOoOODD.',
      '.OLOOoLOOoOODD.',
      '.OLOOoLOOoODDD.',
      '.OOOOoOOOoODDD.',
      '..OOOOoOoODDD..',
      '...DDDDDDDDD...',
    ],
    'K',
  ),
  { K: INK, O: '#f88018', L: '#fcc058', o: '#c05008', D: '#a04008', G: '#508018', g: '#88b030' },
);

const MUSHROOM = defineSprite(
  'fall.mushroom',
  outlined(
    [
      '...CCCC...',
      '..CLLCCc..',
      '.CLLCCCCc.',
      'CCCCCCCCcc',
      'cccccccccc',
      '...SSSs...',
      '...SSSs...',
      '...SSss...',
    ],
    'K',
  ),
  { K: INK, C: '#c07840', L: '#e8b078', c: '#804820', S: '#fce8c8', s: '#c8a888' },
);

const LEAF_PILE = defineSprite(
  'fall.leafPile',
  [
    '.........R..........',
    '......OORRY.........',
    '....YOORROOYR.......',
    '...ROYYORRYOOR..Y...',
    '..OORRYOOYRROYOR....',
    '.YRROOYRROOYYRROOY..',
    'ORYOORRYOORRYOOYRROR',
  ],
  { R: '#c83020', O: '#f08820', Y: '#f8d040' },
);

const LEAF_COLORS = { R: '#d84020', O: '#f08820', Y: '#f8d848' };

/** A hazy fall afternoon, every leafy tree a different color. */
export const FALL: Background = {
  id: 'fall',
  name: 'Fall',
  sky: SKY,
  layers: [
    cloudLayer('fall', { W: '#fcf0dc', S: '#fcdcb4' }),
    mountainLayer('fall', 60, {
      L: '#d8a8b0',
      S: '#a87890',
      D: '#805878',
      W: '#fcf4ec',
      w: '#e8ccd0',
    }),
    ...farForestLayers('fall', {
      K: '#783018',
      D: '#984020',
      G: '#c06028',
      L: '#c06028',
      T: '#984020',
      S: '#502010',
    }),
    ...plantTrees(
      [RED_TREE, GOLD_TREE, PINE, ORANGE_TREE],
      [
        [-16, 76],
        [22, 82],
        [56, 70],
        [84, 78],
      ],
    ),
    groundLayer('fall', GRASSY_GROUND, {
      H: '#d8c040',
      G: '#8c8418',
      K: '#201000',
      d: '#482008',
      D: '#98602c',
      E: '#c08848',
    }),
    standOnGround(LEAF_PILE, 8, 4),
    standOnGround(PUMPKIN, 34, 6),
    standOnGround(PUMPKIN, 48, 7),
    standOnGround(MUSHROOM, 76, 5),
    standOnGround(LEAF_PILE, 104, 5),
    standOnGround(MUSHROOM, 140, 6),
    standOnGround(MUSHROOM, 150, 4),
    standOnGround(LEAF_PILE, 176, 4),
    standOnGround(PUMPKIN, 216, 6),
    standOnGround(LEAF_PILE, 232, 5),
  ],
  particles: {
    far: defineParticleTile(
      'fall.leaves.far',
      { size: 128, count: 9, seed: 41, shapes: [['R'], ['OO'], ['Y']] },
      LEAF_COLORS,
    ),
    near: defineParticleTile(
      'fall.leaves.near',
      {
        size: 128,
        count: 6,
        seed: 42,
        shapes: [
          ['.RR', 'RR.'],
          ['O.', 'OO', '.O'],
          ['YY.', '.YY'],
        ],
      },
      LEAF_COLORS,
    ),
    motion: 'fall',
  },
};
