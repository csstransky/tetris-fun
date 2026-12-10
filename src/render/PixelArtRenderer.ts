import {
  BOARD_COLUMNS,
  HIDDEN_ROWS,
  VISIBLE_ROWS,
  getGhostPiece,
  getPieceCells,
} from '@/engine/index.ts';
import type { ActivePiece, GameState, Tetromino } from '@/engine/index.ts';
import type { Sprite } from '@/graphics/Sprite.ts';
import { BLOCK_SIZE, BLOCK_SPRITES, GHOST_SPRITES } from '@/graphics/sprites/blocks.ts';
import { BOARD_FRAME, WELL_TILE } from '@/graphics/sprites/scenery.ts';
import { drawNineSlice } from '@/render/nineSlice.ts';
import { computeFitScale, computePrescale } from '@/render/pixelScale.ts';
import type { Renderer } from '@/render/Renderer.ts';
import { createPixelCanvas, getSpriteImage } from '@/render/spriteAtlas.ts';
import type { PixelCanvas } from '@/render/spriteAtlas.ts';

const FRAME_WIDTH = BOARD_FRAME.slice;
const WELL_WIDTH = BOARD_COLUMNS * BLOCK_SIZE;
const WELL_HEIGHT = VISIBLE_ROWS * BLOCK_SIZE;

/** The whole picture, frame included, in art pixels. */
const NATIVE_SIZE = {
  width: WELL_WIDTH + FRAME_WIDTH * 2,
  height: WELL_HEIGHT + FRAME_WIDTH * 2,
} as const;

/**
 * @param canvas - A canvas a {@link PixelArtRenderer} draws into.
 * @returns How wide one board column is on screen, in CSS pixels.
 */
export const measureColumnWidth = (canvas: HTMLCanvasElement): number => {
  return (canvas.getBoundingClientRect().width * BLOCK_SIZE) / NATIVE_SIZE.width;
};

/**
 * Draws the board as pixel art: the framed well, locked blocks, the ghost and the falling piece.
 * Hidden spawn rows are never drawn.
 *
 * Everything is drawn at one pixel per art pixel into an off-screen scene. That scene is enlarged
 * by a whole number with smoothing off, then smoothly shrunk to fill the canvas ("sharp
 * bilinear"), so art pixels stay square and sharp at any size.
 *
 * @example
 * const renderer: Renderer = new PixelArtRenderer(canvas);
 * renderer.resize(width, height, window.devicePixelRatio);
 * renderer.draw(controller.getSnapshot());
 */
export class PixelArtRenderer implements Renderer {
  readonly #canvas: HTMLCanvasElement;
  readonly #context: CanvasRenderingContext2D;
  readonly #scene: PixelCanvas;
  /** The empty, framed well, drawn once and copied under every frame. */
  readonly #backdrop: HTMLCanvasElement;
  /** The scene enlarged by a whole number, the step before the final shrink. */
  #prescaled: PixelCanvas | null = null;
  #lastDrawnState: GameState | null = null;

  /** @throws Error when the browser cannot provide a 2D context for `canvas`. */
  constructor(canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (context === null) {
      throw new Error('Canvas 2D is not supported in this browser');
    }
    this.#canvas = canvas;
    this.#context = context;
    this.#scene = createPixelCanvas(NATIVE_SIZE.width, NATIVE_SIZE.height);
    this.#backdrop = PixelArtRenderer.#drawBackdrop();
  }

  /**
   * Sizes the canvas to fill the space while keeping the board's shape, in whole device pixels so
   * the canvas itself is never scaled by the browser.
   */
  resize(cssWidth: number, cssHeight: number, devicePixelRatio: number): void {
    const fitScale = computeFitScale(
      { width: cssWidth, height: cssHeight },
      NATIVE_SIZE,
      devicePixelRatio,
    );
    const deviceWidth = Math.max(1, Math.floor(NATIVE_SIZE.width * fitScale));
    const deviceHeight = Math.max(1, Math.floor(NATIVE_SIZE.height * fitScale));

    this.#canvas.width = deviceWidth;
    this.#canvas.height = deviceHeight;
    this.#canvas.style.width = `${deviceWidth / devicePixelRatio}px`;
    this.#canvas.style.height = `${deviceHeight / devicePixelRatio}px`;
    // Resizing a canvas resets its context, smoothing settings included.
    this.#context.imageSmoothingEnabled = true;
    this.#context.imageSmoothingQuality = 'high';

    const prescale = computePrescale(fitScale);
    this.#prescaled =
      fitScale === 0
        ? null
        : createPixelCanvas(NATIVE_SIZE.width * prescale, NATIVE_SIZE.height * prescale);

    this.#lastDrawnState = null;
  }

  draw(state: GameState): void {
    const prescaled = this.#prescaled;
    if (state === this.#lastDrawnState || prescaled === null) {
      return;
    }
    this.#lastDrawnState = state;

    const scene = this.#scene.context;
    scene.clearRect(0, 0, NATIVE_SIZE.width, NATIVE_SIZE.height);
    scene.drawImage(this.#backdrop, 0, 0);

    state.board.forEach((row, rowIndex) => {
      row.forEach((cell, columnIndex) => {
        if (cell !== null) {
          this.#drawCell(rowIndex, columnIndex, BLOCK_SPRITES[cell]);
        }
      });
    });

    if (state.activePiece !== null) {
      this.#drawPiece(getGhostPiece(state.board, state.activePiece), GHOST_SPRITES);
      this.#drawPiece(state.activePiece, BLOCK_SPRITES);
    }

    prescaled.context.drawImage(
      this.#scene.canvas,
      0,
      0,
      prescaled.canvas.width,
      prescaled.canvas.height,
    );
    this.#context.drawImage(prescaled.canvas, 0, 0, this.#canvas.width, this.#canvas.height);
  }

  static #drawBackdrop(): HTMLCanvasElement {
    const { canvas, context } = createPixelCanvas(NATIVE_SIZE.width, NATIVE_SIZE.height);
    const wellTile = getSpriteImage(WELL_TILE);
    for (let row = 0; row < VISIBLE_ROWS; row += 1) {
      for (let column = 0; column < BOARD_COLUMNS; column += 1) {
        context.drawImage(
          wellTile,
          FRAME_WIDTH + column * BLOCK_SIZE,
          FRAME_WIDTH + row * BLOCK_SIZE,
        );
      }
    }
    drawNineSlice(context, BOARD_FRAME, 0, 0, NATIVE_SIZE.width, NATIVE_SIZE.height);
    return canvas;
  }

  #drawPiece(piece: ActivePiece, sprites: Readonly<Record<Tetromino, Sprite>>): void {
    for (const cell of getPieceCells(piece)) {
      this.#drawCell(cell.row, cell.column, sprites[piece.tetromino]);
    }
  }

  /** @param boardRow - A row on the full board; rows in the hidden buffer are skipped. */
  #drawCell(boardRow: number, column: number, sprite: Sprite): void {
    const visibleRow = boardRow - HIDDEN_ROWS;
    if (visibleRow < 0) {
      return;
    }
    this.#scene.context.drawImage(
      getSpriteImage(sprite),
      FRAME_WIDTH + column * BLOCK_SIZE,
      FRAME_WIDTH + visibleRow * BLOCK_SIZE,
    );
  }
}
