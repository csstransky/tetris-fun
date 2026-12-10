import { UI_COLORS } from '@/graphics/palette.ts';
import { defineBevelledNineSlice, defineSprite } from '@/graphics/Sprite.ts';

/** The page background: a seamless 32×32 tile of dusky stone bricks. */
export const BACKGROUND_TILE = defineSprite(
  'background.bricks',
  [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MLLLLLLLLLLLLLLSMLLLLLLLLLLLLLLS',
    'MLBBBBBBBBBBBBBSMLBBBBBBBBBBBBBS',
    'MLBBBBDBBBBBBBBSMLBBBBBBBBBBBBBS',
    'MLBBBBBDBBBBBBBSMLBBBBBBBBBBBBBS',
    'MLBBBBBBBBBSBBBSMLBBBBBBBBBBBBBS',
    'MLBBBBBBBBBBBBBSMLBBBBBBBBBBBBBS',
    'MSSSSSSSSSSSSSSSMSSSSSSSSSSSSSSS',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'LLLLLLLSMLLLLLLLLLLLLLLSMLLLLLLL',
    'BBBBBBBSMLBBBBBBBBBBBBBSMLBBBBBB',
    'BBBBBBBSMLBBBBBBBBBBBBBSMLBBBDBB',
    'BBBBBBBSMLBBBBBBBBBBDBBSMLBBBBBB',
    'BBBBBBBSMLBBBBBBBBBBBBBSMLBSBBBB',
    'BBBBBBBSMLBBBBBBBBBBBBBSMLBBBBBB',
    'SSSSSSSSMSSSSSSSSSSSSSSSMSSSSSSS',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MLLLLLLLLLLLLLLSMLLLLLLLLLLLLLLS',
    'MLBBBBBBBBBBBBBSMLBBBBBBBBBBBBBS',
    'MLBDBBBBBBBBBBBSMLBBBBBBBBBBBBBS',
    'MLBBDBBBBBBBBBBSMLBBBBBBBBBBBBBS',
    'MLBBBBBBBSBBBBBSMLBBBBBBBBBBBBBS',
    'MLBBBBBBBBBBBBBSMLBBBBBBBBBBBBBS',
    'MSSSSSSSSSSSSSSSMSSSSSSSSSSSSSSS',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'LLLLLLLSMLLLLLLLLLLLLLLSMLLLLLLL',
    'BBBBBBBSMLBBBBBBBBBBBBBSMLBBBBBB',
    'BBBBBBBSMLBBBBBBBBBBBBDSMLBBBBBB',
    'BBBBBBBSMLBBBDBBBBBBBBBSMLBBBBBB',
    'BBBBBBBSMLBBBBBBBBBBBBBSMSBBBBBB',
    'BBBBBBBSMLBBBBBBBBBBBBBSMLBBBBBB',
    'SSSSSSSSMSSSSSSSSSSSSSSSMSSSSSSS',
  ],
  {
    M: UI_COLORS.mortar,
    S: UI_COLORS.brickShadow,
    B: UI_COLORS.brick,
    L: UI_COLORS.brickLight,
    D: UI_COLORS.brickSpeck,
  },
);

/**
 * One empty board cell. Small marks sit where four cells meet, a softer guide than grid lines,
 * which would be thinner than an art pixel.
 */
export const WELL_TILE = defineSprite(
  'well.cell',
  [
    'Mm............mm',
    'm...............',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    'm...............',
    'm...............',
  ].map((row) => row.replaceAll('.', 'W')),
  { W: UI_COLORS.well, m: UI_COLORS.wellMarkFaint, M: UI_COLORS.wellMark },
);

/**
 * The metal frame around the board, with a gold trim on the inside edge. Its middle is
 * see-through; the board is drawn there.
 */
export const BOARD_FRAME = defineBevelledNineSlice(
  'frame.board',
  { lit: 'KHMMMDgK', shaded: 'KDDDDMGK', center: '.' },
  {
    K: UI_COLORS.ink,
    H: UI_COLORS.metalLight,
    M: UI_COLORS.metal,
    D: UI_COLORS.metalDark,
    G: UI_COLORS.gold,
    g: UI_COLORS.goldShadow,
  },
);

/** The black, white-edged box behind HUD readouts and the next-piece queue. */
export const PANEL_FRAME = defineBevelledNineSlice(
  'frame.panel',
  { lit: 'KWWKFFFF', shaded: 'KGGKFFFF', center: 'F' },
  {
    K: UI_COLORS.ink,
    W: UI_COLORS.panelLine,
    G: UI_COLORS.panelLineShadow,
    F: UI_COLORS.panel,
  },
);

/** A raised gold button. */
export const BUTTON_FRAME = defineBevelledNineSlice(
  'frame.button',
  { lit: 'KLLBBBBB', shaded: 'KSSBBBBB', center: 'B' },
  {
    K: UI_COLORS.ink,
    L: UI_COLORS.buttonLight,
    B: UI_COLORS.button,
    S: UI_COLORS.buttonShadow,
  },
);
