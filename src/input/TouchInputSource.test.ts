import { describe, expect, it } from 'vitest';
import { InputIntent } from '@/input/InputSource.ts';
import { createTouchGesture } from '@/input/TouchInputSource.ts';
import type { Area, ScreenPoint, TouchGesture } from '@/input/TouchInputSource.ts';

/** A tall play area like a phone board: 200 × 400 at (100, 50). Centre is (200, 250). */
const area: Area = { left: 100, top: 50, width: 200, height: 400 };
const COLUMN_WIDTH = 20;

interface Step {
  readonly point: ScreenPoint;
  readonly timeMilliseconds: number;
}

/**
 * Plays a whole gesture: lands on the first step, moves through the middle ones and lifts on the
 * last.
 *
 * @returns Every intent the gesture produced, in order.
 */
const perform = (...steps: readonly Step[]): InputIntent[] => {
  const [first, ...rest] = steps;
  const last = rest.pop();
  if (first === undefined || last === undefined) {
    throw new Error('A gesture needs at least a start and an end');
  }
  const gesture = createTouchGesture(first.point, first.timeMilliseconds, COLUMN_WIDTH);
  return [
    ...rest.flatMap((step) => gesture.moveTo(step.point, step.timeMilliseconds)),
    ...gesture.release(last.point, last.timeMilliseconds, area),
  ];
};

const at = (x: number, y: number, timeMilliseconds: number): Step => ({
  point: { x, y },
  timeMilliseconds,
});

describe('taps', () => {
  it('rotates clockwise on the right half and counter-clockwise on the left half', () => {
    expect(perform(at(250, 300, 0), at(250, 300, 80))).toEqual([InputIntent.RotateClockwise]);
    expect(perform(at(150, 100, 0), at(150, 100, 80))).toEqual([
      InputIntent.RotateCounterClockwise,
    ]);
  });

  it('tolerates a little finger movement', () => {
    expect(perform(at(250, 300, 0), at(256, 306, 40), at(258, 304, 90))).toEqual([
      InputIntent.RotateClockwise,
    ]);
  });

  it('is not a tap once the finger wandered away and came back', () => {
    expect(perform(at(250, 300, 0), at(250, 340, 200), at(250, 300, 400))).not.toContain(
      InputIntent.RotateClockwise,
    );
  });

  it('is not a tap when the finger stays down too long', () => {
    expect(perform(at(250, 300, 0), at(250, 300, 900))).toEqual([]);
  });
});

describe('dragging sideways', () => {
  it('moves one column for every column width travelled', () => {
    expect(
      perform(at(200, 300, 0), at(230, 302, 100), at(270, 302, 300), at(270, 302, 600)),
    ).toEqual([InputIntent.MoveRight, InputIntent.MoveRight, InputIntent.MoveRight]);
  });

  it('moves back when the finger reverses', () => {
    expect(
      perform(at(200, 300, 0), at(240, 300, 200), at(195, 300, 400), at(195, 300, 700)),
    ).toEqual([
      InputIntent.MoveRight,
      InputIntent.MoveRight,
      InputIntent.MoveLeft,
      InputIntent.MoveLeft,
    ]);
  });

  it('never rotates after moving the piece', () => {
    expect(
      perform(at(200, 300, 0), at(221, 300, 100), at(199, 300, 200), at(199, 300, 250)),
    ).toEqual([InputIntent.MoveRight, InputIntent.MoveLeft]);
  });
});

describe('dragging down', () => {
  it('soft-drops while the finger stays a column below where it landed', () => {
    expect(
      perform(at(200, 100, 0), at(200, 130, 200), at(200, 135, 800), at(200, 135, 1200)),
    ).toEqual([InputIntent.SoftDropStart, InputIntent.SoftDropEnd]);
  });

  it('stops soft-dropping when the finger goes back up', () => {
    const gesture = createTouchGesture({ x: 200, y: 100 }, 0, COLUMN_WIDTH);
    expect(gesture.moveTo({ x: 200, y: 130 }, 200)).toEqual([InputIntent.SoftDropStart]);
    expect(gesture.moveTo({ x: 200, y: 105 }, 600)).toEqual([InputIntent.SoftDropEnd]);
  });

  it('ends soft drop when the gesture is cancelled', () => {
    const gesture: TouchGesture = createTouchGesture({ x: 200, y: 100 }, 0, COLUMN_WIDTH);
    gesture.moveTo({ x: 200, y: 130 }, 200);
    expect(gesture.cancel()).toEqual([InputIntent.SoftDropEnd]);
    expect(gesture.cancel()).toEqual([]);
  });

  it('does not soft-drop on a mostly sideways drag', () => {
    expect(perform(at(200, 100, 0), at(260, 125, 300), at(260, 125, 700))).not.toContain(
      InputIntent.SoftDropStart,
    );
  });
});

describe('flicks', () => {
  it('hard-drops on a quick flick down', () => {
    expect(perform(at(200, 100, 0), at(205, 200, 120))).toEqual([InputIntent.HardDrop]);
  });

  it('ends soft drop before hard-dropping', () => {
    expect(perform(at(200, 100, 0), at(200, 140, 500), at(200, 240, 580))).toEqual([
      InputIntent.SoftDropStart,
      InputIntent.SoftDropEnd,
      InputIntent.HardDrop,
    ]);
  });

  it('holds on a quick flick up', () => {
    expect(perform(at(200, 300, 0), at(205, 200, 120))).toEqual([InputIntent.Hold]);
  });

  it('judges only the end of the gesture, so a slow drag that stops is not a flick', () => {
    expect(perform(at(200, 100, 0), at(200, 300, 1000), at(200, 302, 1400))).toEqual([
      InputIntent.SoftDropStart,
      InputIntent.SoftDropEnd,
    ]);
  });

  it('ignores a quick diagonal swipe', () => {
    expect(perform(at(150, 300, 0), at(250, 220, 120))).not.toContain(InputIntent.Hold);
  });
});
