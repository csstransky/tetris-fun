/**
 * Public API of the game engine. Code outside `engine/` imports from here only.
 *
 * @packageDocumentation
 */
export * from './types.ts';
export * from './constants.ts';
export { createGame, reduceGame, getGhostPiece } from './game.ts';
export { getCell } from './board.ts';
export { getPieceCells, getShapeCells } from './tetrominoes.ts';
