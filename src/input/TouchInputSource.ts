import { InputIntent } from './InputSource.ts';
import type { DetachInput, InputSource, IntentHandler } from './InputSource.ts';

export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

export interface Area {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface Gesture {
  readonly start: ScreenPoint;
  readonly end: ScreenPoint;
  readonly durationMilliseconds: number;
}

/** A pointer that moves less than this is a tap. */
export const TAP_MAXIMUM_MOVEMENT_PIXELS = 16;
/** A downward swipe must travel at least this far... */
export const SWIPE_MINIMUM_DISTANCE_PIXELS = 40;
/** ...within this time... */
export const SWIPE_MAXIMUM_DURATION_MILLISECONDS = 500;
/** ...and be at least this many times more vertical than horizontal. */
export const SWIPE_MINIMUM_VERTICAL_RATIO = 2;

/**
 * Turns a finished touch into an intent (pure, unit-tested).
 *
 * - A quick downward swipe hard-drops.
 * - A tap is classified by which triangle of the area it lands in, split by the diagonals:
 *   left/right move, top rotates clockwise, bottom rotates counter-clockwise.
 * - Anything else (a slow drag, a sideways swipe) is ignored.
 */
export function classifyGesture(gesture: Gesture, area: Area): InputIntent | null {
  const horizontalDistance = gesture.end.x - gesture.start.x;
  const verticalDistance = gesture.end.y - gesture.start.y;

  const isDownwardSwipe =
    verticalDistance >= SWIPE_MINIMUM_DISTANCE_PIXELS &&
    verticalDistance >= Math.abs(horizontalDistance) * SWIPE_MINIMUM_VERTICAL_RATIO &&
    gesture.durationMilliseconds <= SWIPE_MAXIMUM_DURATION_MILLISECONDS;
  if (isDownwardSwipe) {
    return InputIntent.HardDrop;
  }

  const isTap = Math.hypot(horizontalDistance, verticalDistance) <= TAP_MAXIMUM_MOVEMENT_PIXELS;
  if (!isTap || area.width <= 0 || area.height <= 0) {
    return null;
  }

  // Normalise to [-1, 1] on both axes so the zones follow the area's real diagonals.
  const horizontalPosition = (gesture.start.x - (area.left + area.width / 2)) / (area.width / 2);
  const verticalPosition = (gesture.start.y - (area.top + area.height / 2)) / (area.height / 2);

  if (Math.abs(horizontalPosition) > Math.abs(verticalPosition)) {
    return horizontalPosition < 0 ? InputIntent.MoveLeft : InputIntent.MoveRight;
  }
  return verticalPosition < 0 ? InputIntent.RotateClockwise : InputIntent.RotateCounterClockwise;
}

const INTERACTIVE_ELEMENTS = 'button, a, input, select, textarea';

interface ActivePointer {
  readonly start: ScreenPoint;
  readonly startTimeMilliseconds: number;
}

/**
 * Touch controls on the play area, built on Pointer Events so touch, pen and mouse all work
 * (which also makes the touch controls testable with a mouse on desktop).
 */
export class TouchInputSource implements InputSource {
  attach(target: HTMLElement, onIntent: IntentHandler): DetachInput {
    const activePointers = new Map<number, ActivePointer>();

    const handlePointerDown = (event: PointerEvent): void => {
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
      }
      // Leave buttons inside the play area (start, resume) to behave like normal buttons.
      if (event.target instanceof Element && event.target.closest(INTERACTIVE_ELEMENTS) !== null) {
        return;
      }
      event.preventDefault();
      target.setPointerCapture(event.pointerId);
      activePointers.set(event.pointerId, {
        start: { x: event.clientX, y: event.clientY },
        startTimeMilliseconds: event.timeStamp,
      });
    };

    const handlePointerUp = (event: PointerEvent): void => {
      const pointer = activePointers.get(event.pointerId);
      if (pointer === undefined) {
        return;
      }
      activePointers.delete(event.pointerId);
      event.preventDefault();
      const intent = classifyGesture(
        {
          start: pointer.start,
          end: { x: event.clientX, y: event.clientY },
          durationMilliseconds: event.timeStamp - pointer.startTimeMilliseconds,
        },
        target.getBoundingClientRect(),
      );
      if (intent !== null) {
        onIntent(intent);
      }
    };

    const handlePointerCancel = (event: PointerEvent): void => {
      activePointers.delete(event.pointerId);
    };

    /** Stops long-press menus from appearing on the play area. */
    const preventContextMenu = (event: Event): void => {
      event.preventDefault();
    };

    target.addEventListener('pointerdown', handlePointerDown);
    target.addEventListener('pointerup', handlePointerUp);
    target.addEventListener('pointercancel', handlePointerCancel);
    target.addEventListener('contextmenu', preventContextMenu);

    return () => {
      target.removeEventListener('pointerdown', handlePointerDown);
      target.removeEventListener('pointerup', handlePointerUp);
      target.removeEventListener('pointercancel', handlePointerCancel);
      target.removeEventListener('contextmenu', preventContextMenu);
    };
  }
}
