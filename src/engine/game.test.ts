import { describe, expect, it } from 'vitest';
import { getCell } from '@/engine/board.ts';
import {
  BOARD_COLUMNS,
  LOCK_DELAY_MILLISECONDS,
  MAXIMUM_LOCK_RESETS,
  NEXT_PREVIEW_COUNT,
  TOTAL_ROWS,
  VISIBLE_ROWS,
} from '@/engine/constants.ts';
import { createGame, getGhostPiece, reduceGame } from '@/engine/game.ts';
import { lineClearDurationMilliseconds } from '@/engine/scoring.ts';
import { createSpawnPiece } from '@/engine/tetrominoes.ts';
import { boardFromRows, boardToRows, tickThroughLineClear } from '@/engine/testHelpers.ts';
import {
  GameActionType,
  GameEventType,
  GameStatus,
  HorizontalDirection,
  RotationDirection,
  RotationState,
  Tetromino,
} from '@/engine/types.ts';
import type { ActivePiece, GameAction, GameState } from '@/engine/types.ts';

const SEED = 12345;

const start: GameAction = { type: GameActionType.Start };
const hardDrop: GameAction = { type: GameActionType.HardDrop };
const togglePause: GameAction = { type: GameActionType.TogglePause };
const hold: GameAction = { type: GameActionType.Hold };
const moveLeft: GameAction = { type: GameActionType.Move, direction: HorizontalDirection.Left };
const moveRight: GameAction = { type: GameActionType.Move, direction: HorizontalDirection.Right };
const rotateClockwise: GameAction = {
  type: GameActionType.Rotate,
  rotationDirection: RotationDirection.Clockwise,
};
const tick = (elapsedMilliseconds: number): GameAction => ({
  type: GameActionType.Tick,
  elapsedMilliseconds,
});
const softDrop = (isActive: boolean): GameAction => ({
  type: GameActionType.SetSoftDrop,
  isActive,
});

const play = (state: GameState, ...actions: GameAction[]): GameState => {
  return actions.reduce(reduceGame, state);
};

const startedGame = (): GameState => {
  return reduceGame(createGame(SEED), start);
};

/** A running game with a chosen piece and board, for testing one rule in isolation. */
const playingWith = (activePiece: ActivePiece, bottomRows: readonly string[] = []): GameState => {
  return {
    ...startedGame(),
    board: boardFromRows(bottomRows),
    activePiece,
    lowestRowReached: activePiece.position.row,
  };
};

/** An O piece resting on the floor in the middle columns. */
const groundedOPiece: ActivePiece = {
  tetromino: Tetromino.O,
  rotation: RotationState.Spawn,
  position: { row: TOTAL_ROWS - 2, column: 4 },
};

describe('starting a game', () => {
  it('creates a ready game with a full preview and no active piece', () => {
    const game = createGame(SEED);
    expect(game.status).toBe(GameStatus.Ready);
    expect(game.activePiece).toBeNull();
    expect(game.upcomingPieces).toHaveLength(NEXT_PREVIEW_COUNT);
  });

  it('spawns the first previewed piece and keeps the preview full', () => {
    const ready = createGame(SEED);
    const playing = reduceGame(ready, start);
    expect(playing.status).toBe(GameStatus.Playing);
    expect(playing.activePiece?.tetromino).toBe(ready.upcomingPieces[0]);
    expect(playing.upcomingPieces).toHaveLength(NEXT_PREVIEW_COUNT);
    expect(playing.upcomingPieces.slice(0, -1)).toEqual(ready.upcomingPieces.slice(1));
  });

  it('is fully deterministic for a seed and a sequence of actions', () => {
    const actions = [start, moveLeft, rotateClockwise, hardDrop, tick(700), moveRight, hardDrop];
    expect(play(createGame(SEED), ...actions)).toEqual(play(createGame(SEED), ...actions));
  });
});

describe('returning the same state when nothing changes', () => {
  it('ignores ticks before the game starts, while paused and after game over', () => {
    const ready = createGame(SEED);
    expect(reduceGame(ready, tick(16))).toBe(ready);
    const paused = play(ready, start, togglePause);
    expect(reduceGame(paused, tick(16))).toBe(paused);
    expect(reduceGame(paused, moveLeft)).toBe(paused);
  });

  it('ignores a zero-length tick and a blocked move', () => {
    const atLeftWall = playingWith({ ...groundedOPiece, position: { row: 5, column: 0 } });
    expect(reduceGame(atLeftWall, tick(0))).toBe(atLeftWall);
    expect(reduceGame(atLeftWall, moveLeft)).toBe(atLeftWall);
  });
});

