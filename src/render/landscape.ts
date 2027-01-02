import { LANDSCAPE_HEIGHT, LANDSCAPE_WIDTH } from '@/graphics/backgrounds/Background.ts';
import type { Background } from '@/graphics/backgrounds/Background.ts';
import { createPixelCanvas, getSpriteImage } from '@/render/spriteAtlas.ts';

/**
 * Paints a background's landscape strip: the flat sky, then each layer back to front. Layers that
 * cross the strip's left or right edge are drawn again on the other side, so the strip tiles
 * seamlessly.
 *
 * @returns A canvas of `LANDSCAPE_WIDTH` × `LANDSCAPE_HEIGHT` art pixels.
 */
const paintLandscape = (background: Background): HTMLCanvasElement => {
  const { canvas, context } = createPixelCanvas(LANDSCAPE_WIDTH, LANDSCAPE_HEIGHT);

  context.fillStyle = background.sky;
  context.fillRect(0, 0, LANDSCAPE_WIDTH, LANDSCAPE_HEIGHT);

  for (const layer of background.layers) {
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

const landscapeDataUrls = new Map<Background, string>();

/** The landscape strip as a PNG data URL, painted on first use and cached. */
export const getLandscapeDataUrl = (background: Background): string => {
  const cached = landscapeDataUrls.get(background);
  if (cached !== undefined) {
    return cached;
  }
  const dataUrl = paintLandscape(background).toDataURL('image/png');
  landscapeDataUrls.set(background, dataUrl);
  return dataUrl;
};
