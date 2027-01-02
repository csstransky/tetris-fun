import { definePalette } from '@/graphics/palettes/BlockPalette.ts';

/**
 * Soft, powdery sorbet colors with tinted outlines instead of near-black ones. The only palette
 * that is pale throughout.
 */
export const PASTEL_PALETTE = definePalette({
  id: 'pastel',
  name: 'Pastel sorbet',
  ramps: {
    I: {
      outline: '#38515c',
      shadow: '#79adc1',
      base: '#a0dcec',
      light: '#d1f6fc',
      shine: '#ffffff',
    },
    O: {
      outline: '#4e502d',
      shadow: '#c2c17a',
      base: '#f8eca0',
      light: '#fefed1',
      shine: '#ffffff',
    },
    T: {
      outline: '#534663',
      shadow: '#a98bc1',
      base: '#dcb4ec',
      light: '#f4d7f7',
      shine: '#ffffff',
    },
    S: {
      outline: '#355546',
      shadow: '#80bb98',
      base: '#b0e8bc',
      light: '#e2ffe1',
      shine: '#ffffff',
    },
    Z: {
      outline: '#66404e',
      shadow: '#c1778d',
      base: '#f4a0b0',
      light: '#fec9cc',
      shine: '#ffffff',
    },
    J: {
      outline: '#404c6d',
      shadow: '#697fbf',
      base: '#98a8f0',
      light: '#b7c9f4',
      shine: '#ffffff',
    },
    L: {
      outline: '#604737',
      shadow: '#cb9a77',
      base: '#f8c89c',
      light: '#feedda',
      shine: '#ffffff',
    },
  },
  boardColors: {
    well: '#16122a',
    wellMarkFaint: '#221c3c',
    wellMark: '#342c54',
    frameDark: '#6c5c90',
    frame: '#a898cc',
    frameLight: '#dcd0f4',
    trim: '#f4a0b0',
    trimShadow: '#b06078',
  },
});
