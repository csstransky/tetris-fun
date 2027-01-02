import { describe, expect, it } from 'vitest';
import { EFFECT_COLORS } from '@/graphics/palette.ts';
import { katanaSlash } from '@/graphics/effects/katanaSlash.ts';
import type { DrawCommand } from '@/graphics/effects/LineClearEffect.ts';
import { sampleScene } from '@/graphics/effects/testScenes.ts';

const whiteRuns = (commands: readonly DrawCommand[]): DrawCommand[] =>
  commands.filter(
    (command) => command.kind === 'rectangle' && command.color === EFFECT_COLORS.core,
  );

describe('katanaSlash', () => {
  it('shows the slash across the row at the contact', () => {
    expect(whiteRuns(katanaSlash.commands(sampleScene(1, 0.2))).length).toBeGreaterThan(0);
  });

  it('tilts the slash differently from one clear to the next', () => {
    const tilts = new Set(
      [1, 2, 3, 4, 5].map((seed) =>
        JSON.stringify(
          whiteRuns(katanaSlash.commands(sampleScene(1, 0.2, seed))).map((run) => run.y),
        ),
      ),
    );
    expect(tilts.size).toBeGreaterThan(1);
  });

  it('cuts each block in two during the follow-through', () => {
    const halves = katanaSlash
      .commands(sampleScene(1, 0.5))
      .filter((command) => command.kind === 'sprite');
    expect(halves).toHaveLength(20);
  });
});