describe('gravity', () => {
  it('drops the piece one row per gravity interval at level 1', () => {
    const game = startedGame();
    const startRow = game.activePiece?.position.row ?? 0;
    const almost = reduceGame(game, tick(999));
    expect(almost.activePiece?.position.row).toBe(startRow);
    const after = reduceGame(almost, tick(1));
    expect(after.activePiece?.position.row).toBe(startRow + 1);
  });

  it('falls 20 times faster while soft drop is held and scores 1 point per row', () => {
    const game = play(startedGame(), softDrop(true));
    const startRow = game.activePiece?.position.row ?? 0;
    const after = play(game, tick(50), tick(50));
    expect(after.activePiece?.position.row).toBe(startRow + 2);
    expect(after.score).toBe(2);
  });

  it('does not spend time banked at normal speed once soft drop starts', () => {
    const game = play(startedGame(), tick(900), softDrop(true));
    const startRow = game.activePiece?.position.row ?? 0;
    expect(reduceGame(game, tick(49)).activePiece?.position.row).toBe(startRow);
  });
});

describe('moving and rotating', () => {
  it('moves left and right until the wall', () => {
    let game = startedGame();
    for (let step = 0; step < BOARD_COLUMNS; step += 1) {
      game = reduceGame(game, moveLeft);
    }
    const wallColumn = game.activePiece?.position.column ?? 0;
    expect(reduceGame(game, moveLeft)).toBe(game);
    expect(reduceGame(game, moveRight).activePiece?.position.column).toBe(wallColumn + 1);
  });

  it('emits a WallKick event when a rotation needs a kick', () => {
    const tAgainstLeftWall: ActivePiece = {
      tetromino: Tetromino.T,
      rotation: RotationState.Right,
      position: { row: 5, column: -1 },
    };
    const rotated = reduceGame(playingWith(tAgainstLeftWall), rotateClockwise);
    expect(rotated.activePiece?.rotation).toBe(RotationState.Reverse);
    expect(rotated.events).toEqual([
      { type: GameEventType.WallKick, kickOffset: { columnOffset: 1, rowOffset: 0 } },
    ]);
  });
});

describe('hard drop', () => {
  it('locks the piece at the bottom, scores 2 points per row and spawns the next piece', () => {
    const game = startedGame();
    const piece = game.activePiece;
    if (piece === null) throw new Error('expected an active piece');
    const landingRow = getGhostPiece(game.board, piece).position.row;
    const rowsDropped = landingRow - piece.position.row;

    const dropped = reduceGame(game, hardDrop);
    expect(dropped.score).toBe(rowsDropped * 2);
    expect(dropped.activePiece?.tetromino).toBe(game.upcomingPieces[0]);
    expect(dropped.board.flat().filter((cell) => cell !== null)).toHaveLength(4);
    expect(dropped.events).toEqual([
      { type: GameEventType.HardDrop, rowsDropped },
      { type: GameEventType.PieceLocked, tetromino: piece.tetromino },
    ]);
  });
});

describe('lock delay', () => {
  it(`locks a grounded piece after ${String(LOCK_DELAY_MILLISECONDS)} ms`, () => {
    const game = playingWith(groundedOPiece);
    const waiting = reduceGame(game, tick(LOCK_DELAY_MILLISECONDS - 1));
    expect(waiting.activePiece).toEqual(groundedOPiece);
    const locked = reduceGame(waiting, tick(1));
    expect(getCell(locked.board, { row: TOTAL_ROWS - 1, column: 4 })).toBe(Tetromino.O);
    expect(locked.events).toContainEqual({
      type: GameEventType.PieceLocked,
      tetromino: Tetromino.O,
    });
  });

  it('restarts the lock delay when a grounded piece moves', () => {
    const game = play(playingWith(groundedOPiece), tick(400), moveLeft);
    expect(game.lockDelayElapsedMilliseconds).toBe(0);
    expect(game.lockResetCount).toBe(1);
    expect(reduceGame(game, tick(400)).activePiece?.position.column).toBe(3);
  });

  it(`stops restarting after ${String(MAXIMUM_LOCK_RESETS)} resets`, () => {
    const exhausted = { ...playingWith(groundedOPiece), lockResetCount: MAXIMUM_LOCK_RESETS };
    const moved = play(exhausted, tick(400), moveLeft);
    expect(moved.lockDelayElapsedMilliseconds).toBe(400);
    const locked = reduceGame(moved, tick(100));
    expect(getCell(locked.board, { row: TOTAL_ROWS - 1, column: 3 })).toBe(Tetromino.O);
  });
});

