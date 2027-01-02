import { describe, expect, it } from 'vitest';
import { centerWipe } from '@/graphics/effects/centerWipe.ts';
import { sampleScene } from '@/graphics/effects/testScenes.ts';

const blocksLeft = (progress: number): number[] =>
  centerWipe
    .commands(sampleScene(1, progress))
    .filter((command) => command.kind === 'sprite' && command.sprite.name.startsWith('block.'))
    .map((command) => command.x / 16);

describe('centerWipe', () => {
  it('keeps the row whole through the impact', () => {
    expect(blocksLeft(0.2)).toHaveLength(10);
  });

  it('removes cells from the middle out, the walls last', () => {
    const remaining = blocksLeft(0.45);
    expect(remaining).not.toContain(4);
    expect(remaining).not.toContain(5);
    expect(remaining).toContain(0);
    expect(remaining).toContain(9);
  });
});
