import { definePalette } from '@/graphics/palettes/BlockPalette.ts';

/**
 * Cyan, blue, green and silver of a retro-futuristic space station, in a brushed-metal frame.
 */
export const SPACE_PALETTE = definePalette({
  id: 'space',
  name: 'Space station',
  ramps: {
    I: {
      outline: '#001a22',
      shadow: '#00a4bb',
      base: '#30e0f0',
      light: '#c0faff',
      shine: '#ffffff',
    },
    O: {
      outline: '#13161b',
      shadow: '#8d96a2',
      base: '#c0ccd8',
      light: '#f6fbfe',
      shine: '#ffffff',
    },
    T: {
      outline: '#0c0d3e',
      shadow: '#423db4',
      base: '#7c6cf0',
      light: '#a0aaff',
      shine: '#ffffff',
    },
    S: {
      outline: '#001d11',
      shadow: '#0b9b69',
      base: '#30d880',
      light: '#afffb8',
      shine: '#ffffff',
    },
    Z: {
      outline: '#001a22',
      shadow: '#003d46',
      base: '#087078',
      light: '#639a9a',
      shine: '#ffffff',
    },
    J: {
      outline: '#070f3e',
      shadow: '#182f9b',
      base: '#2468d8',
      light: '#5e9fea',
      shine: '#ffffff',
    },
    L: {
      outline: '#001d13',
      shadow: '#77c0a2',
      base: '#b0f8d0',
      light: '#effff3',
      shine: '#ffffff',
    },
  },
  boardColors: {
    well: '#040a14',
    wellMarkFaint: '#0a1a2c',
    wellMark: '#143048',
    frameDark: '#2c3c50',
    frame: '#6c8498',
    frameLight: '#c8dce8',
    trim: '#30d880',
    trimShadow: '#107848',
  },
});
