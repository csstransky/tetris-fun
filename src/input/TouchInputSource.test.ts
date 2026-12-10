import { describe, expect, it } from 'vitest';
import { InputIntent } from '@/input/InputSource.ts';
import { classifyGesture } from '@/input/TouchInputSource.ts';
import type { Area, ScreenPoint } from '@/input/TouchInputSource.ts';

/** A tall play area like a phone board: 200 × 400 at (100, 50). Centre is (200, 250). */
const area: Area = { left: 100, top: 50, width: 200, height: 400 };

const tapAt = (point: ScreenPoint) => ({ start: point, end: point, durationMilliseconds: 80 });

describe('taps', () => {
  it.each([
    ['left', { x: 110, y: 250 }, InputIntent.MoveLeft],
    ['right', { x: 290, y: 250 }, InputIntent.MoveRight],
    ['top', { x: 200, y: 60 }, InputIntent.RotateClockwise],
    ['bottom', { x: 200, y: 440 }, InputIntent.RotateCounterClockwise],
  ])('a tap in the %s zone', (_zone, point, intent) => {
    expect(classifyGesture(tapAt(point), area)).toBe(intent);
  });

  it('splits zones along the diagonals of a tall area, not at 45°', () => {
    // 80 px left of centre and 120 px above it. At 45° that would be "top", but relative to
    // this 200 × 400 area it is 80% of the way to the side and only 60% of the way to the top.
    expect(classifyGesture(tapAt({ x: 120, y: 130 }), area)).toBe(InputIntent.MoveLeft);
  });

  it('tolerates a little finger movement', () => {
    const wobble = { start: { x: 110, y: 250 }, end: { x: 118, y: 256 }, durationMilliseconds: 90 };
    expect(classifyGesture(wobble, area)).toBe(InputIntent.MoveLeft);
  });
});

describe('swipes', () => {
  it('hard-drops on a quick downward swipe', () => {
    const swipe = { start: { x: 200, y: 100 }, end: { x: 210, y: 200 }, durationMilliseconds: 150 };
    expect(classifyGesture(swipe, area)).toBe(InputIntent.HardDrop);
  });

  it('ignores slow drags, sideways swipes and upward swipes', () => {
    const slow = { start: { x: 200, y: 100 }, end: { x: 200, y: 200 }, durationMilliseconds: 900 };
    const sideways = {
      start: { x: 120, y: 250 },
      end: { x: 280, y: 280 },
      durationMilliseconds: 150,
    };
    const upward = {
      start: { x: 200, y: 300 },
      end: { x: 200, y: 150 },
      durationMilliseconds: 150,
    };
    expect(classifyGesture(slow, area)).toBeNull();
    expect(classifyGesture(sideways, area)).toBeNull();
    expect(classifyGesture(upward, area)).toBeNull();
  });
});
