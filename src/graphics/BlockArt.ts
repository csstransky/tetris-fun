import type { Tetromino } from '@/engine/index.ts';
import type { ColorRamp } from '@/graphics/palette.ts';
import type { BlockPalette } from '@/graphics/palettes/BlockPalette.ts';
import type { NineSliceSprite, Sprite } from '@/graphics/Sprite.ts';
import { createBlockSprite, createGhostSprite } from '@/graphics/sprites/blocks.ts';
import {
  createFlameFrames,
  createGemSprite,
  createOrbFrames,
  createSmokePuffFrames,
  createSparkleFrames,
} from '@/graphics/sprites/effects.ts';
import { createBoardFrame, createWellTile } from '@/graphics/sprites/scenery.ts';

/** Everything on the board drawn in one palette. */
export interface BlockArt {
  readonly palette: BlockPalette;
  readonly blocks: Readonly<Record<Tetromino, Sprite>>;
  readonly ghosts: Readonly<Record<Tetromino, Sprite>>;
  readonly gems: Readonly<Record<Tetromino, Sprite>>;
  readonly smokePuffFrames: readonly Sprite[];
  readonly flameFrames: readonly Sprite[];
  readonly orbFrames: readonly Sprite[];
  readonly sparkleFrames: readonly Sprite[];
  readonly wellTile: Sprite;
  readonly boardFrame: NineSliceSprite;
}

const spritePerTetromino = (
  palette: BlockPalette,
  create: (tetromino: Tetromino, ramp: ColorRamp) => Sprite,
): Readonly<Record<Tetromino, Sprite>> => ({
  I: create('I', palette.ramps.I),
  O: create('O', palette.ramps.O),
  T: create('T', palette.ramps.T),
  S: create('S', palette.ramps.S),
  Z: create('Z', palette.ramps.Z),
  J: create('J', palette.ramps.J),
  L: create('L', palette.ramps.L),
});

/**
 * Colors every board sprite with a palette. The shapes are the same in all of them, and so are the
 * sprites' names: a cache of sprites must go by the object, not the name.
 */
export const createBlockArt = (palette: BlockPalette): BlockArt => ({
  palette,
  blocks: spritePerTetromino(palette, createBlockSprite),
  ghosts: spritePerTetromino(palette, (tetromino, ramp) =>
    createGhostSprite(tetromino, ramp, palette.ghostColors[tetromino]),
  ),
  gems: spritePerTetromino(palette, createGemSprite),
  smokePuffFrames: createSmokePuffFrames(palette.effectColors),
  flameFrames: createFlameFrames(palette.effectColors),
  orbFrames: createOrbFrames(palette.effectColors),
  sparkleFrames: createSparkleFrames(palette.effectColors),
  wellTile: createWellTile(palette.boardColors),
  boardFrame: createBoardFrame(palette.boardColors),
});
