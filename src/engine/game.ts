import {
  collides,
  createEmptyBoard,
  findCompletedRows,
  mergePiece,
  removeRows,
} from '@/engine/board.ts';
import {
  DEFAULT_HANDLING,
  HARD_DROP_POINTS_PER_ROW,
  HIDDEN_ROWS,
  LOCK_DELAY_MILLISECONDS,
  MAXIMUM_LOCK_RESETS,
  NEXT_PREVIEW_COUNT,
  SOFT_DROP_POINTS_PER_ROW,
  STARTING_LEVEL,
} from '@/engine/constants.ts';
import { createSevenBag, drawFromBag } from '@/engine/randomizer.ts';
import {
  gravityIntervalMilliseconds,
  levelForTotalLines,
  lineClearDurationMilliseconds,
  scoreForClearedLines,
} from '@/engine/scoring.ts';
import { isKicked, tryRotate } from '@/engine/superRotationSystem.ts';
import { createSpawnPiece, getPieceCells } from '@/engine/tetrominoes.ts';
import { GameActionType, GameEventType, GameStatus, HorizontalDirection } from '@/engine/types.ts';
import type {
  ActivePiece,
  Board,
  GameAction,
  GameEvent,
  GameState,
  LineClear,
  RotationDirection,
  Tetromino,
} from '@/engine/types.ts';

/** Shared empty list so states without events never allocate one. */
const NO_EVENTS: readonly GameEvent[] = [];

/**
 * Creates a game in the `Ready` state, with the preview queue already dealt.
 *
 * @param seed - Fixes the whole piece sequence: the same seed and actions give the same game.
 */
export const createGame = (seed: number): GameState => {
  let bag = createSevenBag(seed);
  const upcomingPieces: Tetromino[] = [];
  for (let previewIndex = 0; previewIndex < NEXT_PREVIEW_COUNT; previewIndex += 1) {
    const draw = drawFromBag(bag);
    upcomingPieces.push(draw.tetromino);
    bag = draw.bag;
  }

  return {
    seed,
    status: GameStatus.Ready,
    board: createEmptyBoard(),
    activePiece: null,
    lineClear: null,
    upcomingPieces,
    heldPiece: null,
    isHoldAvailable: true,
    bag,
    score: 0,
    level: STARTING_LEVEL,
    totalLinesCleared: 0,
    isSoftDropActive: false,
    gravityElapsedMilliseconds: 0,
    lockDelayElapsedMilliseconds: 0,
    lockResetCount: 0,
    lowestRowReached: 0,
    events: NO_EVENTS,
  };
};

/**
 * The whole game as a pure function.
 *
 * @returns The next state, or the identical `state` object when the action changes nothing
 *   (for example a `Tick` while paused), so subscribers can skip work by comparing references.
 * @example
 * const next = reduceGame(state, { type: GameActionType.Tick, elapsedMilliseconds: 16 });
 * if (next !== state) redraw(next);
 */
export const reduceGame = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case GameActionType.Start:
      return state.status === GameStatus.Ready
        ? spawnNextPiece({ ...state, status: GameStatus.Playing }, NO_EVENTS)
        : state;
    case GameActionType.TogglePause:
      return togglePause(state);
    case GameActionType.SetSoftDrop:
      return setSoftDrop(state, action.isActive);
    case GameActionType.Tick:
      return tick(state, action.elapsedMilliseconds);
    case GameActionType.Move:
      return move(state, action.direction);
    case GameActionType.Rotate:
      return rotate(state, action.rotationDirection);
    case GameActionType.HardDrop:
      return hardDrop(state);
    case GameActionType.Hold:
      return hold(state);
  }
};

/** @returns Where `piece` would land if hard-dropped. Drawn as the ghost piece. */
export const getGhostPiece = (board: Board, piece: ActivePiece): ActivePiece => {
  let landed = piece;
  for (;;) {
    const lower = moveBy(landed, 1, 0);
    if (collides(board, lower)) {
      return landed;
    }
    landed = lower;
  }
};

