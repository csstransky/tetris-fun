import { TRANSPARENT_PIXEL } from '@/graphics/Sprite.ts';

/**
 * Draws a one-pixel outline around a pixel map, so a small prop stands out from the busy forest
 * behind it. The result is two pixels wider and two taller.
 *
 * @param character - The pixel character of the outline.
 */
export const outlined = (rows: readonly string[], character: string): readonly string[] => {
  const width = (rows[0]?.length ?? 0) + 2;
  const pixelAt = (column: number, row: number): string =>
    Array.from(rows[row - 1] ?? '')[column - 1] ?? TRANSPARENT_PIXEL;
  const isFilled = (column: number, row: number): boolean =>
    pixelAt(column, row) !== TRANSPARENT_PIXEL;
  return Array.from({ length: rows.length + 2 }, (_row, row) =>
    Array.from({ length: width }, (_column, column) => {
      if (isFilled(column, row)) {
        return pixelAt(column, row);
      }
      const touchesShape =
        isFilled(column - 1, row) ||
        isFilled(column + 1, row) ||
        isFilled(column, row - 1) ||
        isFilled(column, row + 1);
      return touchesShape ? character : TRANSPARENT_PIXEL;
    }).join(''),
  );
};
