import { definePalette } from '@/graphics/palettes/BlockPalette.ts';

/**
 * Relics dug out of the sand: gold, lapis, turquoise, malachite, garnet and copper in a sandstone
 * frame.
 */
export const TREASURE_PALETTE = definePalette({
  id: 'treasure',
  name: 'Buried treasure',
  ramps: {
    I: {
      outline: '#001b1c',
      shadow: '#018c88',
      base: '#18c0b0',
      light: '#82eed6',
      shine: '#fff8dc',
    },
    O: {
      outline: '#251100',
      shadow: '#c78e07',
      base: '#f8c020',
      light: '#fff0a8',
      shine: '#fff8dc',
    },
    T: {
      outline: '#270724',
      shadow: '#58144c',
      base: '#8c3c70',
      light: '#b96d92',
      shine: '#fff8dc',
    },
    S: {
      outline: '#001d13',
      shadow: '#0f6046',
      base: '#488c68',
      light: '#85b792',
      shine: '#fff8dc',
    },
    Z: {
      outline: '#320100',
      shadow: '#852101',
      base: '#b85020',
      light: '#df8856',
      shine: '#fff8dc',
    },
    J: {
      outline: '#070f3d',
      shadow: '#131f7c',
      base: '#2050b0',
      light: '#4484d3',
      shine: '#fff8dc',
    },
    L: {
      outline: '#270f00',
      shadow: '#9a6932',
      base: '#c89858',
      light: '#efcc91',
      shine: '#fff8dc',
    },
  },
  ghostColors: { T: '#a55783', J: '#366fc5' },
  boardColors: {
    well: '#120c08',
    wellMarkFaint: '#221810',
    wellMark: '#382a1c',
    frameDark: '#5c3c1c',
    frame: '#a07840',
    frameLight: '#dcbc7c',
    trim: '#18c0b0',
    trimShadow: '#0c6c68',
  },
});
