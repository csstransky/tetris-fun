import { InputIntent } from '@/input/InputSource.ts';
import type { DetachInput, InputSource, IntentHandler } from '@/input/InputSource.ts';

/** A point in viewport CSS pixels, as in `PointerEvent.clientX` / `clientY`. */
export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

/** A rectangle in viewport CSS pixels, compatible with `getBoundingClientRect()`. */
export interface Area {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** A finger that never strays further than this from where it landed can still be a tap... */
export const TAP_MAXIMUM_MOVEMENT_PIXELS = 16;
/** ...if it lifts within this time. */
export const TAP_MAXIMUM_DURATION_MILLISECONDS = 400;
/** A flick is judged on the finger's speed over this last stretch of the gesture... */
export const FLICK_WINDOW_MILLISECONDS = 100;
/** ...which must reach this speed (CSS pixels per millisecond)... */
export const FLICK_MINIMUM_SPEED = 0.6;
/** ...cover at least this distance... */
export const FLICK_MINIMUM_DISTANCE_PIXELS = 24;
/** ...and be at least this many times more vertical than horizontal. */
export const FLICK_MINIMUM_VERTICAL_RATIO = 2;
/** Floor for the drag step, so a board that has not been laid out yet cannot stall the drag. */
const MINIMUM_COLUMN_WIDTH_PIXELS = 8;

interface Sample {
  readonly point: ScreenPoint;
  readonly timeMilliseconds: number;
}

/** One finger on the play area, from touching down to lifting off. */
export interface TouchGesture {
  /** @returns The intents the movement produced, in order. */
  moveTo(point: ScreenPoint, timeMilliseconds: number): InputIntent[];
  /**
   * @param area - The play area, whose left and right halves decide a tap's rotation.
   * @returns The intents produced by lifting the finger, in order.
   */
  release(point: ScreenPoint, timeMilliseconds: number, area: Area): InputIntent[];
  /** @returns `SoftDropEnd` if the gesture was soft-dropping, so the drop never sticks. */
  cancel(): InputIntent[];
}

/**
 * Tracks one finger, following the swipe controls of the official Tetris mobile app.
 *
 * - **Drag sideways** to move: one column per `columnWidthPixels` travelled, so the piece follows
 *   the finger.
 * - **Drag down** and keep the finger at least one column below where it landed to soft drop.
 * - **Flick down** to hard drop, **flick up** to hold.
 * - **Tap** the right half to rotate clockwise, the left half to rotate counter-clockwise.
 *
 * @param columnWidthPixels - How wide one board column is on screen.
 */
export const createTouchGesture = (
  start: ScreenPoint,
  startTimeMilliseconds: number,
  columnWidthPixels: number,
): TouchGesture => {
  const columnWidth = Math.max(columnWidthPixels, MINIMUM_COLUMN_WIDTH_PIXELS);
  let anchorX = start.x;
  let hasMovedPiece = false;
  let hasLeftTapRange = false;
  let isSoftDropping = false;
  let samples: Sample[] = [{ point: start, timeMilliseconds: startTimeMilliseconds }];

  const recordSample = (point: ScreenPoint, timeMilliseconds: number): void => {
    samples.push({ point, timeMilliseconds });
    const windowStart = timeMilliseconds - FLICK_WINDOW_MILLISECONDS;
    const firstInWindow = samples.findIndex((sample) => sample.timeMilliseconds > windowStart);
    samples = samples.slice(Math.max(0, firstInWindow - 1));
    if (Math.hypot(point.x - start.x, point.y - start.y) > TAP_MAXIMUM_MOVEMENT_PIXELS) {
      hasLeftTapRange = true;
    }
  };

  const endSoftDrop = (): InputIntent[] => {
    if (!isSoftDropping) {
      return [];
    }
    isSoftDropping = false;
    return [InputIntent.SoftDropEnd];
  };

  /**
   * Measures the speed from the oldest earlier sample inside the flick window, or from the last
   * sample before it when the finger sent no movement during the window.
   *
   * @returns The flick's intent, or `null` when the gesture did not end in a flick.
   */
  const classifyFlick = (end: Sample): InputIntent | null => {
    const earlierSamples = samples.slice(0, -1);
    const windowStart = end.timeMilliseconds - FLICK_WINDOW_MILLISECONDS;
    const reference =
      earlierSamples.find((sample) => sample.timeMilliseconds >= windowStart) ??
      earlierSamples.at(-1) ??
      end;
    const horizontalDistance = end.point.x - reference.point.x;
    const verticalDistance = end.point.y - reference.point.y;
    const elapsedMilliseconds = Math.max(1, end.timeMilliseconds - reference.timeMilliseconds);
    const isFlick =
      Math.abs(verticalDistance) >= FLICK_MINIMUM_DISTANCE_PIXELS &&
      Math.abs(verticalDistance) >= Math.abs(horizontalDistance) * FLICK_MINIMUM_VERTICAL_RATIO &&
      Math.abs(verticalDistance) / elapsedMilliseconds >= FLICK_MINIMUM_SPEED;
    if (!isFlick) {
      return null;
    }
    return verticalDistance > 0 ? InputIntent.HardDrop : InputIntent.Hold;
  };

  return {
    moveTo(point, timeMilliseconds) {
      recordSample(point, timeMilliseconds);
      const intents: InputIntent[] = [];

      while (point.x - anchorX >= columnWidth) {
        anchorX += columnWidth;
        intents.push(InputIntent.MoveRight);
      }
      while (anchorX - point.x >= columnWidth) {
        anchorX -= columnWidth;
        intents.push(InputIntent.MoveLeft);
      }
      if (intents.length > 0) {
        hasMovedPiece = true;
      }

      const downwardDistance = point.y - start.y;
      const isMostlyDownward = downwardDistance >= Math.abs(point.x - start.x);
      const shouldSoftDrop =
        downwardDistance >= columnWidth && (isSoftDropping || isMostlyDownward);
      if (shouldSoftDrop && !isSoftDropping) {
        isSoftDropping = true;
        intents.push(InputIntent.SoftDropStart);
      } else if (!shouldSoftDrop) {
        intents.push(...endSoftDrop());
      }
      return intents;
    },

    release(point, timeMilliseconds, area) {
      recordSample(point, timeMilliseconds);
      const intents = endSoftDrop();

      const flick = classifyFlick({ point, timeMilliseconds });
      if (flick !== null) {
        intents.push(flick);
        return intents;
      }

      const isTap =
        !hasLeftTapRange &&
        !hasMovedPiece &&
        timeMilliseconds - startTimeMilliseconds <= TAP_MAXIMUM_DURATION_MILLISECONDS;
      if (isTap && area.width > 0) {
        const isRightHalf = start.x >= area.left + area.width / 2;
        intents.push(
          isRightHalf ? InputIntent.RotateClockwise : InputIntent.RotateCounterClockwise,
        );
      }
      return intents;
    },

    cancel() {
      return endSoftDrop();
    },
  };
};

const INTERACTIVE_ELEMENTS = 'button, a, input, select, textarea';

const isInsideInteractiveElement = (eventTarget: EventTarget | null): boolean => {
  return eventTarget instanceof Element && eventTarget.closest(INTERACTIVE_ELEMENTS) !== null;
};

/**
 * Touch controls on the play area, one {@link createTouchGesture} per finger, so a second finger
 * can tap to rotate while the first one drags.
 *
 * Built on Pointer Events, so touch, pen and mouse all work and the controls can be tried with a
 * mouse on desktop. Presses that start on a button or link inside the play area (such as Start or
 * Resume) are left to the element.
 */
export class TouchInputSource implements InputSource {
  readonly #measureColumnWidth: () => number;

