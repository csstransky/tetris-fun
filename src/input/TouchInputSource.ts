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

/** One finished pointer press, from pointer down to pointer up. */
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
 * Turns a finished touch into an intent.
 *
 * - A quick downward swipe hard-drops.
 * - A tap is classified by which triangle of `area` it lands in. The triangles are split by
 *   the area's own diagonals, not 45° lines, so they stretch with its aspect ratio: left/right
 *   move, top rotates clockwise, bottom rotates counter-clockwise.
 * - Anything else (a slow drag, a sideways swipe) is ignored.
 *
 * @returns The intent, or `null` when the gesture means nothing.
 */
export const classifyGesture = (gesture: Gesture, area: Area): InputIntent | null => {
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

  const horizontalPosition = (gesture.start.x - (area.left + area.width / 2)) / (area.width / 2);
  const verticalPosition = (gesture.start.y - (area.top + area.height / 2)) / (area.height / 2);

  if (Math.abs(horizontalPosition) > Math.abs(verticalPosition)) {
    return horizontalPosition < 0 ? InputIntent.MoveLeft : InputIntent.MoveRight;
  }
  return verticalPosition < 0 ? InputIntent.RotateClockwise : InputIntent.RotateCounterClockwise;
};

const INTERACTIVE_ELEMENTS = 'button, a, input, select, textarea';

const isInsideInteractiveElement = (eventTarget: EventTarget | null): boolean => {
  return eventTarget instanceof Element && eventTarget.closest(INTERACTIVE_ELEMENTS) !== null;
};

interface ActivePointer {
  readonly start: ScreenPoint;
  readonly startTimeMilliseconds: number;
}

/**
 * Touch controls on the play area, using {@link classifyGesture}.
 *
 * Built on Pointer Events, so touch, pen and mouse all work and the controls can be tried with a
 * mouse on desktop. Presses that start on a button or link inside the play area (such as Start or
 * Resume) are left to the element.
 */
export class TouchInputSource implements InputSource {
  attach(target: HTMLElement, onIntent: IntentHandler): DetachInput {
    const activePointers = new Map<number, ActivePointer>();

    const handlePointerDown = (event: PointerEvent): void => {
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
      }
      if (isInsideInteractiveElement(event.target)) {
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
