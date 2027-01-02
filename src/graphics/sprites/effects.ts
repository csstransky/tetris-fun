import type { Tetromino } from '@/engine/index.ts';
import { rampColors } from '@/graphics/palette.ts';
import type { ColorRamp } from '@/graphics/palette.ts';
import type { EffectColors } from '@/graphics/palettes/BlockPalette.ts';
import { defineSprite } from '@/graphics/Sprite.ts';
import type { Sprite, SpriteColors } from '@/graphics/Sprite.ts';

/**
 * A block-sized puff of smoke, from a small burst through a full cloud to scattered wisps. A
 * block that vanishes in smoke plays the frames in order.
 */
const SMOKE_PUFF_ROWS: readonly (readonly string[])[] = [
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
];

/** A block-sized flame: tall, flickering to one side, then guttering low. */
const FLAME_ROWS: readonly (readonly string[])[] = [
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
];

/** A glowing orb, full and then pulsing smaller, for bursts that radiate from a clear. */
const ORB_ROWS: readonly (readonly string[])[] = [
  ['..KKKK..', '.KLLLLK.', 'KLWWWWLK', 'KLWWWWLK', 'KLWWWWLK', 'KLWWWWLK', '.KLLLLK.', '..KKKK..'],
  ['........', '...KK...', '..KLLK..', '.KLWWLK.', '.KLWWLK.', '..KLLK..', '...KK...', '........'],
];

/** A twinkle that pops open into a cross and closes to four specks. */
const SPARKLE_ROWS: readonly (readonly string[])[] = [
  ['.......', '.......', '...W...', '..WWW..', '...W...', '.......', '.......'],
  ['...W...', '...W...', '...L...', 'WWLWLWW', '...L...', '...W...', '...W...'],
  ['.......', '.L...L.', '.......', '...W...', '.......', '.L...L.', '.......'],
];

/** A cut gem, written with a ramp's letters (`K S B L W`) so it takes each piece's color. */
const GEM_ROWS = ['..KKK..', '.KWLBK.', 'KWLLBSK', 'KLLBBSK', '.KLBSK.', '..KSK..', '...K...'];

/** Every frame of an animation, named `name.0`, `name.1` and so on. */
const defineFrames = (
  name: string,
  frames: readonly (readonly string[])[],
  colors: SpriteColors,
): readonly Sprite[] =>
  frames.map((rows, frame) => defineSprite(`${name}.${String(frame)}`, rows, colors));

/** Smoke in a palette's grays: `W` lit side, `L` light, `S` shade and `K` outline. */
export const createSmokePuffFrames = (colors: EffectColors): readonly Sprite[] =>
  defineFrames('effect.smoke', SMOKE_PUFF_ROWS, {
    W: colors.smokeLight,
    L: colors.smokeMid,
    S: colors.smokeShade,
    K: colors.smokeOutline,
  });

/** Flames in a palette's fire tones: `Y` hottest, then `L`, `B` and `S`, and `K` outline. */
export const createFlameFrames = (colors: EffectColors): readonly Sprite[] =>
  defineFrames('effect.flame', FLAME_ROWS, {
    Y: colors.flameCore,
    L: colors.flameLight,
    B: colors.flameBase,
    S: colors.flameShadow,
    K: colors.flameOutline,
  });

/** `W` the white core, `L` the pale glow and `K` its edge. */
const lightColors = (colors: EffectColors): SpriteColors => ({
  W: colors.core,
  L: colors.glow,
  K: colors.edge,
});

/** Orbs in a palette's light tones. */
export const createOrbFrames = (colors: EffectColors): readonly Sprite[] =>
  defineFrames('effect.orb', ORB_ROWS, lightColors(colors));

/** Sparkles in a palette's light tones. */
export const createSparkleFrames = (colors: EffectColors): readonly Sprite[] =>
  defineFrames('effect.sparkle', SPARKLE_ROWS, lightColors(colors));

/** A cut gem in a piece's ramp, for clears that scatter treasure. */
export const createGemSprite = (tetromino: Tetromino, ramp: ColorRamp): Sprite =>
  defineSprite(`effect.gem.${tetromino}`, GEM_ROWS, rampColors(ramp));
