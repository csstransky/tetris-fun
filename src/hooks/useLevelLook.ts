import type { BlockArt } from '@/graphics/BlockArt.ts';
import { displayedLevel } from '@/graphics/levels/displayedLevel.ts';
import { lineClearThemeForLevel } from '@/graphics/levels/lineClearThemes.ts';
import { useGameSelector } from '@/hooks/useGame.ts';
import type { GameController } from '@/runtime/GameController.ts';

/** @returns The block sprites of the level on screen, for drawing pieces outside the board. */
export const useLevelBlocks = (controller: GameController): BlockArt['blocks'] =>
  useGameSelector(controller, (state) => lineClearThemeForLevel(displayedLevel(state)).art.blocks);
