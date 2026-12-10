/** A width and height. */
export interface Size {
  readonly width: number;
  readonly height: number;
}

/**
 * How many device pixels each art pixel covers when a picture of `nativeSize` art pixels fills the
 * space available while keeping its shape.
 *
 * @param availableSize - In CSS pixels.
 * @returns The scale, or 0 when there is no space at all.
 * @example
 * computeFitScale({ width: 390, height: 700 }, { width: 176, height: 336 }, 3); // 6.25
 */
export const computeFitScale = (
  availableSize: Size,
  nativeSize: Size,
  devicePixelRatio: number,
): number =>
  Math.max(
    0,
    Math.min(
      (availableSize.width * devicePixelRatio) / nativeSize.width,
      (availableSize.height * devicePixelRatio) / nativeSize.height,
    ),
  );

/**
 * The whole-number scale to enlarge pixel art by, with hard edges, before smoothly shrinking it to
 * `fitScale`: the "sharp bilinear" technique emulators use. Every art pixel stays square and sharp,
 * blending only along its edges, at any size.
 *
 * @returns At least 1, so pictures smaller than their native size are only ever shrunk.
 */
export const computePrescale = (fitScale: number): number => Math.max(1, Math.ceil(fitScale));
