import { useEffect } from 'react';
import type { BlockArt } from '@/graphics/BlockArt.ts';
import type { Background } from '@/graphics/backgrounds/Background.ts';
import { displayedLevel } from '@/graphics/levels/displayedLevel.ts';
import { LEVEL_BACKGROUNDS, backgroundForLevel } from '@/graphics/levels/levelBackgrounds.ts';
import { lineClearThemeForLevel } from '@/graphics/levels/lineClearThemes.ts';
import { useGameSelector } from '@/hooks/useGame.ts';
import { installBackground, preloadBackground } from '@/render/installBackground.ts';
import type { GameController } from '@/runtime/GameController.ts';

/** @returns The block sprites of the level on screen, for drawing pieces outside the board. */
export const useLevelBlocks = (controller: GameController): BlockArt['blocks'] =>
  useGameSelector(controller, (state) => lineClearThemeForLevel(displayedLevel(state)).art.blocks);

/**
 * Puts a background behind the page, and swaps it once the new images are ready to show, so the
 * page never goes blank.
 */
export const useInstalledBackground = (background: Background): void => {
  useEffect(() => {
    let isCurrent = true;
    const install = (): void => {
      if (isCurrent) {
        installBackground(document.documentElement, background);
      }
    };
    void preloadBackground(background).then(install, install);
    return () => {
      isCurrent = false;
    };
  }, [background]);
};

/**
 * Keeps the background of the level on screen behind the page. Every background is painted up
 * front, while the start screen shows, so a level up never makes play stutter.
 *
 * @returns The background on screen.
 */
export const useLevelBackground = (controller: GameController): Background => {
  const background = useGameSelector(controller, (state) =>
    backgroundForLevel(displayedLevel(state)),
  );
  useInstalledBackground(background);

  useEffect(() => {
    void Promise.allSettled([...new Set(LEVEL_BACKGROUNDS)].map(preloadBackground));
  }, []);

  return background;
};
