import {
  BOARD_COLUMNS,
  HIDDEN_ROWS,
  VISIBLE_ROWS,
  getGhostPiece,
  getPieceCells,
} from '@/engine/index.ts';
import type { ActivePiece, GameState, LineClear, Tetromino } from '@/engine/index.ts';
import type { BlockArt } from '@/graphics/BlockArt.ts';
import type { Sprite } from '@/graphics/Sprite.ts';
import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import { boardShakeOffset } from '@/render/boardShake.ts';
import { drawCommands } from '@/render/drawCommands.ts';
import { isFlashing, settleOffset } from '@/graphics/effects/impact.ts';
import { buildLineClearScene } from '@/graphics/effects/scene.ts';
import { displayedLevel } from '@/graphics/levels/displayedLevel.ts';
import { lineClearThemeForLevel } from '@/graphics/levels/lineClearThemes.ts';
import type { LineClearTheme } from '@/graphics/levels/lineClearThemes.ts';
import { effectForSettings } from '@/render/effectForSettings.ts';
import { drawNineSlice } from '@/render/nineSlice.ts';
import { computeFitScale, computePrescale } from '@/render/pixelScale.ts';
import { DEFAULT_EFFECT_SETTINGS } from '@/render/Renderer.ts';
import type { EffectSettings, Renderer } from '@/render/Renderer.ts';
import { createPixelCanvas, getSpriteImage } from '@/render/spriteAtlas.ts';
import type { PixelCanvas } from '@/render/spriteAtlas.ts';

/** Thickness of the frame around the well, in art pixels: the slice of every palette's frame. */
const FRAME_WIDTH = 8;
const WELL_WIDTH = BOARD_COLUMNS * BLOCK_SIZE;
const WELL_HEIGHT = VISIBLE_ROWS * BLOCK_SIZE;

/** The whole picture, frame included, in art pixels. */
export const NATIVE_SIZE = {
  width: WELL_WIDTH + FRAME_WIDTH * 2,
  height: WELL_HEIGHT + FRAME_WIDTH * 2,
} as const;

/** Options for a {@link PixelArtRenderer}. */
export interface PixelArtRendererOptions {
  /**
   * Decides how the board looks at a level. The game's own themes by default; the gallery passes
   * one that always picks the theme on show.
   */
  readonly chooseTheme?: (level: number) => LineClearTheme;
}

/**
 * @param canvas - A canvas a {@link PixelArtRenderer} draws into.
 * @returns How wide one board column is on screen, in CSS pixels.
 */
export const measureColumnWidth = (canvas: HTMLCanvasElement): number => {
  return (canvas.getBoundingClientRect().width * BLOCK_SIZE) / NATIVE_SIZE.width;
};

