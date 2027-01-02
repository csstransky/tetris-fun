/** The seven tetromino kinds, named by the letter they resemble. */
export const Tetromino = {
  I: 'I',
  O: 'O',
  T: 'T',
  S: 'S',
  Z: 'Z',
  J: 'J',
  L: 'L',
} as const;
export type Tetromino = (typeof Tetromino)[keyof typeof Tetromino];

/**
 * The four Super Rotation System orientations, named as in the guideline kick tables
 * (0, R, 2, L).
 *
 * Each value is the number of clockwise quarter turns away from the spawn orientation, so
 * `(rotation + 1) % 4` is one turn clockwise.
 */
export const RotationState = {
  Spawn: 0,
  Right: 1,
  Reverse: 2,
  Left: 3,
} as const;
export type RotationState = (typeof RotationState)[keyof typeof RotationState];

export const RotationDirection = {
  Clockwise: 'clockwise',
  CounterClockwise: 'counterClockwise',
} as const;
export type RotationDirection = (typeof RotationDirection)[keyof typeof RotationDirection];

export const HorizontalDirection = {
  Left: 'left',
  Right: 'right',
} as const;
export type HorizontalDirection = (typeof HorizontalDirection)[keyof typeof HorizontalDirection];

/**
 * Where a game is in its lifecycle.
 *
 * `Ready` → `Playing` ⇄ `Paused`, and `Playing` → `GameOver`. A finished game is never
 * reused: the controller creates a fresh one to restart.
 */
export const GameStatus = {
  Ready: 'ready',
  Playing: 'playing',
  Paused: 'paused',
  GameOver: 'gameOver',
} as const;
export type GameStatus = (typeof GameStatus)[keyof typeof GameStatus];

/** A board cell is empty (`null`) or holds the kind of tetromino that locked there. */
export type Cell = Tetromino | null;
export type BoardRow = readonly Cell[];

/**
 * The playfield: `TOTAL_ROWS` rows of `BOARD_COLUMNS` cells.
 *
 * Row 0 is the top of the hidden spawn buffer; the first `HIDDEN_ROWS` rows are never drawn.
 * Read cells with `getCell`, which handles out-of-range positions.
 */
export type Board = readonly BoardRow[];

/** A board coordinate. Rows grow downward from the top of the hidden buffer. */
export interface Position {
  readonly row: number;
  readonly column: number;
}

/** A relative move on the board. A positive `rowOffset` moves down. */
export interface Offset {
  readonly rowOffset: number;
  readonly columnOffset: number;
}

/** The falling piece. `position` is the top-left corner of its bounding box on the board. */
export interface ActivePiece {
  readonly tetromino: Tetromino;
  readonly rotation: RotationState;
  readonly position: Position;
}

/** A shuffled set of all seven tetrominoes, dealt one at a time and refilled when empty. */
export interface SevenBag {
  /** Pieces left in the current bag, drawn from the front. */
  readonly remaining: readonly Tetromino[];
  /** State of the seeded random number generator used to shuffle the next bag. */
  readonly randomSeed: number;
}

/** Tunable timings for how held inputs behave. */
export interface HandlingSettings {
  /** Delay before a held left/right key starts repeating ("DAS"). */
  readonly delayedAutoShiftMilliseconds: number;
  /** Interval between repeats once a held key is repeating ("ARR"). `0` slides to the wall. */
  readonly autoRepeatRateMilliseconds: number;
  /** How many times faster than gravity the piece falls while soft drop is held. */
  readonly softDropFactor: number;
}

export const GameEventType = {
  WallKick: 'wallKick',
  HardDrop: 'hardDrop',
  PieceLocked: 'pieceLocked',
  PieceHeld: 'pieceHeld',
  LinesCleared: 'linesCleared',
  LevelUp: 'levelUp',
  GameOver: 'gameOver',
} as const;
export type GameEventType = (typeof GameEventType)[keyof typeof GameEventType];

/**
 * Something noteworthy that happened during an action, for effects and audio to react to.
 * Read them from {@link GameState.events}; they last only until the next state change.
 */
