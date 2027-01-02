import {
  BOARD_COLUMNS,
  GameActionType,
  GameStatus,
  RotationState,
  TOTAL_ROWS,
  Tetromino,
  createGame,
  reduceGame,
} from '@/engine/index.ts';
import type { Cell, GameState } from '@/engine/index.ts';

const PIECE_CYCLE = Object.values(Tetromino);

/** Milliseconds in one frame at 60 fps, the step the capture mode works in. */
export const FRAME_MILLISECONDS = 1000 / 60;

/**
 * A row picture: `#` a block (pieces vary by position), `.` empty. Every sample row leaves the
 * last column open for the vertical I piece that completes the clear.
 */
const rowFromPicture = (picture: string, rowIndex: number): Cell[] =>
  Array.from(picture, (character, column): Cell =>
    character === '#' ? (PIECE_CYCLE[(column * 3 + rowIndex) % PIECE_CYCLE.length] ?? null) : null,
  );

/** Rows above the clear, so the stack visibly slides down into the gap. */
const STACK_ABOVE = ['...##.....', '..####.#..', '.#####.##.'];

/**
 * A real game the moment a vertical I piece is hard-dropped into a well, completing `lineCount`
 * rows. Ticking it forward plays the line clear exactly as the game does.
 */
export const createClearingGame = (lineCount: number, level: number): GameState => {
  const fullRows = Array.from({ length: lineCount }, () => '#########.');
  const unfinishedRows = Array.from({ length: 4 - lineCount }, () => '##.######.');
  const pictures = [...STACK_ABOVE, ...unfinishedRows, ...fullRows];
  const emptyRows = Array.from({ length: TOTAL_ROWS - pictures.length }, () =>
    '.'.repeat(BOARD_COLUMNS),
  );
  const board = [...emptyRows, ...pictures].map(rowFromPicture);

  const started = reduceGame(createGame(1), { type: GameActionType.Start });
  const aimed: GameState = {
    ...started,
    status: GameStatus.Playing,
    board,
    level,
    activePiece: {
      tetromino: Tetromino.I,
      rotation: RotationState.Right,
      position: { row: 2, column: BOARD_COLUMNS - 3 },
    },
  };
  return reduceGame(aimed, { type: GameActionType.HardDrop });
};

/** @returns The game `elapsedMilliseconds` into its line clear, or after it. */
export const advanceGame = (game: GameState, elapsedMilliseconds: number): GameState =>
  elapsedMilliseconds <= 0
    ? game
    : reduceGame(game, { type: GameActionType.Tick, elapsedMilliseconds });
