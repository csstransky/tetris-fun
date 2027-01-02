import { definePalette } from '@/graphics/palettes/BlockPalette.ts';

/**
 * Everything between white-hot and dying ember, in a scorched iron frame.
 */
export const FIRE_PALETTE = definePalette({
  id: 'fire',
  name: 'Fire',
  ramps: {
    I: {
      outline: '#3a1800',
      shadow: '#e8b860',
      base: '#fff0b0',
      light: '#fffcd8',
      shine: '#fffce0',
    },
    O: {
      outline: '#3a1800',
      shadow: '#c88800',
      base: '#ffd020',
      light: '#fff2a0',
      shine: '#fffce0',
    },
    T: {
      outline: '#310019',
      shadow: '#670035',
      base: '#a81850',
      light: '#d8516b',
      shine: '#fffce0',
    },
    S: {
      outline: '#2b0a00',
      shadow: '#874b00',
      base: '#b87820',
      light: '#dea855',
      shine: '#fffce0',
    },
    Z: {
      outline: '#340005',
      shadow: '#9b001c',
      base: '#e02818',
      light: '#fe7852',
      shine: '#fffce0',
    },
    J: {
      outline: '#2c060e',
      shadow: '#54100c',
      base: '#8c3020',
      light: '#b85c40',
      shine: '#fffce0',
    },
    L: {
      outline: '#310300',
      shadow: '#c85d00',
      base: '#ff8c1a',
      light: '#ffd1a8',
      shine: '#fffce0',
    },
  },
  ghostColors: { T: '#c73d62', J: '#b85c40' },
  boardColors: {
    well: '#140806',
    wellMarkFaint: '#26100c',
    wellMark: '#401c12',
    frameDark: '#38100c',
    frame: '#80281a',
    frameLight: '#d86838',
    trim: '#ffd020',
    trimShadow: '#b06010',
  },
  effectColors: {
    flameCore: '#fffce0',
    flameLight: '#ffd020',
    flameBase: '#ff8c1a',
    flameShadow: '#e02818',
    flameOutline: '#340005',
  },
});
