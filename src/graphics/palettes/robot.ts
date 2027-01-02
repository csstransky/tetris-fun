import { definePalette } from '@/graphics/palettes/BlockPalette.ts';

/**
 * Flat, bright tones from the NES hardware palette with pure black outlines, in blue armor
 * plating.
 */
export const ROBOT_PALETTE = definePalette({
  id: 'robot',
  name: '8-bit robot',
  ramps: {
    I: {
      outline: '#000000',
      shadow: '#0ca09d',
      base: '#00e8d8',
      light: '#a8fcf4',
      shine: '#ffffff',
    },
    O: {
      outline: '#000000',
      shadow: '#c8a048',
      base: '#fcfc9c',
      light: '#ffffd8',
      shine: '#ffffff',
    },
    T: {
      outline: '#000000',
      shadow: '#bbbbbb',
      base: '#fcfcfc',
      light: '#ffffff',
      shine: '#ffffff',
    },
    S: {
      outline: '#000000',
      shadow: '#016228',
      base: '#00a800',
      light: '#8ed667',
      shine: '#ffffff',
    },
    Z: {
      outline: '#000000',
      shadow: '#9e000e',
      base: '#f83800',
      light: '#ffa787',
      shine: '#ffffff',
    },
    J: {
      outline: '#000000',
      shadow: '#1600a6',
      base: '#0058f8',
      light: '#55a0ff',
      shine: '#ffffff',
    },
    L: {
      outline: '#000000',
      shadow: '#465261',
      base: '#7c8c9c',
      light: '#b2c1cc',
      shine: '#ffffff',
    },
  },
  boardColors: {
    well: '#000014',
    wellMarkFaint: '#001034',
    wellMark: '#002058',
    frameDark: '#0030a0',
    frame: '#0070ec',
    frameLight: '#3cbcfc',
    trim: '#00e8d8',
    trimShadow: '#008088',
  },
});