const moveBy = (piece: ActivePiece, rowOffset: number, columnOffset: number): ActivePiece => {
  return {
    ...piece,
    position: { row: piece.position.row + rowOffset, column: piece.position.column + columnOffset },
  };
};

const isGrounded = (board: Board, piece: ActivePiece): boolean => {
  return collides(board, moveBy(piece, 1, 0));
};

/** @returns The active piece while `Playing`, otherwise `null` so input is ignored. */
const getControllablePiece = (state: GameState): ActivePiece | null => {
  return state.status === GameStatus.Playing ? state.activePiece : null;
};

const togglePause = (state: GameState): GameState => {
  switch (state.status) {
    case GameStatus.Playing:
      return { ...state, status: GameStatus.Paused, isSoftDropActive: false, events: NO_EVENTS };
    case GameStatus.Paused:
      return { ...state, status: GameStatus.Playing, events: NO_EVENTS };
    case GameStatus.Ready:
    case GameStatus.GameOver:
      return state;
  }
};

/**
 * Turns soft drop on or off. Either way the gravity timer restarts, so time banked at one speed
 * is never spent at the other. Ignored once the game is over.
 */
const setSoftDrop = (state: GameState, isActive: boolean): GameState => {
  if (state.isSoftDropActive === isActive || state.status === GameStatus.GameOver) {
    return state;
  }
  return {
    ...state,
    isSoftDropActive: isActive,
    gravityElapsedMilliseconds: 0,
    events: NO_EVENTS,
  };
};

const tick = (state: GameState, elapsedMilliseconds: number): GameState => {
  if (state.lineClear !== null && state.status === GameStatus.Playing && elapsedMilliseconds > 0) {
    return advanceLineClear(state, state.lineClear, elapsedMilliseconds);
  }
  const piece = getControllablePiece(state);
  if (piece === null || elapsedMilliseconds <= 0) {
    return state;
  }

  if (isGrounded(state.board, piece)) {
    const lockDelayElapsedMilliseconds = state.lockDelayElapsedMilliseconds + elapsedMilliseconds;
    if (lockDelayElapsedMilliseconds >= LOCK_DELAY_MILLISECONDS) {
      return lockActivePiece(state, NO_EVENTS);
    }
    return {
      ...state,
      lockDelayElapsedMilliseconds,
      gravityElapsedMilliseconds: 0,
      events: NO_EVENTS,
    };
  }

  const speedMultiplier = state.isSoftDropActive ? DEFAULT_HANDLING.softDropFactor : 1;
  const intervalMilliseconds = gravityIntervalMilliseconds(state.level) / speedMultiplier;
  let gravityElapsedMilliseconds = state.gravityElapsedMilliseconds + elapsedMilliseconds;
  let fallingPiece = piece;
  let rowsFallen = 0;
  while (gravityElapsedMilliseconds >= intervalMilliseconds) {
    const lower = moveBy(fallingPiece, 1, 0);
    if (collides(state.board, lower)) {
      gravityElapsedMilliseconds = 0;
      break;
    }
    fallingPiece = lower;
    rowsFallen += 1;
    gravityElapsedMilliseconds -= intervalMilliseconds;
  }

  const softDropPoints = state.isSoftDropActive ? rowsFallen * SOFT_DROP_POINTS_PER_ROW : 0;
  return trackLowestRow({
    ...state,
    activePiece: fallingPiece,
    score: state.score + softDropPoints,
    gravityElapsedMilliseconds,
    lockDelayElapsedMilliseconds: 0,
    events: NO_EVENTS,
  });
};

const move = (state: GameState, direction: HorizontalDirection): GameState => {
  const piece = getControllablePiece(state);
  if (piece === null) {
    return state;
  }
  const columnOffset = direction === HorizontalDirection.Left ? -1 : 1;
  const moved = moveBy(piece, 0, columnOffset);
  if (collides(state.board, moved)) {
    return state;
  }
  return applyPlayerMovement(state, piece, moved, NO_EVENTS);
};

