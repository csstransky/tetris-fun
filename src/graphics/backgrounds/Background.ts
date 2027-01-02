import type { Sprite } from '@/graphics/Sprite.ts';

/** A sprite placed in a background's landscape strip. */
export interface LandscapeLayer {
  readonly sprite: Sprite;
  /** Left edge, in art pixels. Sprites crossing the strip's edge wrap around. */
  readonly column: number;
  /** Top edge, in art pixels. */
  readonly row: number;
  /** Repeat the sprite across the whole strip, starting at `column`. */
  readonly repeat: boolean;
}

/** Specks that drift over the landscape: petals, snow and the like. */
export interface ParticleLayers {
  /** Small, slow specks in the distance. Repeats in both directions, like `near`. */
  readonly far: Sprite;
  /** Larger, faster specks close by. The same size as `far`. */
  readonly near: Sprite;
  /** `fall` drifts down, swaying; `hover` wanders up slowly, glowing on and off. */
  readonly motion: 'fall' | 'hover';
}

/** Everything behind the game: a strip of landscape, the sky above it and what drifts past. */
export interface Background {
  /** A short stable name for links, for example `winter`. */
  readonly id: string;
  /** Shown in the gallery, for example `Winter`. */
  readonly name: string;
  /** The one flat color behind the landscape, continuing above it on tall screens. */
  readonly sky: string;
  /** Back to front, in a strip of {@link LANDSCAPE_WIDTH} × {@link LANDSCAPE_HEIGHT} art pixels. */
  readonly layers: readonly LandscapeLayer[];
  readonly particles: ParticleLayers;
}

/** Width of the landscape strip, in art pixels. Every layer tiles within it. */
export const LANDSCAPE_WIDTH = 256;

/** Height of the landscape strip, in art pixels. The sky continues above it. */
export const LANDSCAPE_HEIGHT = 176;

/** Places a sprite once, its top left corner at `column`, `row`. */
export const placeOnce = (sprite: Sprite, column: number, row: number): LandscapeLayer => ({
  sprite,
  column,
  row,
  repeat: false,
});

/** Tiles a sprite across the whole strip. */
export const tileAcross = (sprite: Sprite, row: number): LandscapeLayer => ({
  sprite,
  column: 0,
  row,
  repeat: true,
});

/**
 * Places a sprite once in each half of the strip, for scenery that repeats more often than the
 * strip is wide.
 */
export const placeInEachHalf = (
  sprite: Sprite,
  column: number,
  row: number,
): readonly LandscapeLayer[] => [
  placeOnce(sprite, column, row),
  placeOnce(sprite, column + LANDSCAPE_WIDTH / 2, row),
];

/** @returns Each sprite of a background once, particles included, for the gallery. */
export const spritesOf = (background: Background): readonly Sprite[] => [
  ...new Set([
    ...background.layers.map((layer) => layer.sprite),
    background.particles.far,
    background.particles.near,
  ]),
];
