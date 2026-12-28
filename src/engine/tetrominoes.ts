import { BOARD_COLUMNS, SPAWN_ROW } from '@/engine/constants.ts';
import { RotationState, Tetromino } from '@/engine/types.ts';
import type { ActivePiece, Position } from '@/engine/types.ts';

export const ALL_TETROMINOES: readonly Tetromino[] = Object.values(Tetromino);

interface ShapeDefinition {
  /** Width and height of the square bounding box the piece rotates within. */
  readonly boundingBoxSize: number;
  /** Occupied cells in the spawn orientation, relative to the bounding box's top-left corner. */
  readonly spawnCells: readonly Position[];
}

const SHAPE_DEFINITIONS: Readonly<Record<Tetromino, ShapeDefinition>> = {
  I: {
    boundingBoxSize: 4,
    spawnCells: [
      { row: 1, column: 0 },
      { row: 1, column: 1 },
      { row: 1, column: 2 },
      { row: 1, column: 3 },
    ],
  },
  O: {
    boundingBoxSize: 2,
    spawnCells: [
      { row: 0, column: 0 },
      { row: 0, column: 1 },
      { row: 1, column: 0 },
      { row: 1, column: 1 },
    ],
  },
  T: {
    boundingBoxSize: 3,
    spawnCells: [
      { row: 0, column: 1 },
      { row: 1, column: 0 },
      { row: 1, column: 1 },
      { row: 1, column: 2 },
    ],
  },
  S: {
    boundingBoxSize: 3,
    spawnCells: [
      { row: 0, column: 1 },
      { row: 0, column: 2 },
      { row: 1, column: 0 },
      { row: 1, column: 1 },
    ],
  },
  Z: {
    boundingBoxSize: 3,
    spawnCells: [
      { row: 0, column: 0 },
      { row: 0, column: 1 },
      { row: 1, column: 1 },
      { row: 1, column: 2 },
    ],
  },
  J: {
    boundingBoxSize: 3,
    spawnCells: [
      { row: 0, column: 0 },
      { row: 1, column: 0 },
      { row: 1, column: 1 },
      { row: 1, column: 2 },
    ],
  },
  L: {
    boundingBoxSize: 3,
    spawnCells: [
      { row: 0, column: 2 },
      { row: 1, column: 0 },
      { row: 1, column: 1 },
      { row: 1, column: 2 },
    ],
  },
};

const rotateCellClockwise = (cell: Position, boundingBoxSize: number): Position => {
  return { row: cell.column, column: boundingBoxSize - 1 - cell.row };
};

const rotateShapeClockwise = (
  cells: readonly Position[],
  boundingBoxSize: number,
): readonly Position[] => {
  return cells.map((cell) => rotateCellClockwise(cell, boundingBoxSize));
};

/**
 * Derives all four orientations from the spawn cells. This works because Super Rotation
 * System orientations are true rotations within the bounding box, with no offsets.
 */
const buildRotations = (
  definition: ShapeDefinition,
): Readonly<Record<RotationState, readonly Position[]>> => {
  const { spawnCells, boundingBoxSize } = definition;
  const right = rotateShapeClockwise(spawnCells, boundingBoxSize);
  const reverse = rotateShapeClockwise(right, boundingBoxSize);
  const left = rotateShapeClockwise(reverse, boundingBoxSize);
  return {
    [RotationState.Spawn]: spawnCells,
    [RotationState.Right]: right,
    [RotationState.Reverse]: reverse,
    [RotationState.Left]: left,
  };
};

const SHAPE_CELLS: Readonly<
  Record<Tetromino, Readonly<Record<RotationState, readonly Position[]>>>
> = {
  I: buildRotations(SHAPE_DEFINITIONS.I),
  O: buildRotations(SHAPE_DEFINITIONS.O),
  T: buildRotations(SHAPE_DEFINITIONS.T),
  S: buildRotations(SHAPE_DEFINITIONS.S),
  Z: buildRotations(SHAPE_DEFINITIONS.Z),
  J: buildRotations(SHAPE_DEFINITIONS.J),
  L: buildRotations(SHAPE_DEFINITIONS.L),
};

/** @returns Cells the tetromino occupies, relative to the top-left of its bounding box. */
export const getShapeCells = (
  tetromino: Tetromino,
  rotation: RotationState,
): readonly Position[] => {
  return SHAPE_CELLS[tetromino][rotation];
};

/** @returns The board positions the piece covers, which may be outside the board. */
export const getPieceCells = (piece: ActivePiece): readonly Position[] => {
  return getShapeCells(piece.tetromino, piece.rotation).map((cell) => ({
    row: piece.position.row + cell.row,
    column: piece.position.column + cell.column,
  }));
};

/**
 * @returns The piece in spawn orientation, centered (rounding left) with its bounding box at
 *   `SPAWN_ROW`. It may overlap the stack; the caller checks for block out.
 */
export const createSpawnPiece = (tetromino: Tetromino): ActivePiece => {
  const boundingBoxSize = SHAPE_DEFINITIONS[tetromino].boundingBoxSize;
  const column = Math.floor((BOARD_COLUMNS - boundingBoxSize) / 2);
  return {
    tetromino,
    rotation: RotationState.Spawn,
    position: { row: SPAWN_ROW, column },
  };
};