export type GameEvent =
  | { readonly type: typeof GameEventType.WallKick; readonly kickOffset: Offset }
  | { readonly type: typeof GameEventType.HardDrop; readonly rowsDropped: number }
  | { readonly type: typeof GameEventType.PieceLocked; readonly tetromino: Tetromino }
  /** `tetromino` is the piece that went into the hold slot. */
  | { readonly type: typeof GameEventType.PieceHeld; readonly tetromino: Tetromino }
  | {
      readonly type: typeof GameEventType.LinesCleared;
      /** Row indexes as they were before the rows above collapsed into the gap. */
      readonly clearedRowIndexes: readonly number[];
    }
  | { readonly type: typeof GameEventType.LevelUp; readonly level: number }
  | { readonly type: typeof GameEventType.GameOver };

/**
 * Full rows waiting to disappear: the line-clear pause. While it lasts nothing moves and no
 * piece is in play; the rows collapse and the next piece spawns once `elapsedMilliseconds`
 * reaches `durationMilliseconds`.
 */
export interface LineClear {
  /** Full rows still on the board, top to bottom. */
  readonly rowIndexes: readonly number[];
  /**
   * The level the lines were cleared on. `GameState.level` moves up as soon as the lines count, so
   * it is already one higher during a clear that levels up.
   */
  readonly level: number;
  readonly elapsedMilliseconds: number;
  readonly durationMilliseconds: number;
}

/**
 * A complete, immutable snapshot of one game. Created by `createGame` and advanced only by
 * `reduceGame`.
 */
export interface GameState {
  /** The seed the game was created with. Different for every game, and fixed throughout it. */
  readonly seed: number;
  readonly status: GameStatus;
  readonly board: Board;
  /** `null` before the first spawn and after game over. */
  readonly activePiece: ActivePiece | null;
  /** Set during the pause after a line clear, otherwise `null`. */
  readonly lineClear: LineClear | null;
  /** The next pieces to spawn, soonest first. Always `NEXT_PREVIEW_COUNT` long. */
  readonly upcomingPieces: readonly Tetromino[];
  /** The piece set aside with `Hold`, or `null` until the first hold. */
  readonly heldPiece: Tetromino | null;
  /** `false` once the active piece came from a hold; it turns `true` again when a piece locks. */
  readonly isHoldAvailable: boolean;
  readonly bag: SevenBag;
  readonly score: number;
  readonly level: number;
  readonly totalLinesCleared: number;
  readonly isSoftDropActive: boolean;
  /** Time accumulated toward the next gravity step. */
  readonly gravityElapsedMilliseconds: number;
  /** Time the active piece has spent resting on the stack or floor. */
  readonly lockDelayElapsedMilliseconds: number;
  /** Lock-delay resets used by the active piece since it last reached a new lowest row. */
  readonly lockResetCount: number;
  /** The lowest row the active piece's bounding box has reached. */
  readonly lowestRowReached: number;
  /** Events produced by the action that created this state. Empty for most ticks. */
  readonly events: readonly GameEvent[];
}

export const GameActionType = {
  Start: 'start',
  Tick: 'tick',
  Move: 'move',
  Rotate: 'rotate',
  SetSoftDrop: 'setSoftDrop',
  HardDrop: 'hardDrop',
  Hold: 'hold',
  TogglePause: 'togglePause',
} as const;
export type GameActionType = (typeof GameActionType)[keyof typeof GameActionType];

/**
 * Everything that can change a game, passed to `reduceGame`. Actions that do not apply to the
 * current status (moving while paused, starting twice) are ignored.
 */
export type GameAction =
  /** Spawns the first piece. Only applies to a `Ready` game. */
  | { readonly type: typeof GameActionType.Start }
  /** Advances gravity and lock delay. Time enters the engine only through this action. */
  | { readonly type: typeof GameActionType.Tick; readonly elapsedMilliseconds: number }
  | { readonly type: typeof GameActionType.Move; readonly direction: HorizontalDirection }
  | { readonly type: typeof GameActionType.Rotate; readonly rotationDirection: RotationDirection }
  | { readonly type: typeof GameActionType.SetSoftDrop; readonly isActive: boolean }
  | { readonly type: typeof GameActionType.HardDrop }
  /**
   * Swaps the active piece with the held one, or sets it aside and spawns the next piece when
   * nothing is held. Allowed once per piece: ignored until the next piece locks.
   */
  | { readonly type: typeof GameActionType.Hold }
  | { readonly type: typeof GameActionType.TogglePause };
