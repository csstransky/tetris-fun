import { describe, expect, it } from 'vitest';
import { lineClearDurationMilliseconds } from '@/engine/index.ts';
import { advanceGame, createClearingGame } from '@gallery/effects/effectGallerySample.ts';

describe('createClearingGame', () => {
  it.each([1, 2, 3, 4])('starts a real clear of %i lines', (lineCount) => {
    const game = createClearingGame(lineCount, 10);
    expect(game.lineClear?.rowIndexes).toHaveLength(lineCount);
    expect(game.lineClear?.durationMilliseconds).toBe(lineClearDurationMilliseconds(lineCount, 10));
  });

  it('plays through to the collapsed board', () => {
    const game = createClearingGame(4, 1);
    expect(advanceGame(game, 0)).toBe(game);
    expect(advanceGame(game, 1000).lineClear).toBeNull();
  });
});
