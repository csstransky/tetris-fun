import { DITHER_LEVELS, ditherLevel } from '@/graphics/effects/dither.ts';
import type { DrawCommand } from '@/graphics/effects/LineClearEffect.ts';
import { getDitherPattern, getDitheredSpriteImage } from '@/render/ditheredImages.ts';

/**
 * Draws effect commands, which are in well coordinates, onto a canvas.
 *
 * @param originX - Where the well's left edge is on the canvas, in art pixels.
 * @param originY - Where the well's top edge is on the canvas, in art pixels.
 */
export const drawCommands = (
  context: CanvasRenderingContext2D,
  commands: readonly DrawCommand[],
  originX: number,
  originY: number,
): void => {
  for (const command of commands) {
    const level = ditherLevel(command.coverage ?? 1);
    if (level === 0) {
      continue;
    }
    const x = Math.round(originX + command.x);
    const y = Math.round(originY + command.y);
    switch (command.kind) {
      case 'sprite': {
        const image = getDitheredSpriteImage(command.sprite, level);
        const source = command.source ?? {
          x: 0,
          y: 0,
          width: command.sprite.width,
          height: command.sprite.height,
        };
        context.drawImage(
          image,
          source.x,
          source.y,
          source.width,
          source.height,
          x,
          y,
          source.width,
          source.height,
        );
        break;
      }
      case 'rectangle':
        context.fillStyle =
          level >= DITHER_LEVELS ? command.color : getDitherPattern(context, command.color, level);
        context.fillRect(x, y, Math.round(command.width), Math.round(command.height));
        break;
    }
  }
};
