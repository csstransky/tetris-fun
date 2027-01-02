import type { GameState } from '@/engine/index.ts';

/**
 * The level whose look is on screen. A clear that levels up plays out in the look it started in,
 * and the new level's look arrives with the next piece.
 */
export const displayedLevel = (state: Pick<GameState, 'level' | 'lineClear'>): number =>
  state.lineClear?.level ?? state.level;
