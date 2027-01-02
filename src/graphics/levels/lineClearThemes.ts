import { createBlockArt } from '@/graphics/BlockArt.ts';
import type { BlockArt } from '@/graphics/BlockArt.ts';
import { centerWipe } from '@/graphics/effects/centerWipe.ts';
import { dissolve } from '@/graphics/effects/dissolve.ts';
import { fade } from '@/graphics/effects/fade.ts';
import { flameBurst } from '@/graphics/effects/flameBurst.ts';
import { katanaSlash } from '@/graphics/effects/katanaSlash.ts';
import { lightBurst } from '@/graphics/effects/lightBurst.ts';
import type { LineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import { orbBurst } from '@/graphics/effects/orbBurst.ts';
import { shatter } from '@/graphics/effects/shatter.ts';
import { smokePuff } from '@/graphics/effects/smokePuff.ts';
import { entryForLevel } from '@/graphics/levels/entryForLevel.ts';
import type { BlockPalette } from '@/graphics/palettes/BlockPalette.ts';
import { CLASSIC_PALETTE } from '@/graphics/palettes/classic.ts';
import { EDO_PALETTE } from '@/graphics/palettes/edo.ts';
import { FIRE_PALETTE } from '@/graphics/palettes/fire.ts';
import { PASTEL_PALETTE } from '@/graphics/palettes/pastel.ts';
import { ROBOT_PALETTE } from '@/graphics/palettes/robot.ts';
import { SMOKE_PALETTE } from '@/graphics/palettes/smoke.ts';
import { SPACE_PALETTE } from '@/graphics/palettes/space.ts';
import { STAINED_GLASS_PALETTE } from '@/graphics/palettes/stainedGlass.ts';
import { TREASURE_PALETTE } from '@/graphics/palettes/treasure.ts';

/** How the board looks at one level: its colors, and the effect its line clears play. */
export interface LineClearTheme {
  readonly effect: LineClearEffect;
  readonly art: BlockArt;
}

const defineTheme = (effect: LineClearEffect, palette: BlockPalette): LineClearTheme => ({
  effect,
  art: createBlockArt(palette),
});

/** One theme per level, from level 1. The order is picked by hand; rearrange it freely. */
export const LINE_CLEAR_THEMES: readonly [LineClearTheme, ...LineClearTheme[]] = [
  defineTheme(centerWipe, CLASSIC_PALETTE),
  defineTheme(shatter, STAINED_GLASS_PALETTE),
  defineTheme(katanaSlash, EDO_PALETTE),
  defineTheme(dissolve, TREASURE_PALETTE),
  defineTheme(fade, PASTEL_PALETTE),
  defineTheme(flameBurst, FIRE_PALETTE),
  defineTheme(smokePuff, SMOKE_PALETTE),
  defineTheme(orbBurst, ROBOT_PALETTE),
  defineTheme(lightBurst, SPACE_PALETTE),
];

/**
 * @returns The theme of a level, starting over after the last one. Always the same object for the
 *   same level, so it is safe to return from a selector.
 */
export const lineClearThemeForLevel = (level: number): LineClearTheme =>
  entryForLevel(LINE_CLEAR_THEMES, level);
