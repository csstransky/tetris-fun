import type { Background } from '@/graphics/backgrounds/Background.ts';
import {
  SNOWY_GROUND,
  cloudLayer,
  farForestLayers,
  groundLayer,
  mountainLayer,
  nearPine,
  nearPineLayers,
  standOnGround,
} from '@/graphics/backgrounds/forest.ts';
import { outlined } from '@/graphics/backgrounds/outline.ts';
import { defineLeafyTree, defineParticleTile } from '@/graphics/generators.ts';
import { defineSprite } from '@/graphics/Sprite.ts';

const SKY = '#94c4f0';
const INK = '#102038';
const SNOW = { W: '#fcfcfc', w: '#b0d0f0' };

const PINE_COLORS = {
  K: '#001c28',
  D: '#0c4850',
  G: '#287078',
  L: '#8c6c50',
  T: '#584030',
  S: '#2c2020',
  ...SNOW,
};

const PINES = [1, 2].map((seed) => nearPine('winter', seed, PINE_COLORS, true));

const SNOWMAN = defineSprite(
  'winter.snowman',
  outlined(
    [
      '.....HHHHHH......',
      '.....HHHHHH......',
      '.....RRRRRR......',
      '.....HHHHHH......',
      '...HHHHHHHHHH....',
      '....WWWWWWWw.....',
      '...WWWWWWWWWw....',
      '...WWHWWWHWWw....',
      '...WWWWOOOWWw....',
      '...WWWWWWWWWw....',
      '....WWHHHWWw.....',
      '...RRRRRRRRRR....',
      '..WWWRRWWWWWww...',
      '.WWWWRRWHWWWWww..',
      '.WWWWRRWWWWWWww..',
      'WWWWWWWWHWWWWwww.',
      'WWWWWWWWWWWWWwww.',
      'WWWWWWWWHWWWWwww.',
      'WWWWWWWWWWWWWwww.',
      '.WWWWWWWWWWWwww..',
      '..WWWWWWWWWwww...',
    ],
    'K',
  ),
  { K: INK, H: '#283048', R: '#e03038', O: '#f88820', ...SNOW },
);

const ICY_BUSH = defineLeafyTree(
  'winter.icyBush',
  { width: 30, height: 18, trunkHeight: 0, seed: 12 },
  { H: '#fcfcfc', G: '#c0e4fc', D: '#70a8d8', K: '#305880' },
);

/** Deep winter: snow on the peaks, the branches and the ground. */
export const WINTER: Background = {
  id: 'winter',
  name: 'Winter',
  sky: SKY,
  layers: [
    cloudLayer('winter', { W: '#f0f8fc', S: '#c4e0f8' }),
    mountainLayer('winter', 45, {
      L: '#a8c0e8',
      S: '#7c98cc',
      D: '#5c78b4',
      W: '#fcfcfc',
      w: '#c0d4f4',
    }),
    ...farForestLayers(
      'winter',
      {
        K: '#2c5878',
        D: '#3c6c8c',
        G: '#5484a4',
        L: '#5484a4',
        T: '#3c6c8c',
        S: '#1c4058',
        W: '#c8e4f8',
        w: '#90b8d8',
      },
      true,
    ),
    ...nearPineLayers(PINES),
    groundLayer('winter', SNOWY_GROUND, {
      H: '#fcfcfc',
      G: '#b0d0f0',
      K: '#6088b0',
      d: '#40507c',
      D: '#7088b0',
      E: '#98b0d0',
    }),
    standOnGround(ICY_BUSH, 10, 4),
    standOnGround(SNOWMAN, 40, 6),
    standOnGround(ICY_BUSH, 96, 5),
    standOnGround(ICY_BUSH, 150, 4),
    standOnGround(ICY_BUSH, 212, 5),
  ],
  particles: {
    far: defineParticleTile(
      'winter.snow.far',
      { size: 128, count: 26, seed: 51, shapes: [['W']] },
      SNOW,
    ),
    near: defineParticleTile(
      'winter.snow.near',
      { size: 128, count: 14, seed: 52, shapes: [['WW', 'WW'], ['.W.', 'WWW', '.W.'], ['W']] },
      SNOW,
    ),
    motion: 'fall',
  },
};
