import { describe, expect, it } from 'vitest';
import { collides, createEmptyBoard, findCompletedRows } from '@/engine/board.ts';
import { BOARD_COLUMNS, NEXT_PREVIEW_COUNT, TOTAL_ROWS } from '@/engine/constants.ts';
import { createGame, reduceGame } from '@/engine/game.ts';
import { nextRandom } from '@/engine/randomizer.ts';
import {
  GameActionType,
  GameEventType,
  GameStatus,
  HorizontalDirection,
  RotationDirection,
  Tetromino,
} from '@/engine/types.ts';
import type { Board, GameAction, GameState } from '@/engine/types.ts';

const CELLS_PER_PIECE = 4;

const GAME_COUNT = 150;
const ACTIONS_PER_GAME = 150;
const LONGEST_TICK_MILLISECONDS = 1200;

/** Draws repeatable random numbers, so a failing game fails again on the next run. */
const createRandom = (seed: number) => {
  let nextSeed = seed;
  const fraction = (): number => {
    const random = nextRandom(nextSeed);
    nextSeed = random.nextSeed;
    return random.value;
  };
  return {
    upTo: (maximum: number): number => Math.floor(fraction() * (maximum + 1)),
    pick: <Option>(options: readonly [Option, ...Option[]]): Option =>
      options[Math.floor(fraction() * options.length)] ?? options[0],
  };
};
type Random = ReturnType<typeof createRandom>;

const randomAction = (random: Random): GameAction => {
  const type = random.pick([
    GameActionType.Move,
    GameActionType.Move,
    GameActionType.Move,
    GameActionType.Move,
    GameActionType.Rotate,
    GameActionType.Rotate,
    GameActionType.Tick,
    GameActionType.Tick,
    GameActionType.Tick,
    GameActionType.HardDrop,
    GameActionType.HardDrop,
    GameActionType.HardDrop,
    GameActionType.Hold,
    GameActionType.SetSoftDrop,
    GameActionType.TogglePause,
  ]);
  switch (type) {
    case GameActionType.Move:
      return {
        type,
        direction: random.pick([HorizontalDirection.Left, HorizontalDirection.Right]),
      };
    case GameActionType.Rotate:
      return {
        type,
        rotationDirection: random.pick([
          RotationDirection.Clockwise,
          RotationDirection.CounterClockwise,
        ]),
      };
    case GameActionType.Tick:
      return { type, elapsedMilliseconds: random.upTo(LONGEST_TICK_MILLISECONDS) };
    case GameActionType.SetSoftDrop:
      return { type, isActive: random.pick([true, false]) };
    case GameActionType.HardDrop:
    case GameActionType.Hold:
    case GameActionType.TogglePause:
      return { type };
  }
};

const deepFreeze = <Value>(value: Value): Value => {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
};

const NEARLY_FULL_ROWS = 4;
/** Gaps where pieces spawn, so random play clears lines; no gap leaves the board empty. */
const GAPS: readonly [readonly number[], ...(readonly number[])[]] = [
  [],
  [4],
  [5],
  [4, 5],
  [3, 4, 5],
  [3, 4, 5, 6],
];

const stackWithGap = (gapColumns: readonly number[]): Board =>
  createEmptyBoard().map((row, rowIndex) =>
    rowIndex < TOTAL_ROWS - NEARLY_FULL_ROWS
      ? row
      : row.map((_cell, column) => (gapColumns.includes(column) ? null : Tetromino.T)),
  );

const startGame = (seed: number, random: Random): GameState => {
  const started = reduceGame(createGame(seed), { type: GameActionType.Start });
  const gapColumns = random.pick(GAPS);
  return gapColumns.length === 0 ? started : { ...started, board: stackWithGap(gapColumns) };
};

/** @returns Every state of one random game, frozen so that changing one in place throws. */
const playRandomGame = (seed: number): readonly GameState[] => {
  const random = createRandom(seed);
  let state = deepFreeze(startGame(seed, random));
  const states = [state];
  for (let actionNumber = 0; actionNumber < ACTIONS_PER_GAME; actionNumber += 1) {
    state = deepFreeze(reduceGame(state, randomAction(random)));
    states.push(state);
  }
  return states;
};

const randomGames = Array.from({ length: GAME_COUNT }, (_value, seed) => playRandomGame(seed));

const countFilledCells = (board: Board): number =>
  board.flat().filter((cell) => cell !== null).length;

const expectInEveryState = (check: (state: GameState, previous: GameState) => void): void => {
  for (const states of randomGames) {
    states.reduce((previous, state) => {
      check(state, previous);
      return state;
    });
  }
};

describe('any sequence of actions', () => {
  it('replays to the same end', () => {
    randomGames.forEach((states, seed) => {
      expect(playRandomGame(seed).at(-1)).toEqual(states.at(-1));
    });
  });

  it('keeps the board size and the preview length', () => {
    expectInEveryState((state) => {
      expect(state.board).toHaveLength(TOTAL_ROWS);
      expect(state.board.every((row) => row.length === BOARD_COLUMNS)).toBe(true);
      expect(state.upcomingPieces).toHaveLength(NEXT_PREVIEW_COUNT);
    });
  });

  it('never lets the active piece overlap the stack or leave the board', () => {
    expectInEveryState(({ activePiece, board }) => {
      expect(activePiece !== null && collides(board, activePiece)).toBe(false);
    });
  });

  it('has either a falling piece or a line clear while playing, never both', () => {
    let lineClearsSeen = 0;
    expectInEveryState((state) => {
      lineClearsSeen += state.lineClear === null ? 0 : 1;
      if (state.status === GameStatus.Playing) {
        expect((state.activePiece === null) !== (state.lineClear === null)).toBe(true);
      }
    });
    expect(lineClearsSeen).toBeGreaterThan(0);
  });

  it('only adds locked pieces to the board and only removes full rows from it', () => {
    let collapsesSeen = 0;
    expectInEveryState((state, previous) => {
      const hasLocked =
        state !== previous &&
        state.events.some((event) => event.type === GameEventType.PieceLocked);
      const collapsedRows =
        previous.lineClear !== null && state.lineClear === null
          ? previous.lineClear.rowIndexes.length
          : 0;
      collapsesSeen += collapsedRows > 0 ? 1 : 0;
      expect(countFilledCells(state.board) - countFilledCells(previous.board)).toBe(
        (hasLocked ? CELLS_PER_PIECE : 0) - collapsedRows * BOARD_COLUMNS,
      );
      expect(state.lineClear?.rowIndexes ?? []).toEqual(findCompletedRows(state.board));
    });
    expect(collapsesSeen).toBeGreaterThan(0);
  });

  it('never lowers the score, the level or the line count', () => {
    expectInEveryState((state, previous) => {
      expect(state.score).toBeGreaterThanOrEqual(previous.score);
      expect(state.level).toBeGreaterThanOrEqual(previous.level);
      expect(state.totalLinesCleared).toBeGreaterThanOrEqual(previous.totalLinesCleared);
    });
  });

  it('remembers the level lines were cleared on until the line clear is over', () => {
    expectInEveryState((state, previous) => {
      if (state.lineClear !== null) {
        expect(state.lineClear.level).toBe(previous.lineClear?.level ?? previous.level);
      }
    });
  });

  it('changes nothing once the game is over', () => {
    expectInEveryState((state, previous) => {
      if (previous.status === GameStatus.GameOver) {
        expect(state).toBe(previous);
      }
    });
  });
});
