import { EFFECT_COLORS } from '@/graphics/palette.ts';
import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import { ORB_FRAMES } from '@/graphics/sprites/effects.ts';
import { followThroughProgress } from '@/graphics/effects/impact.ts';
import { WELL_WIDTH, isInsideWell, keepInsideWell } from '@/graphics/effects/DrawCommand.ts';
import type { DrawCommand } from '@/graphics/effects/DrawCommand.ts';
import type { LineClearEffect, LineClearScene } from '@/graphics/effects/LineClearEffect.ts';
import { easeOut } from '@/graphics/effects/easing.ts';

/** One ring of orbs flying out from the center of the clear. */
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

const ringsFor = (scene: LineClearScene): readonly Ring[] => {
  const first: Ring = { orbCount: 8, turn: 0, delay: 0, start: 4, reach: 46 + scene.power * 12 };
  if (scene.power < 3) {
    return [first];
  }
  const second: Ring = { orbCount: 8, turn: 1 / 16, delay: 0.15, start: 4, reach: 56 };
  if (scene.power === 3) {
    return [first, second];
  }
  return [first, second, { orbCount: 16, turn: 1 / 32, delay: 0.3, start: 24, reach: 70 }];
};

/**
 * The robot's last stand: the rows flash white and vanish at the contact, and rings of glowing
 * orbs burst out from the center of the clear, pulsing as they fly until they reach the walls or
 * fade. Bigger clears send more rings.
 */
export const orbBurst: LineClearEffect = {
  id: 'orb-burst',
  name: 'Orb burst',
  commands: (scene) => {
    const followThrough = followThroughProgress(scene.progress);
    if (followThrough >= 1) {
      return [];
    }
    const commands: DrawCommand[] = [];

    if (followThrough === 0) {
      for (const row of scene.rows) {
        commands.push({
          kind: 'rectangle',
          color: EFFECT_COLORS.core,
          x: 0,
          y: row.y,
          width: WELL_WIDTH,
          height: BLOCK_SIZE,
        });
      }
      return keepInsideWell(commands);
    }

    const top = scene.rows[0]?.y ?? 0;
    const bottom = (scene.rows.at(-1)?.y ?? 0) + BLOCK_SIZE;
    const center = { x: WELL_WIDTH / 2, y: (top + bottom) / 2 };
    for (const ring of ringsFor(scene)) {
      const flight = (followThrough - ring.delay) / (1 - ring.delay);
      if (flight <= 0) {
        continue;
      }
      const sprite = ORB_FRAMES[Math.floor(flight * 10) % ORB_FRAMES.length] ?? ORB_FRAMES[0];
      if (sprite === undefined) {
        continue;
      }
      const distance = ring.start + easeOut(flight) * ring.reach;
      const coverage = flight < 0.7 ? 1 : 1 - (flight - 0.7) / 0.3;
      for (let orb = 0; orb < ring.orbCount; orb += 1) {
        const angle = (orb / ring.orbCount + ring.turn) * Math.PI * 2;
        commands.push({
          kind: 'sprite',
          sprite,
          x: Math.round(center.x + Math.cos(angle) * distance - sprite.width / 2),
          y: Math.round(center.y + Math.sin(angle) * distance - sprite.height / 2),
          coverage,
        });
      }
    }
    return keepInsideWell(commands.filter(isInsideWell));
  },
};
