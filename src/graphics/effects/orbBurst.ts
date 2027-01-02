import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import { defineLineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import { followThroughProgress } from '@/graphics/effects/impact.ts';
import { WELL_WIDTH } from '@/graphics/effects/DrawCommand.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';
import type { LineClearScene } from '@/graphics/effects/LineClearEffect.ts';
import { easeOut } from '@/graphics/effects/easing.ts';

/** Bursts going off at once, each in the middle of its own equal share of the row. */
const BURST_COUNT = 3;

/** One ring of orbs flying out from the center of a burst. */
interface Ring {
  readonly orbCount: number;
  /** Turns the ring so staggered rings fill each other's gaps, in fractions of a turn. */
  readonly turn: number;
  /** Share of the follow-through before this ring sets off. */
  readonly delay: number;
  /** Where the ring starts, out from the center, in art pixels. */
  readonly start: number;
  /** How far the ring travels from its start, in art pixels. */
  readonly reach: number;
}

/** Reaches are kept near half the distance between bursts, so neighboring rings meet, not tangle. */
const ringsFor = (scene: LineClearScene): readonly Ring[] => {
  const first: Ring = { orbCount: 8, turn: 0, delay: 0, start: 4, reach: 22 + scene.power * 6 };
  if (scene.power < 3) {
    return [first];
  }
  const second: Ring = { orbCount: 8, turn: 1 / 16, delay: 0.15, start: 4, reach: 28 };
  if (scene.power === 3) {
    return [first, second];
  }
  return [first, second, { orbCount: 12, turn: 1 / 24, delay: 0.3, start: 12, reach: 36 }];
};

/**
 * The robot's last stand: the rows flash white and vanish at the contact, and glowing orbs burst
 * out in rings from three places, the middle of each third of the rows, pulsing as they fly until
 * they fade. Bigger clears send more rings.
 */
export const orbBurst = defineLineClearEffect({
  id: 'orb-burst',
  name: 'Orb burst',
  flashes: 'impact',
  draw: (scene) => {
    const { orbFrames, palette } = scene.art;
    const followThrough = followThroughProgress(scene.progress);
    const commands: DrawCommand[] = [];

    if (followThrough === 0) {
      for (const row of scene.rows) {
        commands.push({
          kind: 'rectangle',
          color: palette.effectColors.core,
          x: 0,
          y: row.y,
          width: WELL_WIDTH,
          height: BLOCK_SIZE,
        });
      }
      return commands;
    }

    const top = scene.rows[0]?.y ?? 0;
    const bottom = (scene.rows.at(-1)?.y ?? 0) + BLOCK_SIZE;
    const centerY = (top + bottom) / 2;
    const centerColumns = Array.from(
      { length: BURST_COUNT },
      (_value, burst) => ((burst + 0.5) / BURST_COUNT) * WELL_WIDTH,
    );
    for (const ring of ringsFor(scene)) {
      const flight = (followThrough - ring.delay) / (1 - ring.delay);
      if (flight <= 0) {
        continue;
      }
      const sprite = orbFrames[Math.floor(flight * 10) % orbFrames.length] ?? orbFrames[0];
      if (sprite === undefined) {
        continue;
      }
      const distance = ring.start + easeOut(flight) * ring.reach;
      const coverage = flight < 0.7 ? 1 : 1 - (flight - 0.7) / 0.3;
      for (const centerX of centerColumns) {
        for (let orb = 0; orb < ring.orbCount; orb += 1) {
          const angle = (orb / ring.orbCount + ring.turn) * Math.PI * 2;
          commands.push({
            kind: 'sprite',
            sprite,
            x: Math.round(centerX + Math.cos(angle) * distance - sprite.width / 2),
            y: Math.round(centerY + Math.sin(angle) * distance - sprite.height / 2),
            coverage,
          });
        }
      }
    }
    return commands;
  },
});
