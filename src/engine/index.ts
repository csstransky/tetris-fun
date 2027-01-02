/**
 * Public API of the game engine. Code outside `engine/` imports from here only (enforced by
 * ESLint).
 *
 * @packageDocumentation
 */
export * from '@/engine/types.ts';
export * from '@/engine/constants.ts';
export { createGame, reduceGame, getGhostPiece } from '@/engine/game.ts';
export { getCell } from '@/engine/board.ts';
export { lineClearDurationMilliseconds } from '@/engine/scoring.ts';
export { getPieceCells, getShapeCells } from '@/engine/tetrominoes.ts';
