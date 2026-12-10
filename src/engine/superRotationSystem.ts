import { collides } from '@/engine/board.ts';
import { RotationDirection, RotationState, Tetromino } from '@/engine/types.ts';
import type { ActivePiece, Board, Offset } from '@/engine/types.ts';

/**
 * Kick tests in the order they are tried, as (x, y) with y pointing UP. That is the notation of
 * the published guideline tables, so the tables below can be checked against them line by line.
 * {@link getKickOffsets} converts them to board offsets.
 */
type GuidelineKickTests = readonly (readonly [x: number, y: number])[];

interface KicksForState {
  readonly clockwise: GuidelineKickTests;
  readonly counterClockwise: GuidelineKickTests;
}

/** J, L, S, T and Z pieces share one table. */
// prettier-ignore
const JLSTZ_KICKS: Readonly<Record<RotationState, KicksForState>> = {
  [RotationState.Spawn]: {
    clockwise: [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]], //         0 → R
    counterClockwise: [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]], //     0 → L
  },
  [RotationState.Right]: {
    clockwise: [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]], //             R → 2
    counterClockwise: [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]], //      R → 0
  },
  [RotationState.Reverse]: {
    clockwise: [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]], //            2 → L
    counterClockwise: [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]], //  2 → R
  },
  [RotationState.Left]: {
    clockwise: [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]], //          L → 0
    counterClockwise: [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]], //   L → 2
  },
};

// prettier-ignore
const I_KICKS: Readonly<Record<RotationState, KicksForState>> = {
  [RotationState.Spawn]: {
    clockwise: [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]], //           0 → R
    counterClockwise: [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]], //    0 → L
  },
  [RotationState.Right]: {
    clockwise: [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]], //           R → 2
    counterClockwise: [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]], //    R → 0
  },
  [RotationState.Reverse]: {
    clockwise: [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]], //           2 → L
    counterClockwise: [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]], //    2 → R
  },
  [RotationState.Left]: {
    clockwise: [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]], //           L → 0
    counterClockwise: [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]], //    L → 2
  },
};

/** The O piece rotates in place and never kicks. */
const NO_KICKS: GuidelineKickTests = [[0, 0]];

/** @returns The orientation one quarter turn from `rotation` in `rotationDirection`. */
export const getNextRotationState = (
  rotation: RotationState,
  rotationDirection: RotationDirection,
): RotationState => {
  const quarterTurns = rotationDirection === RotationDirection.Clockwise ? 1 : 3;
  return ((rotation + quarterTurns) % 4) as RotationState;
};

/**
 * @returns The kick tests for rotating `piece` from its current orientation, in the order to
 *   try them, as board offsets (rows grow downward). The first is always no kick.
 */
export const getKickOffsets = (
  piece: ActivePiece,
  rotationDirection: RotationDirection,
): readonly Offset[] => {
  const tests =
    piece.tetromino === Tetromino.O
      ? NO_KICKS
      : (piece.tetromino === Tetromino.I ? I_KICKS : JLSTZ_KICKS)[piece.rotation][
          rotationDirection
        ];
  return tests.map(([x, y]) => ({ columnOffset: x, rowOffset: 0 - y }));
};

export interface RotationResult {
  readonly piece: ActivePiece;
  /** The kick that made the rotation fit; `{ 0, 0 }` means no kick was needed. */
  readonly kickOffset: Offset;
}

/**
 * Rotates a piece using the Super Rotation System: tries each kick in order and keeps the first
 * placement that does not collide.
 *
 * @returns The rotated piece and the kick used, or `null` when every kick is blocked.
 */
export const tryRotate = (
  board: Board,
  piece: ActivePiece,
  rotationDirection: RotationDirection,
): RotationResult | null => {
  const rotation = getNextRotationState(piece.rotation, rotationDirection);
  for (const kickOffset of getKickOffsets(piece, rotationDirection)) {
    const candidate: ActivePiece = {
      ...piece,
      rotation,
      position: {
        row: piece.position.row + kickOffset.rowOffset,
        column: piece.position.column + kickOffset.columnOffset,
      },
    };
    if (!collides(board, candidate)) {
      return { piece: candidate, kickOffset };
    }
  }
  return null;
};

/** @returns `true` unless the offset is (0, 0), meaning the rotation needed no kick. */
export const isKicked = (kickOffset: Offset): boolean => {
  return kickOffset.rowOffset !== 0 || kickOffset.columnOffset !== 0;
};
