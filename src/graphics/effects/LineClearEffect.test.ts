import { describe, expect, it } from 'vitest';
import { WELL_WIDTH } from '@/graphics/effects/DrawCommand.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';
import { EFFECT_END_PROGRESS } from '@/graphics/effects/impact.ts';
import { defineLineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import { sampleScene } from '@/graphics/effects/testScenes.ts';

const WHITE_SQUARE: DrawCommand = {
  kind: 'rectangle',
  color: '#ffffff',
  x: 0,
  y: 0,
  width: 4,
  height: 4,
};

describe('defineLineClearEffect', () => {
  it('keeps the id and name', () => {
    const effect = defineLineClearEffect({ id: 'square', name: 'Square', draw: () => [] });
    expect(effect).toMatchObject({ id: 'square', name: 'Square' });
  });

  it('draws what the effect draws until the end of the follow-through', () => {
    const effect = defineLineClearEffect({
      id: 'square',
      name: 'Square',
      draw: () => [WHITE_SQUARE],
    });
    expect(effect.commands(sampleScene(1, EFFECT_END_PROGRESS - 0.01))).toEqual([WHITE_SQUARE]);
  });

  it('draws nothing from the end of the follow-through on, without asking the effect', () => {
    let drawCount = 0;
    const effect = defineLineClearEffect({
      id: 'square',
      name: 'Square',
      draw: () => {
        drawCount += 1;
        return [WHITE_SQUARE];
      },
    });
    expect(effect.commands(sampleScene(1, EFFECT_END_PROGRESS))).toEqual([]);
    expect(effect.commands(sampleScene(1, 1))).toEqual([]);
    expect(drawCount).toBe(0);
  });

  it('crops what reaches past the well', () => {
    const effect = defineLineClearEffect({
      id: 'square',
      name: 'Square',
      draw: () => [{ ...WHITE_SQUARE, x: WELL_WIDTH - 2 }],
    });
    expect(effect.commands(sampleScene(1, 0))).toEqual([
      { ...WHITE_SQUARE, x: WELL_WIDTH - 2, width: 2 },
    ]);
  });
});
