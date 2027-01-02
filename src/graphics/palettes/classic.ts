import { definePalette } from '@/graphics/palettes/BlockPalette.ts';

/** One jewel-toned ramp per tetromino, in a blue steel frame with a gold trim. */
export const CLASSIC_PALETTE = definePalette({
  id: 'classic',
  name: 'Classic',
  ramps: {
    I: {
      outline: '#082a44',
      shadow: '#1476a8',
      base: '#2cbce4',
      light: '#8ae8ff',
      shine: '#ffffff',
    },
    O: {
      outline: '#432400',
      shadow: '#b06400',
      base: '#f0a810',
      light: '#ffe066',
      shine: '#fffbe0',
    },
    T: {
      outline: '#2a0846',
      shadow: '#6824a8',
      base: '#a050e8',
      light: '#d8a4ff',
      shine: '#ffffff',
    },
    S: {
      outline: '#06341a',
      shadow: '#12883a',
      base: '#34c85a',
      light: '#acf274',
      shine: '#f2ffe2',
    },
    Z: {
      outline: '#46061a',
      shadow: '#a8182e',
      base: '#e83848',
      light: '#ff9c8c',
      shine: '#ffffff',
    },
    J: {
      outline: '#0a124c',
      shadow: '#1c38b0',
      base: '#3a70f0',
      light: '#94c2ff',
      shine: '#ffffff',
    },
    L: {
      outline: '#441804',
      shadow: '#a84a12',
      base: '#e07c2a',
      light: '#ffc282',
      shine: '#fff2dc',
    },
  },
  boardColors: {
    well: '#0a0c1e',
    wellMarkFaint: '#141834',
    wellMark: '#22284e',
    frameDark: '#262c5e',
    frame: '#4a5498',
    frameLight: '#9aa6e0',
    trim: '#ffc840',
    trimShadow: '#a06a12',
  },
});
