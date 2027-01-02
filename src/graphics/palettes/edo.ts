import { definePalette } from '@/graphics/palettes/BlockPalette.ts';

/**
 * Woodblock-print inks of Edo-period Japan on a red lacquer frame: indigo, vermilion, matcha,
 * sakura and paper, with matte highlights.
 */
export const EDO_PALETTE = definePalette({
  id: 'edo',
  name: 'Edo',
  ramps: {
    I: {
      outline: '#0c1720',
      shadow: '#627c8d',
      base: '#88a8b8',
      light: '#b5d1dc',
      shine: '#fff8e8',
    },
    O: {
      outline: '#191604',
      shadow: '#bab187',
      base: '#ecdcb0',
      light: '#fffbe6',
      shine: '#fff8e8',
    },
    T: {
      outline: '#181226',
      shadow: '#413058',
      base: '#6c5480',
      light: '#947b9e',
      shine: '#fff8e8',
    },
    S: {
      outline: '#0c1b00',
      shadow: '#4d6420',
      base: '#7c8c40',
      light: '#abb173',
      shine: '#fff8e8',
    },
    Z: {
      outline: '#340005',
      shadow: '#a3001c',
      base: '#d8402c',
      light: '#f57e5a',
      shine: '#fff8e8',
    },
    J: {
      outline: '#0d142c',
      shadow: '#142858',
      base: '#2c4c88',
      light: '#587cb0',
      shine: '#fff8e8',
    },
    L: {
      outline: '#280a17',
      shadow: '#bd778d',
      base: '#f0a0b0',
      light: '#ffdadc',
      shine: '#fff8e8',
    },
  },
  ghostColors: { T: '#80688f', J: '#587cb0' },
  boardColors: {
    well: '#100c14',
    wellMarkFaint: '#1e1824',
    wellMark: '#302838',
    frameDark: '#3c0c10',
    frame: '#8c2018',
    frameLight: '#d8583c',
    trim: '#e0b050',
    trimShadow: '#8c6420',
  },
});
