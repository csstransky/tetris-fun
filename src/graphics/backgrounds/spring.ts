import type { Background } from '@/graphics/backgrounds/Background.ts';
import {
  GRASSY_GROUND,
  cloudLayer,
  farForestLayers,
  groundLayer,
  mountainLayer,
  nearPine,
  nearPineLayers,
  standOnGround,
} from '@/graphics/backgrounds/forest.ts';
import { defineParticleTile } from '@/graphics/generators.ts';
import { defineSprite } from '@/graphics/Sprite.ts';

const SKY = '#3cbcfc';

const PINE_COLORS = {
  K: '#000000',
  D: '#005810',
  G: '#108c20',
  L: '#8c5c10',
  T: '#5c3800',
  S: '#301c00',
};

const PINES = [1, 2].map((seed) => nearPine('spring', seed, PINE_COLORS));

const TULIP_ROWS = [
  'P.P.P',
  'PPPPp',
  'PPPPp',
  '.PPp.',
  '..G..',
  'G.G..',
  'GGG.G',
  '.GGGG',
  '..G..',
  '..G..',
];
const TULIP_STEM = '#00a800';
const PINK_TULIP = defineSprite('spring.tulip.pink', TULIP_ROWS, {
  P: '#f878c8',
  p: '#d82878',
  G: TULIP_STEM,
});
const RED_TULIP = defineSprite('spring.tulip.red', TULIP_ROWS, {
  P: '#f85840',
  p: '#a81018',
  G: TULIP_STEM,
});
const DAISY = defineSprite(
  'spring.daisy',
  ['.W.W.', 'WWYWW', '.YYY.', 'WWYWW', '.W.W.', '..G..', '.GG..', '..G..'],
  { W: '#fcfcfc', Y: '#f8b800', G: TULIP_STEM },
);

const PETAL_COLORS = { P: '#fcc0e0', p: '#f878b8' };

/** A bright spring day among the pines. */
export const SPRING: Background = {
  id: 'spring',
  name: 'Spring',
  sky: SKY,
  layers: [
    cloudLayer('spring', { W: '#fcfcfc', S: '#a4e4fc' }),
    mountainLayer('spring', 54, {
      L: '#a8c8f8',
      S: '#7898e0',
      D: '#5870c8',
      W: '#fcfcfc',
      w: '#c8dcfc',
    }),
    ...farForestLayers('spring', {
      K: '#004058',
      D: '#005870',
      G: '#007890',
      L: '#007890',
      T: '#005870',
      S: '#002c40',
    }),
    ...nearPineLayers(PINES),
    groundLayer('spring', GRASSY_GROUND, {
      H: '#b8f818',
      G: '#00a800',
      K: '#000000',
      d: '#503000',
      D: '#ac7c00',
      E: '#c89c30',
    }),
    standOnGround(PINK_TULIP, 14),
    standOnGround(RED_TULIP, 21, 7),
    standOnGround(PINK_TULIP, 27),
    standOnGround(DAISY, 44, 6),
    standOnGround(DAISY, 52, 4),
    standOnGround(RED_TULIP, 98),
    standOnGround(DAISY, 106, 7),
    standOnGround(DAISY, 146, 4),
    standOnGround(PINK_TULIP, 153, 6),
    standOnGround(DAISY, 190, 5),
    standOnGround(RED_TULIP, 222, 4),
    standOnGround(PINK_TULIP, 229, 7),
    standOnGround(RED_TULIP, 236, 5),
  ],
  particles: {
    far: defineParticleTile(
      'spring.petals.far',
      { size: 128, count: 14, seed: 21, shapes: [['P'], ['Pp']] },
      PETAL_COLORS,
    ),
    near: defineParticleTile(
      'spring.petals.near',
      { size: 128, count: 9, seed: 22, shapes: [['PP', '.p'], ['.P', 'Pp'], ['PPp']] },
      PETAL_COLORS,
    ),
    motion: 'fall',
  },
};
