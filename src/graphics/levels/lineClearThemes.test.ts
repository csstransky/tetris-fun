import { describe, expect, it } from 'vitest';
import type { GameState, LineClear } from '@/engine/index.ts';
import { commandBounds, isInsideWell } from '@/graphics/effects/DrawCommand.ts';
import { EFFECT_END_PROGRESS } from '@/graphics/effects/impact.ts';
import type { LineClearPower, LineClearScene } from '@/graphics/effects/LineClearEffect.ts';
import { brightnessRise } from '@/graphics/effects/testBrightness.ts';
import { PROGRESS_SAMPLES, sampleScene } from '@/graphics/effects/testScenes.ts';
import { displayedLevel } from '@/graphics/levels/displayedLevel.ts';
import { LINE_CLEAR_THEMES, lineClearThemeForLevel } from '@/graphics/levels/lineClearThemes.ts';
import type { LineClearTheme } from '@/graphics/levels/lineClearThemes.ts';

/** Keeps every frame cheap to draw, even for a Tetris. */
const MAXIMUM_COMMANDS = 800;

/**
 * The most an effect may brighten the cleared rows without counting as a flash, in WCAG relative
 * luminance. The katana's thin streaks reach 0.16; the effects that flash reach 0.37 and up.
 */
const FLASH_THRESHOLD = 0.2;

const POWERS = [1, 2, 3, 4] as const;

/** One moment of a clear in the theme's own colors. */
const themedScene = (
  { art }: LineClearTheme,
  power: LineClearPower,
  progress: number,
): LineClearScene => sampleScene(power, progress, 7, art);

const brightestRise = (theme: LineClearTheme, allowsFlashes: boolean): number =>
  Math.max(
    ...([1, 4] as const).flatMap((power) =>
      PROGRESS_SAMPLES.map((progress) =>
        brightnessRise(theme.effect, { ...themedScene(theme, power, progress), allowsFlashes }),
      ),
    ),
  );

/** Total area drawn across the whole effect: a rough measure of how big it looks. */
const drawnArea = (theme: LineClearTheme, power: 1 | 4): number =>
  PROGRESS_SAMPLES.flatMap((progress) =>
    theme.effect.commands(themedScene(theme, power, progress)),
  ).reduce((area, command) => {
    const { width, height } = commandBounds(command);
    return area + width * height * (command.coverage ?? 1);
  }, 0);

describe('lineClearThemeForLevel', () => {
  it.each([
    [1, 'center-wipe', 'classic'],
    [2, 'shatter', 'stained-glass'],
    [3, 'katana-slash', 'edo'],
    [4, 'smoke-puff', 'smoke'],
    [5, 'fade', 'pastel'],
    [6, 'flame-burst', 'fire'],
    [7, 'dust', 'treasure'],
    [8, 'orb-burst', 'robot'],
    [9, 'light-burst', 'space'],
    [10, 'center-wipe', 'classic'],
    [11, 'shatter', 'stained-glass'],
  ])('plays level %i with the %s effect in the %s palette', (level, effectId, paletteId) => {
    const theme = lineClearThemeForLevel(level);
    expect(theme.effect.id).toBe(effectId);
    expect(theme.art.palette.id).toBe(paletteId);
  });

  it('returns the same object every time, as selectors need', () => {
    expect(lineClearThemeForLevel(3)).toBe(lineClearThemeForLevel(3));
  });
});

describe('displayedLevel', () => {
  const lineClear: LineClear = {
    rowIndexes: [39],
    level: 1,
    elapsedMilliseconds: 0,
    durationMilliseconds: 190,
  };
  const levelTwo: Pick<GameState, 'level' | 'lineClear'> = { level: 2, lineClear: null };

  it('stays on the old level until the clear that levels up is over', () => {
    expect(displayedLevel({ ...levelTwo, lineClear })).toBe(1);
    expect(displayedLevel(levelTwo)).toBe(2);
  });
});

const themesByName = LINE_CLEAR_THEMES.map((theme) => [theme.effect.name, theme] as const);

describe.each(themesByName)('%s in its own palette', (_name, theme) => {
  const { effect } = theme;

  it('draws nothing from the end of the follow-through on, so nothing lingers', () => {
    for (const progress of PROGRESS_SAMPLES.filter((sample) => sample >= EFFECT_END_PROGRESS)) {
      for (const power of POWERS) {
        expect(effect.commands(themedScene(theme, power, progress))).toEqual([]);
      }
    }
  });

  it('draws something at the contact, so the hit is visible straight away', () => {
    expect(effect.commands(themedScene(theme, 1, 0)).length).toBeGreaterThan(0);
  });

  it('stays inside the well and within the command budget at every power', () => {
    for (const progress of PROGRESS_SAMPLES) {
      for (const power of POWERS) {
        const commands = effect.commands(themedScene(theme, power, progress));
        expect(commands.length).toBeLessThanOrEqual(MAXIMUM_COMMANDS);
        expect(commands.every(isInsideWell)).toBe(true);
      }
    }
  });

  it('gives the same frame for the same moment', () => {
    expect(effect.commands(themedScene(theme, 3, 0.5))).toEqual(
      effect.commands(themedScene(theme, 3, 0.5)),
    );
  });

  it('hits harder on a Tetris than on a single', () => {
    expect(drawnArea(theme, 4)).toBeGreaterThan(drawnArea(theme, 1));
  });
});

describe('with flashes off', () => {
  it.each(themesByName.filter(([, theme]) => theme.effect.canPlayWithoutFlashes))(
    '%s never lights the rows up',
    (_name, theme) => {
      expect(brightestRise(theme, false)).toBeLessThan(FLASH_THRESHOLD);
    },
  );

  it('only leaves out effects that really flash', () => {
    const leftOut = LINE_CLEAR_THEMES.filter((theme) => !theme.effect.canPlayWithoutFlashes);
    expect(leftOut.map((theme) => theme.effect.id)).toEqual(['light-burst']);
    for (const theme of leftOut) {
      expect(brightestRise(theme, true)).toBeGreaterThan(FLASH_THRESHOLD);
    }
  });
});