const rotate = (state: GameState, rotationDirection: RotationDirection): GameState => {
  const piece = getControllablePiece(state);
  if (piece === null) {
    return state;
  }
  const result = tryRotate(state.board, piece, rotationDirection);
  if (result === null) {
    return state;
  }
  const events: readonly GameEvent[] = isKicked(result.kickOffset)
    ? [{ type: GameEventType.WallKick, kickOffset: result.kickOffset }]
    : NO_EVENTS;
  return applyPlayerMovement(state, piece, result.piece, events);
};

const hardDrop = (state: GameState): GameState => {
  const piece = getControllablePiece(state);
  if (piece === null) {
    return state;
  }
  const landed = getGhostPiece(state.board, piece);
  const rowsDropped = landed.position.row - piece.position.row;
  return lockActivePiece(
    {
      ...state,
      activePiece: landed,
      score: state.score + rowsDropped * HARD_DROP_POINTS_PER_ROW,
    },
    [{ type: GameEventType.HardDrop, rowsDropped }],
  );
};

/**
 * Sets the active piece aside. The piece that replaces it (the held one, or else the next in the
 * queue) spawns fresh at the top in spawn orientation, exactly as a newly dealt piece would.
 */
const hold = (state: GameState): GameState => {
  const piece = getControllablePiece(state);
  if (piece === null || !state.isHoldAvailable) {
    return state;
  }
  const events: readonly GameEvent[] = [
    { type: GameEventType.PieceHeld, tetromino: piece.tetromino },
  ];
  const holding: GameState = {
    ...state,
    activePiece: null,
    heldPiece: piece.tetromino,
    isHoldAvailable: false,
  };
  return state.heldPiece === null
    ? spawnNextPiece(holding, events)
    : spawnPiece(holding, state.heldPiece, events);
};

/**
 * Applies a successful move or rotation. While the piece rests on the stack, each one restarts
 * the lock delay, up to {@link MAXIMUM_LOCK_RESETS} times (guideline "extended placement").
 *
 * @param previousPiece - The piece before the movement; resets only count if it was grounded.
 */
const applyPlayerMovement = (
  state: GameState,
  previousPiece: ActivePiece,
  movedPiece: ActivePiece,
  events: readonly GameEvent[],
): GameState => {
  const shouldResetLockDelay =
    isGrounded(state.board, previousPiece) && state.lockResetCount < MAXIMUM_LOCK_RESETS;
  return trackLowestRow({
    ...state,
    activePiece: movedPiece,
    lockDelayElapsedMilliseconds: shouldResetLockDelay ? 0 : state.lockDelayElapsedMilliseconds,
    lockResetCount: shouldResetLockDelay ? state.lockResetCount + 1 : state.lockResetCount,
    events,
  });
};

/** Reaching a new lowest row gives the piece a fresh set of lock-delay resets. */
const trackLowestRow = (state: GameState): GameState => {
  const row = state.activePiece?.position.row;
  if (row === undefined || row <= state.lowestRowReached) {
    return state;
  }
  return { ...state, lowestRowReached: row, lockResetCount: 0, lockDelayElapsedMilliseconds: 0 };
};

/**
 * Locks the active piece into the board and scores any lines it completes. Without full rows the
 * next piece spawns at once; with them the line-clear pause starts, and the rows stay on the
 * board until it ends.
 *
 * Ends the game on a guideline "lock out": the piece came to rest entirely in the hidden rows.
 *
 * @param events - Events from the action that caused the lock, emitted before `PieceLocked`.
 */
