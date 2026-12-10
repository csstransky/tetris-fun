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