describe('clearing lines', () => {
  const holeForOPiece = ['####..####'];
  const oPieceAboveHole: ActivePiece = { ...groundedOPiece, position: { row: 5, column: 4 } };

  it('scores a completed line on contact and reports the cleared row', () => {
    const dropped = reduceGame(playingWith(oPieceAboveHole, holeForOPiece), hardDrop);
    const rowsDropped = TOTAL_ROWS - 2 - 5;
    expect(dropped.totalLinesCleared).toBe(1);
    expect(dropped.score).toBe(rowsDropped * 2 + 100);
    expect(dropped.events).toContainEqual({
      type: GameEventType.LinesCleared,
      clearedRowIndexes: [TOTAL_ROWS - 1],
    });
  });

  it('keeps the full row on the board with no piece in play during the pause', () => {
    const dropped = reduceGame(playingWith(oPieceAboveHole, holeForOPiece), hardDrop);
    expect(dropped.lineClear).toEqual({
      rowIndexes: [TOTAL_ROWS - 1],
      level: 1,
      elapsedMilliseconds: 0,
      durationMilliseconds: lineClearDurationMilliseconds(1, 1),
    });
    expect(dropped.activePiece).toBeNull();
    expect(boardToRows(dropped.board).at(-1)).toBe('TTTTOOTTTT');
  });

  it('collapses the rows and spawns the next piece once the pause is over', () => {
    const dropped = reduceGame(playingWith(oPieceAboveHole, holeForOPiece), hardDrop);
    const durationMilliseconds = lineClearDurationMilliseconds(1, 1);
    const almostDone = reduceGame(dropped, tick(durationMilliseconds - 1));
    expect(almostDone.lineClear?.elapsedMilliseconds).toBe(durationMilliseconds - 1);
    expect(almostDone.activePiece).toBeNull();

    const cleared = reduceGame(almostDone, tick(1));
    expect(cleared.lineClear).toBeNull();
    expect(boardToRows(cleared.board).at(-1)).toBe('....OO....');
    expect(cleared.activePiece?.tetromino).toBe(dropped.upcomingPieces[0]);
  });

  it('times the pause by the lines cleared and the level they were cleared on', () => {
    const fourRowsWithAWell = Array.from({ length: 4 }, () => '#########.');
    const verticalI: ActivePiece = {
      tetromino: Tetromino.I,
      rotation: RotationState.Right,
      position: { row: 5, column: 7 },
    };
    const game = { ...playingWith(verticalI, fourRowsWithAWell), level: 10 };
    const tetris = reduceGame(game, hardDrop);
    expect(tetris.lineClear?.rowIndexes).toHaveLength(4);
    expect(tetris.lineClear?.durationMilliseconds).toBe(lineClearDurationMilliseconds(4, 10));
  });

  it('ignores every input during the pause, and pausing the game stops it', () => {
    const dropped = reduceGame(playingWith(oPieceAboveHole, holeForOPiece), hardDrop);
    for (const action of [moveLeft, moveRight, rotateClockwise, hardDrop, hold, tick(0)]) {
      expect(reduceGame(dropped, action)).toBe(dropped);
    }
    const paused = reduceGame(dropped, togglePause);
    expect(reduceGame(paused, tick(1000))).toBe(paused);
  });

  it('levels up every 10 lines', () => {
    const game = { ...playingWith(oPieceAboveHole, holeForOPiece), totalLinesCleared: 9 };
    const dropped = reduceGame(game, hardDrop);
    expect(dropped.level).toBe(2);
    expect(dropped.events).toContainEqual({ type: GameEventType.LevelUp, level: 2 });
    expect(dropped.lineClear?.level).toBe(1);
    expect(dropped.lineClear?.durationMilliseconds).toBe(lineClearDurationMilliseconds(1, 1));
  });

  it('ends the game when the piece after the pause cannot spawn', () => {
    const blockedSpawnRows = [
      '....##....',
      ...Array.from({ length: TOTAL_ROWS - 3 }, () => '.'.repeat(10)),
    ];
    const board = boardFromRows([...blockedSpawnRows, ...holeForOPiece]);
    const game = { ...playingWith(groundedOPiece), board };
    const dropped = reduceGame(game, hardDrop);
    expect(dropped.lineClear).not.toBeNull();
    const over = tickThroughLineClear(dropped);
    expect(over.status).toBe(GameStatus.GameOver);
    expect(over.events).toContainEqual({ type: GameEventType.GameOver });
  });
});

