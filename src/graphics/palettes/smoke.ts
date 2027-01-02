import { definePalette } from '@/graphics/palettes/BlockPalette.ts';

/**
 * Ash, bone, soot and charcoal. Nearly colorless, so the pieces differ by lightness and by a
 * faint warm or cold tint.
 */
export const SMOKE_PALETTE = definePalette({
  id: 'smoke',
  name: 'Smoke and bone',
  ramps: {
    I: {
      outline: '#0d0d0d',
      shadow: '#c3c3c3',
      base: '#f4f4f4',
      light: '#ffffff',
      shine: '#ffffff',
    },
    O: {
      outline: '#100d01',
      shadow: '#a49a75',
      base: '#d8c8a0',
      light: '#fdf4d2',
      shine: '#ffffff',
    },
    T: {
      outline: '#0c0d11',
      shadow: '#15151c',
      base: '#34343c',
      light: '#56575e',
      shine: '#ffffff',
    },
    S: {
      outline: '#0d0d0f',
      shadow: '#86868a',
      base: '#b4b4b8',
      light: '#dddee1',
      shine: '#ffffff',
    },
    Z: {
      outline: '#160a05',
      shadow: '#422c1d',
      base: '#6c5440',
      light: '#8d7b68',
      shine: '#ffffff',
    },
    J: {
      outline: '#080d1a',
      shadow: '#4b5b79',
      base: '#7088a8',
      light: '#99b1ca',
      shine: '#ffffff',
    },
    L: {
      outline: '#0d0d0c',
      shadow: '#60605d',
      base: '#8c8c88',
      light: '#b4b4b1',
      shine: '#ffffff',
    },
  },
  ghostColors: { T: '#74757e', Z: '#816d5a' },
  boardColors: {
    well: '#0c0c0e',
    wellMarkFaint: '#1a1a1e',
    wellMark: '#2a2a30',
    frameDark: '#1c1c20',
    frame: '#48484e',
    frameLight: '#98989c',
    trim: '#d8c8a0',
    trimShadow: '#7c7050',
  },
  effectColors: {
    smokeLight: '#f4f4f4',
    smokeMid: '#b4b4b8',
    smokeShade: '#6c6c72',
    smokeOutline: '#2a2a30',
  },
});
