import { describe, expect, it } from 'vitest';
import { commandBounds } from '@/graphics/effects/LineClearEffect.ts';
import { clearedBlocks, steppedLine } from '@/graphics/effects/parts.ts';
import type { DrawCommand, PixelRectangle } from '@/graphics/effects/LineClearEffect.ts';
import { sampleScene } from '@/graphics/effects/testScenes.ts';

const boundsOf = (command: DrawCommand | undefined): PixelRectangle | undefined =>
  command === undefined ? undefined : commandBounds(command);

describe('steppedLine', () => {
  it('draws a flat line as one run', () => {
    const runs = steppedLine({ x: 0, y: 10 }, { x: 40, y: 10 }, 1, '#ffffff');
    expect(runs).toHaveLength(1);
    expect(boundsOf(runs[0])).toEqual({ x: 0, y: 10, width: 40, height: 1 });
  });

  it('covers every column once, stepping down a slope', () => {
    const runs = steppedLine({ x: 0, y: 0 }, { x: 40, y: 4 }, 3, '#ffffff');
    const widths = runs.map((run) => commandBounds(run).width);
    expect(widths.reduce((total, width) => total + width, 0)).toBe(40);
    expect(runs.length).toBeGreaterThan(3);
    expect(boundsOf(runs.at(-1))?.y).toBeGreaterThan(boundsOf(runs[0])?.y ?? 0);
  });
});

describe('clearedBlocks', () => {
  it('lists every block of every cleared row', () => {
    const blocks = clearedBlocks(sampleScene(3, 0));
    expect(blocks).toHaveLength(30);
    expect(new Set(blocks.map((block) => block.index)).size).toBe(30);
  });
});
