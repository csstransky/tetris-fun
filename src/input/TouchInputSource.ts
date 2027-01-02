import { InputIntent } from '@/input/InputSource.ts';
import type { DetachInput, InputSource, IntentHandler } from '@/input/InputSource.ts';
import { isInsideInteractiveElement } from '@/input/interactiveElements.ts';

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

/** Where the board is on screen, measured when each finger lands. */
export interface BoardMeasurement {
  /** The board's rectangle. A tap rotates clockwise right of its center line. */
  readonly bounds: Area;
  /** How wide one board column is, so a dragged piece follows the finger. */
  readonly columnWidthPixels: number;
}

/** A finger that never strays further than this from where it landed is holding still. */
export const TAP_MAXIMUM_MOVEMENT_PIXELS = 16;
/** A still finger that lifts before this time taps; one that stays down longer soft-drops. */
export const TAP_MAXIMUM_DURATION_MILLISECONDS = 400;
/** A swipe is judged on the finger's movement over this last stretch of the gesture... */
export const SWIPE_WINDOW_MILLISECONDS = 100;
/** ...which must cover at least this distance vertically... */
export const SWIPE_MINIMUM_DISTANCE_PIXELS = 24;
/** ...and be at least this many times more vertical than horizontal. */
export const SWIPE_MINIMUM_VERTICAL_RATIO = 2;
/** Lifting during a swipe at least this fast (CSS pixels per millisecond) is a flick. */
export const FLICK_MINIMUM_SPEED = 0.6;
/**
 * Swiping down at least this fast stops the finger from moving the piece sideways until it lifts,
 * so a flick's drift cannot shift the piece. Slower drags can soft drop and steer together.
 */
export const FLICK_LOCK_MINIMUM_SPEED = FLICK_MINIMUM_SPEED / 2;

interface Sample {
  readonly point: ScreenPoint;
  readonly timeMilliseconds: number;
}

/** One finger, from touching down to lifting off. Every method returns the intents it produced. */
export interface TouchGesture {
  moveTo(point: ScreenPoint, timeMilliseconds: number): InputIntent[];
  /**
   * Call once the finger has been down for {@link TAP_MAXIMUM_DURATION_MILLISECONDS}. A still
   * finger sends no events, so the gesture cannot notice by itself.
   */
  holdStill(): InputIntent[];
  /** Makes the sideways moves that were held back while no piece could move. */
  catchUp(): InputIntent[];
  release(point: ScreenPoint, timeMilliseconds: number): InputIntent[];
  /** Ends any soft drop, so it never sticks when the browser takes the finger away. */
  cancel(): InputIntent[];
}

/**
 * Tracks one finger, following the swipe controls of the official Tetris mobile app.
 *
 * - **Drag sideways** to move: one column per column width traveled, so the piece follows the
 *   finger.
 * - **Drag down** and keep the finger at least one column below where it landed to soft drop, or
 *   **hold the finger still** to soft drop until it lifts.
 * - **Flick down** to hard drop, **flick up** to hold.
 * - **Tap** right of the board's center to rotate clockwise, left of it to rotate
 *   counter-clockwise.
 *
 * @param canMovePiece - While it returns `false` (the line-clear pause), sideways moves are held
 *   back instead of lost, so the next piece can still catch up with the finger.
 */
