import type { Tetromino } from '@/engine/index.ts';
import { EFFECT_COLORS, TETROMINO_RAMPS, rampColors } from '@/graphics/palette.ts';
import { defineSprite } from '@/graphics/Sprite.ts';
import type { Sprite } from '@/graphics/Sprite.ts';

/** Smoke greys: `W` lit side, `L` light, `S` shade and `K` outline. */
const SMOKE = {
  W: EFFECT_COLORS.smokeLight,
  L: EFFECT_COLORS.smokeMid,
  S: EFFECT_COLORS.smokeShade,
  K: EFFECT_COLORS.smokeOutline,
};

/** Fire tones: `Y` white-hot core, `L` yellow, `B` orange, `S` red and `K` outline. */
const FIRE = {
  Y: EFFECT_COLORS.flameCore,
  L: EFFECT_COLORS.flameLight,
  B: EFFECT_COLORS.flameBase,
  S: EFFECT_COLORS.flameShadow,
  K: EFFECT_COLORS.flameOutline,
};

/** Light tones: `W` the white core, `L` the pale glow and `K` its blue edge. */
const LIGHT = { W: EFFECT_COLORS.core, L: EFFECT_COLORS.glow, K: EFFECT_COLORS.edge };

/**
 * A block-sized puff of smoke, from a small burst through a full cloud to scattered wisps. A
 * block that vanishes in smoke plays the frames in order.
 */
export const SMOKE_PUFF_FRAMES: readonly Sprite[] = [
  defineSprite(
    'effect.smoke.0',
    [
      '................',
      '................',
      '................',
      '................',
      '................',
      '......KKKK......',
      '.....KWWWLK.....',
      '....KWWWWWLK....',
      '....KWWWWLLK....',
      '....KWWWLLSK....',
      '.....KLLSSK.....',
      '......KKKK......',
      '................',
      '................',
      '................',
      '................',
    ],
    SMOKE,
  ),
  defineSprite(
    'effect.smoke.1',
    [
      '................',
      '.....KKK..KKK...',
      '....KWWWKKWWLK..',
      '...KWWWWWWWWLSK.',
      '..KKWWWWWWWWWLK.',
      '.KWWWWWWWWWWLLK.',
      '.KWWWWWWWWWLLSK.',
      '.KWWWWWWWWLLLSK.',
      '.KLWWWWWWLLLSSK.',
      '..KLLWWWLLLSSK..',
      '.KWLLLLLLLSSSSK.',
      '.KLLSSLLLSSSKK..',
      '..KSSKKSSSSK....',
      '...KK..KKKK.....',
      '................',
      '................',
    ],
    SMOKE,
  ),
  defineSprite(
    'effect.smoke.2',
    [
      '................',
      '....KKK.........',
      '...KWWLK...KKK..',
      '...KWLSK..KWWLK.',
      '....KKK...KWLSK.',
      '...........KKK..',
      '................',
      '......KKKK......',
      '.....KWWWLK.....',
      '.....KWWLSK.....',
      '......KKKK......',
      '..KKK...........',
      '.KWLSK......KK..',
      '.KLSSK.....KWLK.',
      '..KKK.......KK..',
      '................',
    ],
    SMOKE,
  ),
  defineSprite(
    'effect.smoke.3',
    [
      '................',
      '................',
      '....K...........',
      '...KLK......K...',
      '....K......KSK..',
      '............K...',
      '................',
      '.......K........',
      '......KSK.......',
      '.......K........',
      '................',
      '..K.............',
      '.KSK.......K....',
      '..K.......KSK...',
      '...........K....',
      '................',
    ],
    SMOKE,
  ),
];

