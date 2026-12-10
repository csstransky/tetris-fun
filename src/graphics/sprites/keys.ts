import { UI_COLORS } from '@/graphics/palette.ts';
import { defineSprite } from '@/graphics/Sprite.ts';

/** How the {@link KEY_CAP} sprite is cut for CSS `border-image-slice`, in art pixels. */
export const KEY_CAP_SLICES = { top: 3, right: 3, bottom: 5, left: 3 } as const;

/**
 * A raised keyboard key seen from the front: a pale face lit along the top and left, then a dark
 * front wall below it. Cut by {@link KEY_CAP_SLICES} so one sprite stretches to any key width,
 * from a letter key to the space bar.
 */
export const KEY_CAP = defineSprite(
  'key.cap',
  [
    '.KKKKKKKK.',
    'KRRRRRRRRK',
    'KRFFFFFFSK',
    'KRFFFFFFSK',
    'KRFFFFFFSK',
    'KRFFFFFFSK',
    'KRFFFFFFSK',
    'KRFFFFFFSK',
    'KSSSSSSSSK',
    'KDDDDDDDDK',
    'KDDDDDDDDK',
    '.KKKKKKKK.',
  ],
  {
    K: UI_COLORS.ink,
    R: UI_COLORS.keyRim,
    F: UI_COLORS.keyFace,
    S: UI_COLORS.keyShade,
    D: UI_COLORS.keySide,
  },
);

const LEGEND = { L: UI_COLORS.keyLegend };

export const ARROW_LEFT_ICON = defineSprite(
  'icon.arrowLeft',
  ['........', '...L....', '..LL....', '.LLLLLL.', '.LLLLLL.', '..LL....', '...L....', '........'],
  LEGEND,
);

export const ARROW_RIGHT_ICON = defineSprite(
  'icon.arrowRight',
  ['........', '....L...', '....LL..', '.LLLLLL.', '.LLLLLL.', '....LL..', '....L...', '........'],
  LEGEND,
);

export const ARROW_UP_ICON = defineSprite(
  'icon.arrowUp',
  ['........', '...LL...', '..LLLL..', '.LLLLLL.', '...LL...', '...LL...', '...LL...', '........'],
  LEGEND,
);

export const ARROW_DOWN_ICON = defineSprite(
  'icon.arrowDown',
  ['........', '...LL...', '...LL...', '...LL...', '.LLLLLL.', '..LLLL..', '...LL...', '........'],
  LEGEND,
);