export const createTouchGesture = (
  start: ScreenPoint,
  startTimeMilliseconds: number,
  { bounds, columnWidthPixels }: BoardMeasurement,
  canMovePiece: () => boolean = () => true,
): TouchGesture => {
  let latestSample: Sample = { point: start, timeMilliseconds: startTimeMilliseconds };
  let recentSamples: readonly Sample[] = [latestSample];
  let anchorX = start.x;
  let hasStayedStill = true;
  let isFlickingDown = false;
  let isHoldDropping = false;
  let isSoftDropping = false;

  /**
   * Records where the finger is now.
   *
   * @returns The speed of the vertical swipe in progress, in CSS pixels per millisecond: positive
   *   downwards, negative upwards, and 0 when the recent movement is too short or too sideways.
   */
  const trackVerticalSwipe = (point: ScreenPoint, timeMilliseconds: number): number => {
    const windowStart = timeMilliseconds - SWIPE_WINDOW_MILLISECONDS;
    recentSamples = recentSamples.filter((sample) => sample.timeMilliseconds >= windowStart);
    const origin = recentSamples[0] ?? latestSample;
    latestSample = { point, timeMilliseconds };
    recentSamples = [...recentSamples, latestSample];

    if (Math.hypot(point.x - start.x, point.y - start.y) > TAP_MAXIMUM_MOVEMENT_PIXELS) {
      hasStayedStill = false;
    }

    const horizontalDistance = Math.abs(point.x - origin.point.x);
    const verticalDistance = point.y - origin.point.y;
    const isVerticalSwipe =
      Math.abs(verticalDistance) >= SWIPE_MINIMUM_DISTANCE_PIXELS &&
      Math.abs(verticalDistance) >= horizontalDistance * SWIPE_MINIMUM_VERTICAL_RATIO;
    const elapsedMilliseconds = Math.max(1, timeMilliseconds - origin.timeMilliseconds);
    return isVerticalSwipe ? verticalDistance / elapsedMilliseconds : 0;
  };

  const stepSideways = (point: ScreenPoint): InputIntent[] => {
    const columnOffset = Math.trunc((point.x - anchorX) / columnWidthPixels);
    if (columnOffset === 0) {
      return [];
    }
    hasStayedStill = false;
    if (!canMovePiece()) {
      return [];
    }
    anchorX += columnOffset * columnWidthPixels;
    const intent = columnOffset > 0 ? InputIntent.MoveRight : InputIntent.MoveLeft;
    return Array.from({ length: Math.abs(columnOffset) }, () => intent);
  };

  const setSoftDrop = (isActive: boolean): InputIntent[] => {
    if (isActive === isSoftDropping) {
      return [];
    }
    isSoftDropping = isActive;
    return [isActive ? InputIntent.SoftDropStart : InputIntent.SoftDropEnd];
  };

  return {
    moveTo(point, timeMilliseconds) {
      if (trackVerticalSwipe(point, timeMilliseconds) >= FLICK_LOCK_MINIMUM_SPEED) {
        isFlickingDown = true;
      }
      const moves = isFlickingDown ? [] : stepSideways(point);

      const downwardDistance = point.y - start.y;
      const isMostlyDownward = downwardDistance >= Math.abs(point.x - start.x);
      const isDraggedDown =
        downwardDistance >= columnWidthPixels && (isSoftDropping || isMostlyDownward);
      return [...moves, ...setSoftDrop(isHoldDropping || isDraggedDown)];
    },

    holdStill() {
      if (!hasStayedStill) {
        return [];
      }
      isHoldDropping = true;
      return setSoftDrop(true);
    },

    catchUp() {
      return isFlickingDown ? [] : stepSideways(latestSample.point);
    },

    release(point, timeMilliseconds) {
      const swipeSpeed = trackVerticalSwipe(point, timeMilliseconds);
      const intents = setSoftDrop(false);
      if (swipeSpeed >= FLICK_MINIMUM_SPEED) {
        return [...intents, InputIntent.HardDrop];
      }
      if (swipeSpeed <= -FLICK_MINIMUM_SPEED) {
        return [...intents, InputIntent.Hold];
      }
      const heldMilliseconds = timeMilliseconds - startTimeMilliseconds;
      if (hasStayedStill && heldMilliseconds < TAP_MAXIMUM_DURATION_MILLISECONDS) {
        const isRightOfCenter = start.x >= bounds.left + bounds.width / 2;
        return [
          ...intents,
          isRightOfCenter ? InputIntent.RotateClockwise : InputIntent.RotateCounterClockwise,
        ];
      }
      return intents;
    },

    cancel() {
      return setSoftDrop(false);
    },
  };
};

/**
 * Touch and pen work anywhere on the game screen. The mouse only works on the board, so clicking
 * around a desktop page does not move pieces.
 *
 * @param pointerType - `PointerEvent.pointerType`: `'mouse'`, `'touch'` or `'pen'`.
 */
export const acceptsPress = (pointerType: string, point: ScreenPoint, board: Area): boolean => {
  if (pointerType !== 'mouse') {
    return true;
  }
  return (
    point.x >= board.left &&
    point.x <= board.left + board.width &&
    point.y >= board.top &&
    point.y <= board.top + board.height
  );
};

interface Finger {
  readonly gesture: TouchGesture;
  /** Calls {@link TouchGesture.holdStill}; cleared when the finger lifts. */
  readonly holdTimer: number;
}

/**
 * Touch controls on the whole game screen, one {@link createTouchGesture} per finger, so a second
 * finger can tap to rotate while the first one drags.
 *
 * Built on Pointer Events, so touch, pen and mouse all work; see {@link acceptsPress} for where
 * each is accepted. Presses that start on a button or link (Hold, Pause, Start, Resume) are left
 * to the element.
 */