/**
 * Draws the board as pixel art: the framed well, locked blocks, the ghost and the falling piece,
 * and the effects of the line-clear pause, all in the theme of the level. Hidden spawn rows are
 * never drawn.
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
  /** The empty, framed well of each palette, drawn once and copied under every frame. */
  readonly #backdrops = new Map<BlockArt, HTMLCanvasElement>();
  /** The scene enlarged by a whole number, the step before the final shrink. */
  #prescaled: PixelCanvas | null = null;
  #lastDrawnState: GameState | null = null;
  #effectSettings: EffectSettings = DEFAULT_EFFECT_SETTINGS;
  readonly #chooseTheme: (level: number) => LineClearTheme;

  /** @throws Error when the browser cannot provide a 2D context for `canvas`. */
  constructor(canvas: HTMLCanvasElement, options: PixelArtRendererOptions = {}) {
    const context = canvas.getContext('2d');
    if (context === null) {
      throw new Error('Canvas 2D is not supported in this browser');
    }
    this.#canvas = canvas;
    this.#context = context;
    this.#scene = createPixelCanvas(NATIVE_SIZE.width, NATIVE_SIZE.height);
    this.#chooseTheme = options.chooseTheme ?? lineClearThemeForLevel;
  }

  setEffectSettings(settings: EffectSettings): void {
    this.#effectSettings = settings;
    this.#lastDrawnState = null;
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

    this.#shiftCanvas(boardShakeOffset(state, this.#effectSettings));
    const theme = this.#chooseTheme(displayedLevel(state));
    const { art } = theme;
    const scene = this.#scene.context;
    scene.clearRect(0, 0, NATIVE_SIZE.width, NATIVE_SIZE.height);
    scene.drawImage(this.#getBackdrop(art), 0, 0);

    if (state.lineClear === null) {
      state.board.forEach((row, rowIndex) => {
        row.forEach((cell, columnIndex) => {
          if (cell !== null) {
            this.#drawCell(rowIndex, columnIndex, art.blocks[cell]);
          }
        });
      });
    } else {
      this.#drawLineClear(state, state.lineClear, theme);
    }

    if (state.activePiece !== null) {
      this.#drawPiece(getGhostPiece(state.board, state.activePiece), art.ghosts);
      this.#drawPiece(state.activePiece, art.blocks);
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

  /**
   * Moves the canvas on the page, so the board shakes frame and all without being cut off at the
   * canvas's edges. Layout around it stays put.
   *
   * @param offset - Sideways, in art pixels; rounded to whole device pixels to stay sharp.
   */
  #shiftCanvas(offset: number): void {
    const { width, style } = this.#canvas;
    const cssPixelsPerDevicePixel = Number.parseFloat(style.width) / width;
    const deviceOffset = Math.round((offset * width) / NATIVE_SIZE.width);
    style.translate = offset === 0 ? '' : `${deviceOffset * cssPixelsPerDevicePixel}px`;
  }

  #getBackdrop(art: BlockArt): HTMLCanvasElement {
    const backdrop = this.#backdrops.get(art) ?? PixelArtRenderer.#drawBackdrop(art);
    this.#backdrops.set(art, backdrop);
    return backdrop;
  }

  static #drawBackdrop(art: BlockArt): HTMLCanvasElement {
    const { canvas, context } = createPixelCanvas(NATIVE_SIZE.width, NATIVE_SIZE.height);
    const wellTile = getSpriteImage(art.wellTile);
    for (let row = 0; row < VISIBLE_ROWS; row += 1) {
      for (let column = 0; column < BOARD_COLUMNS; column += 1) {
        context.drawImage(
          wellTile,
          FRAME_WIDTH + column * BLOCK_SIZE,
          FRAME_WIDTH + row * BLOCK_SIZE,
        );
      }
    }
    drawNineSlice(context, art.boardFrame, 0, 0, NATIVE_SIZE.width, NATIVE_SIZE.height);
    return canvas;
  }

  /**
   * Draws the board during the line-clear pause: the stack (sliding down into the gap at the end),
   * the effect on the cleared rows, and the Tetris flash, all clipped to the well.
   */
  #drawLineClear(state: GameState, lineClear: LineClear, { art, effect }: LineClearTheme): void {
    const settings = this.#effectSettings;
    const scene = buildLineClearScene(state, lineClear, art, settings.flashes);
    const context = this.#scene.context;

    context.save();
    context.beginPath();
    context.rect(FRAME_WIDTH, FRAME_WIDTH, WELL_WIDTH, WELL_HEIGHT);
    context.clip();

    state.board.forEach((row, rowIndex) => {
      if (lineClear.rowIndexes.includes(rowIndex)) {
        return;
      }
      const rowsClearedBelow = lineClear.rowIndexes.filter((cleared) => cleared > rowIndex).length;
      const y =
        (rowIndex - HIDDEN_ROWS) * BLOCK_SIZE + settleOffset(rowsClearedBelow, scene.progress);
      if (y <= -BLOCK_SIZE) {
        return;
      }
      row.forEach((cell, columnIndex) => {
        if (cell !== null) {
          context.drawImage(
            getSpriteImage(art.blocks[cell]),
            FRAME_WIDTH + columnIndex * BLOCK_SIZE,
            FRAME_WIDTH + y,
          );
        }
      });
    });

    const commands = effectForSettings(effect, settings).commands(scene);
    drawCommands(context, commands, FRAME_WIDTH, FRAME_WIDTH);

    if (settings.flashes && isFlashing(scene.power, scene.elapsedMilliseconds)) {
      context.fillStyle = art.palette.effectColors.core;
      context.fillRect(FRAME_WIDTH, FRAME_WIDTH, WELL_WIDTH, WELL_HEIGHT);
    }
    context.restore();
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
