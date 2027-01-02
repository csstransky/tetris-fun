import { describe, expect, it } from 'vitest';
import { smokePuff } from '@/graphics/effects/smokePuff.ts';
import { sampleScene } from '@/graphics/effects/testScenes.ts';

const gemCount = (power: 1 | 4): number =>
  smokePuff
    .commands(sampleScene(power, 0.5))
    .filter((command) => command.kind === 'sprite' && command.sprite.name.startsWith('effect.gem'))
    .length;

describe('smokePuff', () => {
  it('flashes the blocks white at the contact', () => {
    expect(
      smokePuff.commands(sampleScene(1, 0.05)).every((command) => command.kind === 'rectangle'),
    ).toBe(true);
  });

  it('scatters more gems on a Tetris', () => {
    expect(gemCount(4)).toBeGreaterThan(gemCount(1));
  });
});
