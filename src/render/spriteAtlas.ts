import { forEachOpaquePixel } from '@/graphics/Sprite.ts';
import type { Sprite } from '@/graphics/Sprite.ts';

/** A canvas together with its 2D context. */
export interface PixelCanvas {
  readonly canvas: HTMLCanvasElement;
  readonly context: CanvasRenderingContext2D;
}

/**
 * Creates an off-screen canvas with image smoothing off, so anything drawn into it keeps hard
 * pixel edges.
 *
 * @throws Error when the browser cannot provide a 2D context.
 */
export const createPixelCanvas = (width: number, height: number): PixelCanvas => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (context === null) {
    throw new Error('Canvas 2D is not supported in this browser');
  }
  context.imageSmoothingEnabled = false;
  return { canvas, context };
};

const bakedSprites = new Map<Sprite, HTMLCanvasElement>();
const dataUrls = new Map<Sprite, string>();

/**
 * The sprite drawn at one device pixel per art pixel, ready for `drawImage`. Each sprite is baked
 * once and cached for the page's lifetime.
 */
export const getSpriteImage = (sprite: Sprite): HTMLCanvasElement => {
  const cached = bakedSprites.get(sprite);
  if (cached !== undefined) {
    return cached;
  }
  const { canvas, context } = createPixelCanvas(sprite.width, sprite.height);
  forEachOpaquePixel(sprite, (column, row, color) => {
    context.fillStyle = color;
    context.fillRect(column, row, 1, 1);
  });
  bakedSprites.set(sprite, canvas);
  return canvas;
};

/**
 * The sprite as a PNG data URL, for CSS backgrounds and border images. Pair it with
 * `image-rendering: pixelated` so the browser scales it without blurring.
 */
export const getSpriteDataUrl = (sprite: Sprite): string => {
  const cached = dataUrls.get(sprite);
  if (cached !== undefined) {
    return cached;
  }
  const dataUrl = getSpriteImage(sprite).toDataURL('image/png');
  dataUrls.set(sprite, dataUrl);
  return dataUrl;
};
