import { describe, expect, it } from 'vitest';
import { InputIntent } from '@/input/InputSource.ts';
import {
  TAP_MAXIMUM_DURATION_MILLISECONDS,
  acceptsPress,
  createTouchGesture,
} from '@/input/TouchInputSource.ts';
import type {
  Area,
  BoardMeasurement,
  ScreenPoint,
  TouchGesture,
} from '@/input/TouchInputSource.ts';

/** A tall board like a phone's: 200 × 400 at (100, 50). Center is (200, 250). */
const area: Area = { left: 100, top: 50, width: 200, height: 400 };
const COLUMN_WIDTH = 20;
const board: BoardMeasurement = { bounds: area, columnWidthPixels: COLUMN_WIDTH };

const landAt = (x: number, y: number): TouchGesture => createTouchGesture({ x, y }, 0, board);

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
  const gesture = createTouchGesture(first.point, first.timeMilliseconds, board);
  return [
    ...rest.flatMap((step) => gesture.moveTo(step.point, step.timeMilliseconds)),
    ...gesture.release(last.point, last.timeMilliseconds),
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

  it('is a tap until the moment a still finger starts soft-dropping', () => {
    expect(perform(at(250, 300, 0), at(250, 300, TAP_MAXIMUM_DURATION_MILLISECONDS - 1))).toEqual([
      InputIntent.RotateClockwise,
    ]);
    expect(perform(at(250, 300, 0), at(250, 300, TAP_MAXIMUM_DURATION_MILLISECONDS))).toEqual([]);
  });

  it("splits left from right at the board's center, even far outside the board", () => {
    expect(perform(at(199, 300, 0), at(199, 300, 80))).toEqual([
      InputIntent.RotateCounterClockwise,
    ]);
    expect(perform(at(200, 300, 0), at(200, 300, 80))).toEqual([InputIntent.RotateClockwise]);
    expect(perform(at(20, 600, 0), at(20, 600, 80))).toEqual([InputIntent.RotateCounterClockwise]);
    expect(perform(at(900, 10, 0), at(900, 10, 80))).toEqual([InputIntent.RotateClockwise]);
  });
});