export class TouchInputSource implements InputSource {
  readonly #measureBoard: () => BoardMeasurement | null;
  readonly #canMovePiece: () => boolean;

  /**
   * @param measureBoard - Returns where the board currently is on screen, or `null` before it is
   *   laid out (presses are then ignored). Measured when each finger lands.
   * @param canMovePiece - Returns `false` while there is no piece to move, as in the line-clear
   *   pause. Fingers dragged meanwhile move the next piece as soon as it returns `true`.
   */
  constructor(
    measureBoard: () => BoardMeasurement | null,
    canMovePiece: () => boolean = () => true,
  ) {
    this.#measureBoard = measureBoard;
    this.#canMovePiece = canMovePiece;
  }

  attach(target: HTMLElement, onIntent: IntentHandler): DetachInput {
    const fingers = new Map<number, Finger>();
    let catchUpHandle: number | null = null;

    const emit = (intents: readonly InputIntent[]): void => {
      for (const intent of intents) {
        onIntent(intent);
      }
    };

    /** Waits until a piece can move again, then moves it to where the fingers are. */
    const catchUpWhenPossible = (): void => {
      catchUpHandle = null;
      if (fingers.size === 0) {
        return;
      }
      if (!this.#canMovePiece()) {
        catchUpHandle = window.requestAnimationFrame(catchUpWhenPossible);
        return;
      }
      for (const { gesture } of fingers.values()) {
        emit(gesture.catchUp());
      }
    };

    /** Forgets the finger and stops its timer. */
    const takeGesture = (pointerId: number): TouchGesture | undefined => {
      const finger = fingers.get(pointerId);
      fingers.delete(pointerId);
      window.clearTimeout(finger?.holdTimer);
      return finger?.gesture;
    };

    const handlePointerDown = (event: PointerEvent): void => {
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
      }
      if (isInsideInteractiveElement(event.target)) {
        return;
      }
      const board = this.#measureBoard();
      const point = { x: event.clientX, y: event.clientY };
      if (board === null || !acceptsPress(event.pointerType, point, board.bounds)) {
        return;
      }
      event.preventDefault();
      target.setPointerCapture(event.pointerId);
      const gesture = createTouchGesture(point, event.timeStamp, board, this.#canMovePiece);
      const holdTimer = window.setTimeout(() => {
        emit(gesture.holdStill());
      }, TAP_MAXIMUM_DURATION_MILLISECONDS);
      fingers.set(event.pointerId, { gesture, holdTimer });
    };

    const handlePointerMove = (event: PointerEvent): void => {
      const finger = fingers.get(event.pointerId);
      if (finger !== undefined) {
        emit(finger.gesture.moveTo({ x: event.clientX, y: event.clientY }, event.timeStamp));
        if (!this.#canMovePiece()) {
          catchUpHandle ??= window.requestAnimationFrame(catchUpWhenPossible);
        }
      }
    };

    const handlePointerUp = (event: PointerEvent): void => {
      const gesture = takeGesture(event.pointerId);
      if (gesture === undefined) {
        return;
      }
      event.preventDefault();
      emit(gesture.release({ x: event.clientX, y: event.clientY }, event.timeStamp));
    };

    const cancelGesture = (pointerId: number): void => {
      emit(takeGesture(pointerId)?.cancel() ?? []);
    };

    const handlePointerCancel = (event: PointerEvent): void => {
      cancelGesture(event.pointerId);
    };

    /** Stops long-press menus from appearing, but leaves the mouse its right-click menu. */
    const preventLongPressMenu = (event: PointerEvent): void => {
      if (event.pointerType !== 'mouse') {
        event.preventDefault();
      }
    };

    target.addEventListener('pointerdown', handlePointerDown);
    target.addEventListener('pointermove', handlePointerMove);
    target.addEventListener('pointerup', handlePointerUp);
    target.addEventListener('pointercancel', handlePointerCancel);
    target.addEventListener('contextmenu', preventLongPressMenu);

    return () => {
      target.removeEventListener('pointerdown', handlePointerDown);
      target.removeEventListener('pointermove', handlePointerMove);
      target.removeEventListener('pointerup', handlePointerUp);
      target.removeEventListener('pointercancel', handlePointerCancel);
      target.removeEventListener('contextmenu', preventLongPressMenu);
      if (catchUpHandle !== null) {
        window.cancelAnimationFrame(catchUpHandle);
      }
      for (const pointerId of fingers.keys()) {
        cancelGesture(pointerId);
      }
    };
  }
}
