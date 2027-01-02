import { describe, expect, it } from 'vitest';
import { CLASSIC_ART } from '@/graphics/effects/testScenes.ts';
import { WELL_HEIGHT, keepInsideWell } from '@/graphics/effects/DrawCommand.ts';

describe('keepInsideWell', () => {
  it('crops a sprite leaving the bottom of the well to the part still inside it', () => {
    const [cropped] = keepInsideWell([
      { kind: 'sprite', sprite: CLASSIC_ART.blocks.T, x: 10, y: WELL_HEIGHT - 6 },
    ]);
    expect(cropped).toMatchObject({
      y: WELL_HEIGHT - 6,
      source: { x: 0, y: 0, width: 16, height: 6 },
    });
  });

  it('crops from the source sprite when the top is cut off', () => {
    const [cropped] = keepInsideWell([
      {
        kind: 'sprite',
        sprite: CLASSIC_ART.blocks.T,
        x: 10,
        y: -4,
        source: { x: 0, y: 8, width: 16, height: 8 },
      },
    ]);
    expect(cropped).toMatchObject({ y: 0, source: { y: 12, height: 4 } });
  });

  it('drops what is entirely outside the well or invisible', () => {
    expect(
      keepInsideWell([
        { kind: 'rectangle', color: '#ffffff', x: -5, y: 0, width: 5, height: 5 },
        { kind: 'rectangle', color: '#ffffff', x: 0, y: 0, width: 5, height: 5, coverage: 0 },
      ]),
    ).toEqual([]);
  });
});
