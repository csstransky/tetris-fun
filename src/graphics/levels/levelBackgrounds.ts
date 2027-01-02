import type { Background } from '@/graphics/backgrounds/Background.ts';
import { FALL } from '@/graphics/backgrounds/fall.ts';
import { SPRING } from '@/graphics/backgrounds/spring.ts';
import { SUMMER } from '@/graphics/backgrounds/summer.ts';
import { WINTER } from '@/graphics/backgrounds/winter.ts';
import { entryForLevel } from '@/graphics/levels/entryForLevel.ts';

/**
 * One background per level, from level 1, chosen apart from the level's line-clear theme. To match
 * a background to each theme, give this list as many entries as `LINE_CLEAR_THEMES`.
 */
export const LEVEL_BACKGROUNDS: readonly [Background, ...Background[]] = [
  SPRING,
  SPRING,
  SUMMER,
  SUMMER,
  FALL,
  FALL,
  WINTER,
  WINTER,
];

/**
 * @returns The background of a level, starting over after the last one. Always the same object for
 *   the same level, so it is safe to return from a selector.
 */
export const backgroundForLevel = (level: number): Background =>
  entryForLevel(LEVEL_BACKGROUNDS, level);
