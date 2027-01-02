import { definePalette } from '@/graphics/palettes/BlockPalette.ts';

/**
 * Deep cathedral glass held in lead: near-black outlines, near-white light edges and a lead-gray
 * frame, so it stands apart from the classic jewel tones.
 */
export const STAINED_GLASS_PALETTE = definePalette({
  id: 'stained-glass',
  name: 'Stained glass',
  ramps: {
    I: {
      outline: '#08080c',
      shadow: '#4497bb',
      base: '#70d0f0',
      light: '#bde6f1',
      shine: '#ffffff',
    },
    O: {
      outline: '#08080c',
      shadow: '#b36902',
      base: '#f09c10',
      light: '#f9d9a8',
      shine: '#ffffff',
    },
    T: {
      outline: '#08080c',
      shadow: '#4f0093',
      base: '#8c34d0',
      light: '#edd2fe',
      shine: '#ffffff',
    },
    S: {
      outline: '#08080c',
      shadow: '#00422c',
      base: '#147848',
      light: '#c7e8cc',
      shine: '#ffffff',
    },
    Z: {
      outline: '#08080c',
      shadow: '#780023',
      base: '#c81030',
      light: '#fdd2cc',
      shine: '#ffffff',
    },
    J: {
      outline: '#08080c',
      shadow: '#0f0083',
      base: '#1840c8',
      light: '#cbe0ff',
      shine: '#ffffff',
    },
    L: {
      outline: '#08080c',
      shadow: '#ad2e76',
      base: '#f0609c',
      light: '#fdd0da',
      shine: '#ffffff',
    },
  },
  ghostColors: { J: '#4568d6' },
  boardColors: {
    well: '#0b0a10',
    wellMarkFaint: '#17151f',
    wellMark: '#26222f',
    frameDark: '#22262c',
    frame: '#4c545c',
    frameLight: '#98a4ac',
    trim: '#5c8cf0',
    trimShadow: '#1c3c9c',
  },
});