  /**
   * @param measureColumnWidth - Returns how wide one board column currently is on screen, in CSS
   *   pixels. Measured when each finger lands.
   */
  constructor(measureColumnWidth: () => number) {
    this.#measureColumnWidth = measureColumnWidth;
  }

  attach(target: HTMLElement, onIntent: IntentHandler): DetachInput {
    const gestures = new Map<number, TouchGesture>();

    const emit = (intents: readonly InputIntent[]): void => {
      for (const intent of intents) {
        onIntent(intent);
      }
    };

    const handlePointerDown = (event: PointerEvent): void => {
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
      }
      if (isInsideInteractiveElement(event.target)) {
        return;
      }
      event.preventDefault();
      target.setPointerCapture(event.pointerId);
      gestures.set(
        event.pointerId,
        createTouchGesture(
          { x: event.clientX, y: event.clientY },
          event.timeStamp,
          this.#measureColumnWidth(),
        ),
      );
    };

    const handlePointerMove = (event: PointerEvent): void => {
      const gesture = gestures.get(event.pointerId);
      if (gesture !== undefined) {
        emit(gesture.moveTo({ x: event.clientX, y: event.clientY }, event.timeStamp));
      }
    };

    const handlePointerUp = (event: PointerEvent): void => {
      const gesture = gestures.get(event.pointerId);
      if (gesture === undefined) {
        return;
      }
      gestures.delete(event.pointerId);
      event.preventDefault();
      emit(
        gesture.release(
          { x: event.clientX, y: event.clientY },
          event.timeStamp,
          target.getBoundingClientRect(),
        ),
      );
    };

    const handlePointerCancel = (event: PointerEvent): void => {
      const gesture = gestures.get(event.pointerId);
      gestures.delete(event.pointerId);
      if (gesture !== undefined) {
        emit(gesture.cancel());
      }
    };

    /** Stops long-press menus from appearing on the play area. */
    const preventContextMenu = (event: Event): void => {
      event.preventDefault();
    };

    target.addEventListener('pointerdown', handlePointerDown);
    target.addEventListener('pointermove', handlePointerMove);
    target.addEventListener('pointerup', handlePointerUp);
    target.addEventListener('pointercancel', handlePointerCancel);
    target.addEventListener('contextmenu', preventContextMenu);

    return () => {
      target.removeEventListener('pointerdown', handlePointerDown);
      target.removeEventListener('pointermove', handlePointerMove);
      target.removeEventListener('pointerup', handlePointerUp);
      target.removeEventListener('pointercancel', handlePointerCancel);
      target.removeEventListener('contextmenu', preventContextMenu);
      for (const gesture of gestures.values()) {
        emit(gesture.cancel());
      }
    };
  }
}
