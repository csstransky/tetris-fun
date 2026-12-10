import {
  BOARD_COLUMNS,
  HIDDEN_ROWS,
  VISIBLE_ROWS,
  getGhostPiece,
  getPieceCells,
} from '../engine/index.ts';
import type { ActivePiece, GameState, Tetromino } from '../engine/index.ts';
import {
  BOARD_BACKGROUND_COLOR,
  BOARD_BORDER_COLOR,
  CELL_HIGHLIGHT_COLOR,
  CELL_SHADE_COLOR,
  GHOST_ALPHA,
  GRID_LINE_COLOR,
  TETROMINO_COLORS,
} from './palette.ts';
import type { Renderer } from './Renderer.ts';

/** Draws the visible 10×20 field with flat coloured blocks. */
export class CanvasRenderer implements Renderer {
  readonly #canvas: HTMLCanvasElement;
  readonly #context: CanvasRenderingContext2D;
  #cellSize = 0;
  #lastDrawnState: GameState | null = null;

  constructor(canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (context === null) {
      throw new Error('Canvas 2D is not supported in this browser');
    }
    this.#canvas = canvas;
    this.#context = context;
  }

  resize(cssWidth: number, cssHeight: number, devicePixelRatio: number): void {
    // Whole CSS pixels per cell keep block edges crisp (and suit pixel art later).
    this.#cellSize = Math.max(
      1,
      Math.floor(Math.min(cssWidth / BOARD_COLUMNS, cssHeight / VISIBLE_ROWS)),
    );
    const boardWidth = this.#cellSize * BOARD_COLUMNS;
    const boardHeight = this.#cellSize * VISIBLE_ROWS;

    this.#canvas.style.width = `${String(boardWidth)}px`;
    this.#canvas.style.height = `${String(boardHeight)}px`;
    this.#canvas.width = Math.round(boardWidth * devicePixelRatio);
    this.#canvas.height = Math.round(boardHeight * devicePixelRatio);
    this.#context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

    // Resizing clears the canvas, so the next draw must not be skipped.
    this.#lastDrawnState = null;
  }

  draw(state: GameState): void {
    if (state === this.#lastDrawnState || this.#cellSize === 0) {
      return;
    }
    this.#lastDrawnState = state;

    this.#drawBackground();
    state.board.forEach((row, rowIndex) => {
      row.forEach((cell, columnIndex) => {
        if (cell !== null) {
          this.#drawBlock(rowIndex, columnIndex, cell, 1);
        }
      });
    });

    if (state.activePiece !== null) {
      this.#drawPiece(getGhostPiece(state.board, state.activePiece), GHOST_ALPHA);
      this.#drawPiece(state.activePiece, 1);
    }
  }

  #drawBackground(): void {
    const context = this.#context;
    const width = this.#cellSize * BOARD_COLUMNS;
    const height = this.#cellSize * VISIBLE_ROWS;

    context.fillStyle = BOARD_BACKGROUND_COLOR;
    context.fillRect(0, 0, width, height);

    context.strokeStyle = GRID_LINE_COLOR;
    context.lineWidth = 1;
    context.beginPath();
    for (let column = 1; column < BOARD_COLUMNS; column += 1) {
      context.moveTo(column * this.#cellSize + 0.5, 0);
      context.lineTo(column * this.#cellSize + 0.5, height);
    }
    for (let row = 1; row < VISIBLE_ROWS; row += 1) {
      context.moveTo(0, row * this.#cellSize + 0.5);
      context.lineTo(width, row * this.#cellSize + 0.5);
    }
    context.stroke();

    context.strokeStyle = BOARD_BORDER_COLOR;
    context.strokeRect(0.5, 0.5, width - 1, height - 1);
  }

  #drawPiece(piece: ActivePiece, alpha: number): void {
    for (const cell of getPieceCells(piece)) {
      this.#drawBlock(cell.row, cell.column, piece.tetromino, alpha);
    }
  }

  /** Draws one block at a board position; blocks in the hidden rows are skipped. */
  #drawBlock(boardRow: number, column: number, tetromino: Tetromino, alpha: number): void {
    const visibleRow = boardRow - HIDDEN_ROWS;
    if (visibleRow < 0) {
      return;
    }
    const context = this.#context;
    const size = this.#cellSize;
    const x = column * size;
    const y = visibleRow * size;
    const bevel = Math.max(1, Math.floor(size / 8));

    context.globalAlpha = alpha;
    context.fillStyle = TETROMINO_COLORS[tetromino];
    context.fillRect(x, y, size, size);
    context.fillStyle = CELL_HIGHLIGHT_COLOR;
    context.fillRect(x, y, size, bevel);
    context.fillRect(x, y, bevel, size);
    context.fillStyle = CELL_SHADE_COLOR;
    context.fillRect(x, y + size - bevel, size, bevel);
    context.fillRect(x + size - bevel, y, bevel, size);
    context.globalAlpha = 1;
  }
}
