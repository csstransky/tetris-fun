import { describe, expect, it } from 'vitest';
import { noise } from '@/graphics/generators.ts';
import { EFFECT_END_PROGRESS } from '@/graphics/effects/impact.ts';
import { commandBounds, isInsideWell } from '@/graphics/effects/DrawCommand.ts';
import type { LineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import { brightnessRise } from '@/graphics/effects/testBrightness.ts';
import { fade } from '@/graphics/effects/fade.ts';
import { LINE_CLEAR_EFFECTS, pickLineClearEffect } from '@/graphics/effects/pool.ts';
import { PROGRESS_SAMPLES, sampleScene } from '@/graphics/effects/testScenes.ts';

/** Keeps every frame cheap to draw, even for a Tetris. */
const MAXIMUM_COMMANDS = 800;

/**
 * The most an effect may brighten the cleared rows without counting as a flash, in WCAG relative
 * luminance. The katana's thin streaks reach 0.16; the effects that flash reach 0.37 and up.
 */
const FLASH_THRESHOLD = 0.2;

const brightestRise = (effect: LineClearEffect, allowsFlashes: boolean): number =>
  Math.max(
    ...([1, 4] as const).flatMap((power) =>
      PROGRESS_SAMPLES.map((progress) =>
        brightnessRise(effect, { ...sampleScene(power, progress), allowsFlashes }),
      ),
    ),
  );

/** Total area drawn across the whole effect: a rough measure of how big it looks. */
const drawnArea = (effect: LineClearEffect, power: 1 | 4): number =>
  PROGRESS_SAMPLES.flatMap((progress) => effect.commands(sampleScene(power, progress))).reduce(
    (area, command) => {
      const { width, height } = commandBounds(command);
      return area + width * height * (command.coverage ?? 1);
    },
    0,
  );

describe.each([...LINE_CLEAR_EFFECTS, fade].map((effect) => [effect.name, effect] as const))(
  '%s',
  (_name, effect) => {
    it('draws nothing from the end of the follow-through on, so nothing lingers', () => {
      for (const progress of PROGRESS_SAMPLES.filter((sample) => sample >= EFFECT_END_PROGRESS)) {
        for (const power of [1, 2, 3, 4] as const) {
          expect(effect.commands(sampleScene(power, progress))).toEqual([]);
        }
      }
    });

    it('draws something at the contact, so the hit is visible straight away', () => {
      expect(effect.commands(sampleScene(1, 0)).length).toBeGreaterThan(0);
    });

    it('stays inside the well and within the command budget at every power', () => {
      for (const progress of PROGRESS_SAMPLES) {
        for (const power of [1, 2, 3, 4] as const) {
          const commands = effect.commands(sampleScene(power, progress));
          expect(commands.length).toBeLessThanOrEqual(MAXIMUM_COMMANDS);
          expect(commands.every(isInsideWell)).toBe(true);
        }
      }
    });

    it('gives the same frame for the same moment, and varies with the seed only by design', () => {
      expect(effect.commands(sampleScene(3, 0.5, 11))).toEqual(
        effect.commands(sampleScene(3, 0.5, 11)),
      );
    });

    it('hits harder on a Tetris than on a single', () => {
      expect(drawnArea(effect, 4)).toBeGreaterThan(drawnArea(effect, 1));
    });
  },
);

describe('with flashes off', () => {
  it.each(
    [...LINE_CLEAR_EFFECTS, fade]
      .filter((effect) => effect.canPlayWithoutFlashes)
      .map((effect) => [effect.name, effect] as const),
  )('%s never lights the rows up', (_name, effect) => {
    expect(brightestRise(effect, false)).toBeLessThan(FLASH_THRESHOLD);
  });

  it('only leaves out effects that really flash', () => {
    const leftOut = LINE_CLEAR_EFFECTS.filter((effect) => !effect.canPlayWithoutFlashes);
    expect(leftOut.map((effect) => effect.id)).toEqual(['light-burst']);
    for (const effect of leftOut) {
      expect(brightestRise(effect, true)).toBeGreaterThan(FLASH_THRESHOLD);
    }
  });

  it('still picks from every other effect', () => {
    const picked = new Set(
      Array.from({ length: 400 }, (_value, seed) => pickLineClearEffect(seed, false)),
    );
    expect(picked).toEqual(
      new Set(LINE_CLEAR_EFFECTS.filter((effect) => effect.canPlayWithoutFlashes)),
    );
  });
});

describe('pickLineClearEffect', () => {
  it('always picks one of the pool, and the same one for the same seed', () => {
    for (let seed = 0; seed < 200; seed += 1) {
      expect(LINE_CLEAR_EFFECTS).toContain(pickLineClearEffect(seed));
      expect(pickLineClearEffect(seed)).toBe(pickLineClearEffect(seed));
    }
  });

  it('uses every effect of the pool', () => {
    const picked = new Set(
      Array.from({ length: 400 }, (_value, seed) => pickLineClearEffect(seed)),
    );
    expect(picked.size).toBe(LINE_CLEAR_EFFECTS.length);
  });

  it("leaves each effect's own random choices free across their whole range", () => {
    for (const effect of LINE_CLEAR_EFFECTS) {
      const firstChoices = Array.from({ length: 800 }, (_value, seed) => seed)
        .filter((seed) => pickLineClearEffect(seed) === effect)
        .map((seed) => noise(seed, 0));
      expect(Math.max(...firstChoices) - Math.min(...firstChoices)).toBeGreaterThan(0.8);
    }
  });
});