const lockActivePiece = (state: GameState, events: readonly GameEvent[]): GameState => {
  const piece = state.activePiece;
  if (piece === null) {
    return state;
  }

  const lockEvents: GameEvent[] = [
    ...events,
    { type: GameEventType.PieceLocked, tetromino: piece.tetromino },
  ];
  const mergedBoard = mergePiece(state.board, piece);

  const isLockedAboveField = getPieceCells(piece).every((cell) => cell.row < HIDDEN_ROWS);
  if (isLockedAboveField) {
    return endGame({ ...state, board: mergedBoard, activePiece: null }, lockEvents);
  }

  const clearedRowIndexes = findCompletedRows(mergedBoard);
  const totalLinesCleared = state.totalLinesCleared + clearedRowIndexes.length;
  const level = levelForTotalLines(totalLinesCleared);
  if (clearedRowIndexes.length > 0) {
    lockEvents.push({ type: GameEventType.LinesCleared, clearedRowIndexes });
  }
  if (level > state.level) {
    lockEvents.push({ type: GameEventType.LevelUp, level });
  }

  const locked: GameState = {
    ...state,
    board: mergedBoard,
    activePiece: null,
    isHoldAvailable: true,
    totalLinesCleared,
    level,
    score: state.score + scoreForClearedLines(clearedRowIndexes.length, state.level),
  };
  if (clearedRowIndexes.length === 0) {
    return spawnNextPiece(locked, lockEvents);
  }
  const lineClear: LineClear = {
    rowIndexes: clearedRowIndexes,
    level: state.level,
    elapsedMilliseconds: 0,
    durationMilliseconds: lineClearDurationMilliseconds(clearedRowIndexes.length, state.level),
  };
  return { ...locked, lineClear, events: lockEvents };
};

/**
 * Runs the line-clear pause. Once it is over the full rows collapse and the next piece spawns;
 * time left over from the tick is not carried into the new piece.
 */
const advanceLineClear = (
  state: GameState,
  lineClear: LineClear,
  elapsedMilliseconds: number,
): GameState => {
  const clearElapsedMilliseconds = lineClear.elapsedMilliseconds + elapsedMilliseconds;
  if (clearElapsedMilliseconds < lineClear.durationMilliseconds) {
    return {
      ...state,
      lineClear: { ...lineClear, elapsedMilliseconds: clearElapsedMilliseconds },
      events: NO_EVENTS,
    };
  }
  return spawnNextPiece(
    { ...state, board: removeRows(state.board, lineClear.rowIndexes), lineClear: null },
    NO_EVENTS,
  );
};

/**
 * Moves the first upcoming piece onto the board and deals a new one into the preview.
 *
 * @throws Error if the preview queue is empty, which would mean a broken state.
 */
const spawnNextPiece = (state: GameState, events: readonly GameEvent[]): GameState => {
  const [nextTetromino, ...remainingUpcoming] = state.upcomingPieces;
  if (nextTetromino === undefined) {
    throw new Error('The upcoming piece queue is empty');
  }
  const draw = drawFromBag(state.bag);
  return spawnPiece(
    { ...state, upcomingPieces: [...remainingUpcoming, draw.tetromino], bag: draw.bag },
    nextTetromino,
    events,
  );
};

/**
 * Puts `tetromino` at the top of the board in spawn orientation, with fresh gravity and lock
 * timers.
 *
 * Ends the game on a guideline "block out": the new piece overlaps the stack where it spawns.
 */
const spawnPiece = (
  state: GameState,
  tetromino: Tetromino,
  events: readonly GameEvent[],
): GameState => {
  const piece = createSpawnPiece(tetromino);
  const spawned: GameState = {
    ...state,
    gravityElapsedMilliseconds: 0,
    lockDelayElapsedMilliseconds: 0,
    lockResetCount: 0,
    lowestRowReached: piece.position.row,
  };

  const isBlockedAtSpawn = collides(state.board, piece);
  if (isBlockedAtSpawn) {
    return endGame({ ...spawned, activePiece: null }, events);
  }
  return { ...spawned, activePiece: piece, events };
};

const endGame = (state: GameState, events: readonly GameEvent[]): GameState => {
  return {
    ...state,
    status: GameStatus.GameOver,
    isSoftDropActive: false,
    events: [...events, { type: GameEventType.GameOver }],
  };
};
