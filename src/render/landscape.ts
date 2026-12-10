import {
  LANDSCAPE_COLORS,
  LANDSCAPE_HEIGHT,
  LANDSCAPE_LAYERS,
  LANDSCAPE_WIDTH,
} from '@/graphics/sprites/landscape.ts';
import { createPixelCanvas, getSpriteImage } from '@/render/spriteAtlas.ts';

/**
 * Paints the landscape strip: the flat sky, then each layer back to front. Layers that cross the
 * strip's left or right edge are drawn again on the other side, so the strip tiles seamlessly.
 *
 * @returns A canvas of `LANDSCAPE_WIDTH` × `LANDSCAPE_HEIGHT` art pixels.
 */
const paintLandscape = (): HTMLCanvasElement => {
  const { canvas, context } = createPixelCanvas(LANDSCAPE_WIDTH, LANDSCAPE_HEIGHT);

  context.fillStyle = LANDSCAPE_COLORS.sky;
  context.fillRect(0, 0, LANDSCAPE_WIDTH, LANDSCAPE_HEIGHT);

  for (const layer of LANDSCAPE_LAYERS) {
    const image = getSpriteImage(layer.sprite);
    const copies = layer.repeat ? Math.ceil(LANDSCAPE_WIDTH / layer.sprite.width) : 1;
    for (let copy = 0; copy < copies; copy += 1) {
      const column = layer.column + copy * layer.sprite.width;
      for (const wrapOffset of [-LANDSCAPE_WIDTH, 0, LANDSCAPE_WIDTH]) {
        context.drawImage(image, column + wrapOffset, layer.row);
      }
    }
  }
  return canvas;
};

let landscapeDataUrl: string | null = null;

/** The landscape strip as a PNG data URL, painted on first use and cached. */
export const getLandscapeDataUrl = (): string => {
  landscapeDataUrl ??= paintLandscape().toDataURL('image/png');
  return landscapeDataUrl;
};
