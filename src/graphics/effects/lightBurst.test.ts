import { describe, expect, it } from 'vitest';
import { lightBurst } from '@/graphics/effects/lightBurst.ts';
import { commandBounds } from '@/graphics/effects/DrawCommand.ts';
import { CLASSIC_ART, sampleScene } from '@/graphics/effects/testScenes.ts';

const whiteHeight = (progress: number): number =>
  Math.max(
    ...lightBurst
      .commands(sampleScene(1, progress))
      .filter(
        (command) =>
          command.kind === 'rectangle' && command.color === CLASSIC_ART.palette.effectColors.core,
      )
      .map((command) => commandBounds(command).height),
  );

describe('lightBurst', () => {
  it('grows a core from the middle of each block until it fills it', () => {
    expect(whiteHeight(0.01)).toBe(2);
    expect(whiteHeight(0.29)).toBe(16);
  });

  it('narrows the band of light during the follow-through', () => {
    expect(whiteHeight(0.4)).toBeGreaterThan(whiteHeight(0.7));
  });
});
