/** A width and height. */
export interface Size {
  readonly width: number;
  readonly height: number;
}

/**
 * How many device pixels to draw each art pixel with, so a picture of `nativeSize` art pixels
 * fits the space available. Whole numbers keep every art pixel the same size; the result is
 * fractional only when the space is too small for one device pixel per art pixel.
 *
 * @param availableSize - In CSS pixels.
 * @returns The scale, or 0 when there is no space at all.
 * @example
 * computePixelScale({ width: 390, height: 700 }, { width: 176, height: 336 }, 3); // 6
 */
export const computePixelScale = (
  availableSize: Size,
  nativeSize: Size,
  devicePixelRatio: number,
): number => {
  const fit = Math.min(
    (availableSize.width * devicePixelRatio) / nativeSize.width,
    (availableSize.height * devicePixelRatio) / nativeSize.height,
  );
  if (fit <= 0) {
    return 0;
  }
  return fit >= 1 ? Math.floor(fit) : fit;
};
