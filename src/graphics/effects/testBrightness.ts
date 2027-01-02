import { forEachOpaquePixel } from '@/graphics/Sprite.ts';
import { UI_COLORS } from '@/graphics/palette.ts';
import { WELL_WIDTH } from '@/graphics/effects/DrawCommand.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';
import { DITHER_LEVELS, ditherLevel, isPixelDrawn } from '@/graphics/effects/dither.ts';
import type { LineClearEffect, LineClearScene } from '@/graphics/effects/LineClearEffect.ts';
import { blockCommand, clearedBlocks } from '@/graphics/effects/parts.ts';
import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';

const linearChannel = (color: string, offset: number): number => {
  const channel = Number.parseInt(color.slice(offset, offset + 2), 16) / 255;
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
};

const luminances = new Map<string, number>();

/** @returns The WCAG relative luminance of a `#rrggbb` color: 0 for black, 1 for white. */
const luminance = (color: string): number => {
  const known = luminances.get(color);
  if (known !== undefined) {
    return known;
  }
  const value =
    0.2126 * linearChannel(color, 1) +
    0.7152 * linearChannel(color, 3) +
    0.0722 * linearChannel(color, 5);
  luminances.set(color, value);
  return value;
};

const averageLuminance = (scene: LineClearScene, commands: readonly DrawCommand[]): number => {
  const top = scene.rows[0]?.y ?? 0;
  const height = scene.rows.length * BLOCK_SIZE;
  const pixels = new Array<string>(WELL_WIDTH * height).fill(UI_COLORS.well);

  for (const command of commands) {
    const level = ditherLevel(command.coverage ?? 1);
    const paint = (x: number, y: number, color: string): void => {
      const row = y - top;
      const isInside = x >= 0 && x < WELL_WIDTH && row >= 0 && row < height;
      if (isInside && (level === DITHER_LEVELS || isPixelDrawn(x, y, level))) {
        pixels[row * WELL_WIDTH + x] = color;
      }
    };
    if (command.kind === 'rectangle') {
      for (let y = 0; y < command.height; y += 1) {
        for (let x = 0; x < command.width; x += 1) {
          paint(command.x + x, command.y + y, command.color);
        }
      }
    } else {
      const { sprite } = command;
      const source = command.source ?? { x: 0, y: 0, width: sprite.width, height: sprite.height };
      forEachOpaquePixel(sprite, (column, row, color) => {
        const x = column - source.x;
        const y = row - source.y;
        if (x >= 0 && x < source.width && y >= 0 && y < source.height) {
          paint(command.x + x, command.y + y, color);
        }
      });
    }
  }
  return pixels.reduce((total, color) => total + luminance(color), 0) / pixels.length;
};

/**
 * Measures how much an effect lights up the rows it clears, for telling flashes apart from
 * ordinary motion.
 *
 * @returns The rows' average WCAG relative luminance at this moment, minus that of the same rows
 *   at rest.
 */
export const brightnessRise = (effect: LineClearEffect, scene: LineClearScene): number =>
  averageLuminance(scene, effect.commands(scene)) -
  averageLuminance(
    scene,
    clearedBlocks(scene).map((block) => blockCommand(block)),
  );