describe('dragging sideways', () => {
  it('moves one column for every column width traveled', () => {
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
    const gesture = landAt(200, 100);
    expect(gesture.moveTo({ x: 200, y: 130 }, 200)).toEqual([InputIntent.SoftDropStart]);
    expect(gesture.moveTo({ x: 200, y: 105 }, 600)).toEqual([InputIntent.SoftDropEnd]);
  });

  it('ends soft drop when the gesture is canceled', () => {
    const gesture = landAt(200, 100);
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

describe('the flick lock', () => {
  it('ignores the sideways drift of a fast swipe down', () => {
    expect(
      perform(
        at(200, 100, 0),
        at(212, 140, 30),
        at(224, 190, 60),
        at(236, 250, 90),
        at(244, 300, 110),
      ),
    ).toEqual([InputIntent.SoftDropStart, InputIntent.SoftDropEnd, InputIntent.HardDrop]);
  });

  it('still steers during a slow drag down', () => {
    expect(
      perform(
        at(200, 100, 0),
        at(210, 130, 200),
        at(225, 180, 500),
        at(242, 220, 800),
        at(242, 220, 1100),
      ),
    ).toEqual([
      InputIntent.SoftDropStart,
      InputIntent.MoveRight,
      InputIntent.MoveRight,
      InputIntent.SoftDropEnd,
    ]);
  });

  it('keeps the moves made before a flick and ignores the drift during it', () => {
    expect(
      perform(
        at(200, 100, 0),
        at(222, 110, 300),
        at(224, 140, 600),
        at(236, 190, 630),
        at(250, 250, 660),
        at(256, 300, 680),
      ),
    ).toEqual([
      InputIntent.MoveRight,
      InputIntent.SoftDropStart,
      InputIntent.SoftDropEnd,
      InputIntent.HardDrop,
    ]);
  });

  it('locks before moving when one event crosses a column while flicking down', () => {
    expect(landAt(200, 100).moveTo({ x: 222, y: 160 }, 40)).toEqual([InputIntent.SoftDropStart]);
  });

  it('stays locked when the finger slows down without lifting', () => {
    const gesture = landAt(200, 100);
    gesture.moveTo({ x: 205, y: 150 }, 30);
    expect(gesture.moveTo({ x: 260, y: 160 }, 1000)).toEqual([]);
  });
});

describe('holding still', () => {
  it('soft-drops until the finger lifts, without rotating', () => {
    const gesture = landAt(250, 300);
    expect(gesture.holdStill()).toEqual([InputIntent.SoftDropStart]);
    expect(gesture.release({ x: 250, y: 300 }, 700)).toEqual([InputIntent.SoftDropEnd]);
  });

  it('does nothing once the finger has wandered off', () => {
    const gesture = landAt(250, 300);
    gesture.moveTo({ x: 268, y: 300 }, 200);
    expect(gesture.holdStill()).toEqual([]);
  });

  it('keeps soft-dropping through a drag down and back up', () => {
    const gesture = landAt(250, 300);
    expect(gesture.holdStill()).toEqual([InputIntent.SoftDropStart]);
    expect(gesture.moveTo({ x: 250, y: 340 }, 600)).toEqual([]);
    expect(gesture.moveTo({ x: 250, y: 300 }, 900)).toEqual([]);
    expect(gesture.release({ x: 250, y: 300 }, 1200)).toEqual([InputIntent.SoftDropEnd]);
  });

  it('can still steer while soft-dropping', () => {
    const gesture = landAt(250, 300);
    gesture.holdStill();
    expect(gesture.moveTo({ x: 272, y: 302 }, 700)).toEqual([InputIntent.MoveRight]);
  });

  it('can still steer when the finger settled downwards as it landed', () => {
    const gesture = landAt(250, 300);
    gesture.moveTo({ x: 250, y: 310 }, 30);
    gesture.holdStill();
    expect(gesture.moveTo({ x: 272, y: 310 }, 700)).toEqual([InputIntent.MoveRight]);
  });

  it('still rotates on a quick tap when the page was too busy to report the lift in time', () => {
    const gesture = landAt(250, 300);
    gesture.holdStill();
    expect(gesture.release({ x: 250, y: 300 }, 350)).toEqual([
      InputIntent.SoftDropEnd,
      InputIntent.RotateClockwise,
    ]);
  });

  it('ends the soft drop when the gesture is canceled', () => {
    const gesture = landAt(250, 300);
    gesture.holdStill();
    expect(gesture.cancel()).toEqual([InputIntent.SoftDropEnd]);
  });
});

describe('where presses are accepted', () => {
  const insideBoard = { x: 200, y: 250 };
  const besideBoard = { x: 40, y: 250 };

  it('takes touch and pen anywhere on the screen', () => {
    expect(acceptsPress('touch', besideBoard, area)).toBe(true);
    expect(acceptsPress('pen', besideBoard, area)).toBe(true);
  });

  it('takes the mouse only on the board', () => {
    expect(acceptsPress('mouse', insideBoard, area)).toBe(true);
    expect(acceptsPress('mouse', besideBoard, area)).toBe(false);
  });
});

describe('dragging while no piece can move', () => {
  const land = (canMovePiece: () => boolean): TouchGesture =>
    createTouchGesture({ x: 200, y: 200 }, 0, board, canMovePiece);

  it('holds sideways moves back and makes them once a piece can move', () => {
    let canMove = false;
    const gesture = land(() => canMove);
    expect(gesture.moveTo({ x: 200 + COLUMN_WIDTH * 3, y: 200 }, 200)).toEqual([]);
    expect(gesture.catchUp()).toEqual([]);
    canMove = true;
    expect(gesture.catchUp()).toEqual([
      InputIntent.MoveRight,
      InputIntent.MoveRight,
      InputIntent.MoveRight,
    ]);
    expect(gesture.catchUp()).toEqual([]);
  });

  it('only counts where the finger ends up, not the way there', () => {
    let canMove = false;
    const gesture = land(() => canMove);
    gesture.moveTo({ x: 200 + COLUMN_WIDTH * 4, y: 200 }, 200);
    gesture.moveTo({ x: 200 - COLUMN_WIDTH, y: 200 }, 400);
    canMove = true;
    expect(gesture.catchUp()).toEqual([InputIntent.MoveLeft]);
  });

  it('does not mistake the drag for a tap or a still finger', () => {
    const gesture = land(() => false);
    gesture.moveTo({ x: 200 + COLUMN_WIDTH, y: 200 }, 100);
    expect(gesture.holdStill()).toEqual([]);
    expect(gesture.release({ x: 200 + COLUMN_WIDTH, y: 200 }, 200)).toEqual([]);
  });

  it('does not let a flick drift the next piece sideways', () => {
    let canMove = false;
    const gesture = land(() => canMove);
    gesture.moveTo({ x: 200 + COLUMN_WIDTH, y: 300 }, 50);
    canMove = true;
    expect(gesture.catchUp()).toEqual([]);
  });
});
