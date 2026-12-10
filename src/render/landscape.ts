import {
  LANDSCAPE_HEIGHT,
  LANDSCAPE_LAYERS,
  LANDSCAPE_WIDTH,
  SKY_BANDS,
} from '@/graphics/sprites/landscape.ts';
import { createPixelCanvas, getSpriteImage } from '@/render/spriteAtlas.ts';

/**
 * Paints the landscape strip: sky bands, then each layer back to front. Layers that cross the
 * strip's left or right edge are drawn again on the other side, so the strip tiles seamlessly.
 *
 * @returns A canvas of `LANDSCAPE_WIDTH` × `LANDSCAPE_HEIGHT` art pixels.
 */
const paintLandscape = (): HTMLCanvasElement => {
  const { canvas, context } = createPixelCanvas(LANDSCAPE_WIDTH, LANDSCAPE_HEIGHT);

  SKY_BANDS.forEach((band, index) => {
    const nextRow = SKY_BANDS[index + 1]?.row ?? LANDSCAPE_HEIGHT;
    context.fillStyle = band.color;
    context.fillRect(0, band.row, LANDSCAPE_WIDTH, nextRow - band.row);
  });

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