/** A block-sized flame: tall, flickering to one side, then guttering low. */
export const FLAME_FRAMES: readonly Sprite[] = [
  defineSprite(
    'effect.flame.0',
    [
      '.......K........',
      '......KSK.......',
      '......KBK.......',
      '.....KSBSK......',
      '.....KBLBK..K...',
      '....KSBLBSK.KK..',
      '....KBLYLBKKSK..',
      '...KSBLYLBSKBK..',
      '...KBLYYYLBSBK..',
      '..KSBLYYYLBBSK..',
      '..KBLYYYYYLBK...',
      '..KBLYYYYYLBK...',
      '..KSBLYYYLBSK...',
      '...KSBLLLBSK....',
      '....KSSBSSK.....',
      '.....KKKKK......',
    ],
    FIRE,
  ),
  defineSprite(
    'effect.flame.1',
    [
      '.....K..........',
      '....KSK.........',
      '....KBSK........',
      '...KSBBK........',
      '...KBLBSK.......',
      '..KSBLLBK...K...',
      '..KBLYLBSK.KSK..',
      '.KSBLYYLBSKKBK..',
      '.KBLYYYLBBSSBK..',
      '..KBLYYYYLBBK...',
      '..KBLYYYYLBSK...',
      '..KSBLYYYLBSK...',
      '...KSBLYLBSK....',
      '...KKSBLBSKK....',
      '.....KSSSK......',
      '......KKK.......',
    ],
    FIRE,
  ),
  defineSprite(
    'effect.flame.2',
    [
      '................',
      '................',
      '................',
      '................',
      '.......K........',
      '......KSK.......',
      '......KBK...K...',
      '.....KSBSK.KSK..',
      '.....KBLBK..K...',
      '....KSBLBSK.....',
      '....KBLYLBK.....',
      '....KBLYLBK.....',
      '....KSBLBSK.....',
      '.....KSBSK......',
      '......KKK.......',
      '................',
    ],
    FIRE,
  ),
];

/** A glowing orb, full and then pulsing smaller, for bursts that radiate from a clear. */
export const ORB_FRAMES: readonly Sprite[] = [
  defineSprite(
    'effect.orb.0',
    [
      '..KKKK..',
      '.KLLLLK.',
      'KLWWWWLK',
      'KLWWWWLK',
      'KLWWWWLK',
      'KLWWWWLK',
      '.KLLLLK.',
      '..KKKK..',
    ],
    LIGHT,
  ),
  defineSprite(
    'effect.orb.1',
    [
      '........',
      '...KK...',
      '..KLLK..',
      '.KLWWLK.',
      '.KLWWLK.',
      '..KLLK..',
      '...KK...',
      '........',
    ],
    LIGHT,
  ),
];

/** A twinkle that pops open into a cross and closes to four specks. */
export const SPARKLE_FRAMES: readonly Sprite[] = [
  defineSprite(
    'effect.sparkle.0',
    ['.......', '.......', '...W...', '..WWW..', '...W...', '.......', '.......'],
    LIGHT,
  ),
  defineSprite(
    'effect.sparkle.1',
    ['...W...', '...W...', '...L...', 'WWLWLWW', '...L...', '...W...', '...W...'],
    LIGHT,
  ),
  defineSprite(
    'effect.sparkle.2',
    ['.......', '.L...L.', '.......', '...W...', '.......', '.L...L.', '.......'],
    LIGHT,
  ),
];

/** A cut gem, written with a ramp's letters (`K S B L W`) so it takes each piece's colour. */
const GEM_ROWS = ['..KKK..', '.KWLBK.', 'KWLLBSK', 'KLLBBSK', '.KLBSK.', '..KSK..', '...K...'];

const defineGem = (tetromino: Tetromino): Sprite =>
  defineSprite(`effect.gem.${tetromino}`, GEM_ROWS, rampColors(TETROMINO_RAMPS[tetromino]));

/** One gem per tetromino, in its ramp, for clears that scatter treasure. */
export const GEM_SPRITES: Readonly<Record<Tetromino, Sprite>> = {
  I: defineGem('I'),
  O: defineGem('O'),
  T: defineGem('T'),
  S: defineGem('S'),
  Z: defineGem('Z'),
  J: defineGem('J'),
  L: defineGem('L'),
};
