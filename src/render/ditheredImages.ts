import { forEachOpaquePixel } from '@/graphics/Sprite.ts';
import type { Sprite } from '@/graphics/Sprite.ts';
import { DITHER_LEVELS, isPixelDrawn } from '@/graphics/effects/dither.ts';
import { createPixelCanvas, getSpriteImage } from '@/render/spriteAtlas.ts';

/** Keyed by the sprite itself: sprites of different palettes share names. */
const ditheredSprites = new Map<Sprite, Map<number, HTMLCanvasElement>>();
const ditherPatterns = new WeakMap<CanvasRenderingContext2D, Map<string, CanvasPattern>>();

/**
 * The sprite with only the pixels a dither level keeps, baked once per sprite and level. The
 * dither is anchored to the sprite's own corner, so a fading block keeps its pattern as it moves.
 *
 * @param level - From 0 to `DITHER_LEVELS`; the full level returns the plain sprite image.
 */
export const getDitheredSpriteImage = (sprite: Sprite, level: number): HTMLCanvasElement => {
  if (level >= DITHER_LEVELS) {
    return getSpriteImage(sprite);
  }
  const levels = ditheredSprites.get(sprite) ?? new Map<number, HTMLCanvasElement>();
  ditheredSprites.set(sprite, levels);
  const cached = levels.get(level);
  if (cached !== undefined) {
    return cached;
  }
  const { canvas, context } = createPixelCanvas(sprite.width, sprite.height);
  forEachOpaquePixel(sprite, (column, row, color) => {
    if (isPixelDrawn(column, row, level)) {
      context.fillStyle = color;
      context.fillRect(column, row, 1, 1);
    }
  });
  levels.set(level, canvas);
  return canvas;
};

/**
 * A repeating 4×4 fill of `color` at a dither level, anchored to the canvas origin so dithered
 * areas side by side line up.
 *
 * @throws Error when the browser cannot make a pattern.
 */
export const getDitherPattern = (
  context: CanvasRenderingContext2D,
  color: string,
  level: number,
): CanvasPattern => {
  let patterns = ditherPatterns.get(context);
  if (patterns === undefined) {
    patterns = new Map();
    ditherPatterns.set(context, patterns);
  }
  const key = `${color}@${String(level)}`;
  const cached = patterns.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const tile = createPixelCanvas(4, 4);
  tile.context.fillStyle = color;
  for (let y = 0; y < 4; y += 1) {
    for (let x = 0; x < 4; x += 1) {
      if (isPixelDrawn(x, y, level)) {
        tile.context.fillRect(x, y, 1, 1);
      }
    }
  }
  const pattern = context.createPattern(tile.canvas, 'repeat');
  if (pattern === null) {
    throw new Error('Canvas patterns are not supported in this browser');
  }
  patterns.set(key, pattern);
  return pattern;
};
