import { UI_COLORS } from '@/graphics/palette.ts';
import { defineSprite } from '@/graphics/Sprite.ts';

const INK = { K: UI_COLORS.ink };

/** Two bars, shown on the button that pauses the game. */
export const PAUSE_ICON = defineSprite(
  'icon.pause',
  ['........', '.KK..KK.', '.KK..KK.', '.KK..KK.', '.KK..KK.', '.KK..KK.', '.KK..KK.', '........'],
  INK,
);

/** A right-pointing triangle, shown on the button that resumes the game. */
export const PLAY_ICON = defineSprite(
  'icon.play',
  ['.K......', '.KKK....', '.KKKKK..', '.KKKKKKK', '.KKKKK..', '.KKK....', '.K......', '........'],
  INK,
);

/** A wrench, shown on the button that opens the settings window. */
export const WRENCH_ICON = defineSprite(
  'icon.wrench',
  ['.....KK.', '....KK..', '....KK.K', '....KKKK', '...KKKK.', '..KKK...', '.KKK....', 'KKK.....'],
  INK,
);

/**
 * Switch colours: `K` outline, `D` the unlit track, `G` / `H` the lit track and its shadow, and
 * `W` / `M` the knob and its shadow.
 */
const SWITCH = {
  K: UI_COLORS.ink,
  D: UI_COLORS.metalDark,
  G: UI_COLORS.gold,
  H: UI_COLORS.goldShadow,
  W: UI_COLORS.panelLine,
  M: UI_COLORS.metalLight,
};

/** A switch with its knob to the left over an unlit track: a setting that is off. */
export const TOGGLE_OFF = defineSprite(
  'icon.toggle-off',
  [
    '.KKKKKKKKKKKKKK.',
    'KWWWWWKDDDDDDDDK',
    'KWWWWMKDDDDDDDDK',
    'KWWWWMKDDDDDDDDK',
    'KWWWWMKDDDDDDDDK',
    'KWWWWMKDDDDDDDDK',
    'KMMMMMKDDDDDDDDK',
    '.KKKKKKKKKKKKKK.',
  ],
  SWITCH,
);

/** A switch with its knob to the right over a lit gold track: a setting that is on. */
export const TOGGLE_ON = defineSprite(
  'icon.toggle-on',
  [
    '.KKKKKKKKKKKKKK.',
    'KGGGGGGGGKWWWWWK',
    'KGGGGGGGGKWWWWMK',
    'KGGGGGGGGKWWWWMK',
    'KGGGGGGGGKWWWWMK',
    'KGGGGGGGGKWWWWMK',
    'KHHHHHHHHKMMMMMK',
    '.KKKKKKKKKKKKKK.',
  ],
  SWITCH,
);
