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
 * The four Super Rotation System orientations. Values are the number of clockwise
 * quarter turns away from the spawn orientation.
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
/** Rows from top (index 0, inside the hidden buffer) to bottom. */
export type Board = readonly BoardRow[];

export interface Position {
  readonly row: number;
  readonly column: number;
}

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

export interface SevenBag {
  /** Pieces left in the current bag, drawn from the front. */
  readonly remaining: readonly Tetromino[];
  /** State of the seeded random number generator used to shuffle the next bag. */
  readonly randomSeed: number;
}

/** Tunable timings for how held inputs behave. */
export interface HandlingSettings {
  /** Delay before a held left/right key starts repeating. */
  readonly delayedAutoShiftMilliseconds: number;
  /** Interval between repeats once a held left/right key is repeating. 0 = slide to the wall. */
  readonly autoRepeatRateMilliseconds: number;
  /** How many times faster than gravity the piece falls while soft drop is held. */
  readonly softDropFactor: number;
}

export const GameEventType = {
  WallKick: 'wallKick',
  HardDrop: 'hardDrop',
  PieceLocked: 'pieceLocked',
  LinesCleared: 'linesCleared',
  LevelUp: 'levelUp',
  GameOver: 'gameOver',
} as const;
export type GameEventType = (typeof GameEventType)[keyof typeof GameEventType];

/** Something noteworthy that happened during an action, for effects and audio to react to. */
export type GameEvent =
  | { readonly type: typeof GameEventType.WallKick; readonly kickOffset: Offset }
  | { readonly type: typeof GameEventType.HardDrop; readonly rowsDropped: number }
  | { readonly type: typeof GameEventType.PieceLocked; readonly tetromino: Tetromino }
  | {
      readonly type: typeof GameEventType.LinesCleared;
      readonly clearedRowIndexes: readonly number[];
    }
  | { readonly type: typeof GameEventType.LevelUp; readonly level: number }
  | { readonly type: typeof GameEventType.GameOver };

export interface GameState {
  readonly status: GameStatus;
  readonly board: Board;
  readonly activePiece: ActivePiece | null;
  /** The next pieces to spawn, soonest first. */
  readonly upcomingPieces: readonly Tetromino[];
  readonly bag: SevenBag;
  readonly score: number;
  readonly level: number;
  readonly totalLinesCleared: number;
  readonly isSoftDropActive: boolean;
  /** Time accumulated towards the next gravity step. */
  readonly gravityElapsedMilliseconds: number;
  /** Time the active piece has spent resting on the stack or floor. */
  readonly lockDelayElapsedMilliseconds: number;
  /** Lock-delay resets used by the active piece since it last reached a new lowest row. */
  readonly lockResetCount: number;
  /** The lowest row the active piece's bounding box has reached. */
  readonly lowestRowReached: number;
  /** Events produced by the action that created this state. */
  readonly events: readonly GameEvent[];
}

export const GameActionType = {
  Start: 'start',
  Tick: 'tick',
  Move: 'move',
  Rotate: 'rotate',
  SetSoftDrop: 'setSoftDrop',
  HardDrop: 'hardDrop',
  TogglePause: 'togglePause',
} as const;
export type GameActionType = (typeof GameActionType)[keyof typeof GameActionType];

export type GameAction =
  | { readonly type: typeof GameActionType.Start }
  | { readonly type: typeof GameActionType.Tick; readonly elapsedMilliseconds: number }
  | { readonly type: typeof GameActionType.Move; readonly direction: HorizontalDirection }
  | { readonly type: typeof GameActionType.Rotate; readonly rotationDirection: RotationDirection }
  | { readonly type: typeof GameActionType.SetSoftDrop; readonly isActive: boolean }
  | { readonly type: typeof GameActionType.HardDrop }
  | { readonly type: typeof GameActionType.TogglePause };
