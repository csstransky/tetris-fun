import { GameStatus } from '@/engine/index.ts';
import type { GameState } from '@/engine/index.ts';
import { powerForLineCount, shakeOffset } from '@/graphics/effects/impact.ts';
import type { EffectSettings } from '@/render/Renderer.ts';

/**
 * How far the whole board, frame included, is knocked sideways at this moment of the game. It
 * rests while the game is paused, so the pause screen lines up with it.
 *
 * @returns An offset in whole art pixels, positive to the right.
 */
export const boardShakeOffset = (
  { lineClear, status }: Pick<GameState, 'lineClear' | 'status'>,
  { screenShake }: Pick<EffectSettings, 'screenShake'>,
): number =>
  lineClear === null || status !== GameStatus.Playing || !screenShake
    ? 0
    : shakeOffset(
        powerForLineCount(lineClear.rowIndexes.length),
        lineClear.elapsedMilliseconds / lineClear.durationMilliseconds,
      );