describe('game over', () => {
  it('ends the game when a new piece cannot spawn', () => {
    const stackedToTheTop = boardFromRows(
      Array.from({ length: TOTAL_ROWS - 1 }, () => '.#########'),
    );
    const ready = { ...createGame(SEED), board: stackedToTheTop };
    const over = reduceGame(ready, start);
    expect(over.status).toBe(GameStatus.GameOver);
    expect(over.activePiece).toBeNull();
    expect(over.events).toContainEqual({ type: GameEventType.GameOver });
    expect(reduceGame(over, hardDrop)).toBe(over);
  });

  it('ignores soft drop once the game is over', () => {
    const over: GameState = { ...createGame(SEED), status: GameStatus.GameOver };
    expect(reduceGame(over, { type: GameActionType.SetSoftDrop, isActive: true })).toBe(over);
  });

  it('ends the game when a piece locks entirely above the visible field', () => {
    const oPieceInHiddenRows: ActivePiece = { ...groundedOPiece, position: { row: 0, column: 0 } };
    const leftColumnsStackedToTheTop = Array.from({ length: VISIBLE_ROWS }, () => '##........');
    const over = reduceGame(playingWith(oPieceInHiddenRows, leftColumnsStackedToTheTop), hardDrop);
    expect(over.status).toBe(GameStatus.GameOver);
    expect(getCell(over.board, { row: 0, column: 0 })).toBe(Tetromino.O);
  });
});

describe('holding', () => {
  it('sets the first piece aside and spawns the next one from the queue', () => {
    const game = startedGame();
    const held = reduceGame(game, hold);
    expect(held.heldPiece).toBe(game.activePiece?.tetromino);
    expect(held.activePiece).toEqual(createSpawnPiece(game.upcomingPieces[0] ?? Tetromino.I));
    expect(held.upcomingPieces).toHaveLength(NEXT_PREVIEW_COUNT);
    expect(held.upcomingPieces.slice(0, -1)).toEqual(game.upcomingPieces.slice(1));
    expect(held.isHoldAvailable).toBe(false);
  });

  it('refuses a second hold until the piece locks', () => {
    const held = reduceGame(startedGame(), hold);
    expect(reduceGame(held, hold)).toBe(held);
  });

  it('allows holding again after a lock, swapping in the held piece at the spawn position', () => {
    const game = startedGame();
    const heldTetromino = game.activePiece?.tetromino ?? Tetromino.I;
    const afterLock = play(game, hold, hardDrop);
    expect(afterLock.isHoldAvailable).toBe(true);

    const pieceBeingHeld = afterLock.activePiece?.tetromino;
    const swapped = play(afterLock, rotateClockwise, moveLeft, hold);
    expect(swapped.activePiece).toEqual(createSpawnPiece(heldTetromino));
    expect(swapped.heldPiece).toBe(pieceBeingHeld);
    expect(swapped.upcomingPieces).toEqual(afterLock.upcomingPieces);
  });

  it('gives the new piece fresh gravity and lock timers', () => {
    const grounded = play(playingWith(groundedOPiece), tick(LOCK_DELAY_MILLISECONDS / 2));
    const held = reduceGame(grounded, hold);
    expect(held.lockDelayElapsedMilliseconds).toBe(0);
    expect(held.gravityElapsedMilliseconds).toBe(0);
    expect(held.lockResetCount).toBe(0);
  });

  it('reports which piece was held', () => {
    const game = startedGame();
    expect(reduceGame(game, hold).events).toEqual([
      { type: GameEventType.PieceHeld, tetromino: game.activePiece?.tetromino },
    ]);
  });

  it('keeps soft drop held across the swap', () => {
    expect(play(startedGame(), softDrop(true), hold).isSoftDropActive).toBe(true);
  });

  it('is ignored before the game starts and while paused', () => {
    const ready = createGame(SEED);
    const paused = play(startedGame(), togglePause);
    expect(reduceGame(ready, hold)).toBe(ready);
    expect(reduceGame(paused, hold)).toBe(paused);
  });

  it('ends the game when the held piece cannot spawn', () => {
    const almostFull = Array.from({ length: TOTAL_ROWS - 2 }, () => '#########.');
    const game: GameState = {
      ...playingWith(groundedOPiece),
      heldPiece: Tetromino.I,
      board: boardFromRows(['.#########', ...almostFull]),
    };
    const over = reduceGame(game, hold);
    expect(over.status).toBe(GameStatus.GameOver);
    expect(over.activePiece).toBeNull();
  });
});

describe('pausing', () => {
  it('toggles between playing and paused, releasing soft drop', () => {
    const paused = play(startedGame(), softDrop(true), togglePause);
    expect(paused.status).toBe(GameStatus.Paused);
    expect(paused.isSoftDropActive).toBe(false);
    expect(reduceGame(paused, togglePause).status).toBe(GameStatus.Playing);
  });
});
