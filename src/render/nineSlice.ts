import type { NineSliceSprite } from '@/graphics/Sprite.ts';
import { getSpriteImage } from '@/render/spriteAtlas.ts';

/**
 * Draws a nine-slice sprite over a rectangle: corners once, edges and centre repeated tile by
 * tile, never stretched.
 *
 * @param width - In art pixels; a multiple of `sprite.slice`, at least three slices.
 * @param height - In art pixels; a multiple of `sprite.slice`, at least three slices.
 */
export const drawNineSlice = (
  context: CanvasRenderingContext2D,
  sprite: NineSliceSprite,
  x: number,
  y: number,
  width: number,
  height: number,
): void => {
  const image = getSpriteImage(sprite);
  const slice = sprite.slice;
  const columns = width / slice;
  const rows = height / slice;
  const partIndex = (tileIndex: number, tileCount: number): number => {
    if (tileIndex === 0) {
      return 0;
    }
    return tileIndex === tileCount - 1 ? 2 : 1;
  };

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      context.drawImage(
        image,
        partIndex(column, columns) * slice,
        partIndex(row, rows) * slice,
        slice,
        slice,
        x + column * slice,
        y + row * slice,
        slice,
        slice,
      );
    }
  }
};
