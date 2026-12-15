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

/** Where the board is on screen, measured when each finger lands. */
export interface BoardMeasurement {
  /** The board's rectangle. A tap rotates clockwise right of its centre line. */
  readonly bounds: Area;
  /** How wide one board column is, so a dragged piece follows the finger. */
  readonly columnWidthPixels: number;
}

/** A finger that never strays further than this from where it landed can still be a tap... */
export const TAP_MAXIMUM_MOVEMENT_PIXELS = 16;
/** ...if it lifts before this time. */
export const TAP_MAXIMUM_DURATION_MILLISECONDS = 400;
/**
 * A finger held still this long stops being a tap and soft-drops until it lifts. The same
 * threshold as the tap's, so a press is always exactly one of the two. Matches Android's
 * long-press timeout.
 */
export const HOLD_TO_DROP_MILLISECONDS = TAP_MAXIMUM_DURATION_MILLISECONDS;
/** A flick is judged on the finger's speed over this last stretch of the gesture... */
export const FLICK_WINDOW_MILLISECONDS = 100;
/** ...which must reach this speed (CSS pixels per millisecond)... */
export const FLICK_MINIMUM_SPEED = 0.6;
/** ...cover at least this distance... */
export const FLICK_MINIMUM_DISTANCE_PIXELS = 24;
/** ...and be at least this many times more vertical than horizontal. */
export const FLICK_MINIMUM_VERTICAL_RATIO = 2;
/**
 * A finger moving down at least this fast (CSS pixels per millisecond, over the flick window, and
 * as vertical as a flick) is starting a flick, and stops moving the piece sideways until it
 * lifts, so a flick's drift cannot shift the piece. Half the flick speed, so the lock engages
 * early in the swipe; a slow soft-drop drag stays below it and can still steer.
 */
export const FLICK_LOCK_MINIMUM_SPEED = FLICK_MINIMUM_SPEED / 2;
/** ...over at least this distance, so a resting finger's jitter never counts. */
export const FLICK_LOCK_MINIMUM_DISTANCE_PIXELS = 8;
/** Floor for the drag step, so a board that has not been laid out yet cannot stall the drag. */
const MINIMUM_COLUMN_WIDTH_PIXELS = 8;

interface Sample {
  readonly point: ScreenPoint;
  readonly timeMilliseconds: number;
}

/** How far the finger travelled over the flick window, up to a given sample. */
interface Motion {
  readonly horizontalDistance: number;
  /** Positive downwards. */
  readonly verticalDistance: number;
  /** Never less than 1, so it can divide. */
  readonly elapsedMilliseconds: number;
}

/** One finger, from touching down to lifting off. */
export interface TouchGesture {
  /** @returns The intents the movement produced, in order. */
  moveTo(point: ScreenPoint, timeMilliseconds: number): InputIntent[];
  /**
   * Called once {@link HOLD_TO_DROP_MILLISECONDS} after the finger landed, because a still finger
   * sends no events.
   *
   * @returns `SoftDropStart` if the finger is still where it landed, otherwise nothing.
   */
  holdStill(timeMilliseconds: number): InputIntent[];
  /** @returns The intents produced by lifting the finger, in order. */
  release(point: ScreenPoint, timeMilliseconds: number): InputIntent[];
  /** @returns `SoftDropEnd` if the gesture was soft-dropping, so the drop never sticks. */
  cancel(): InputIntent[];
}

/**
 * Tracks one finger, following the swipe controls of the official Tetris mobile app.
 *
 * - **Drag sideways** to move: one column per column width travelled, so the piece follows the
 *   finger.
 * - **Drag down** and keep the finger at least one column below where it landed to soft drop, or
 *   **hold the finger still** to soft drop until it lifts.
 * - **Flick down** to hard drop, **flick up** to hold. Once a finger moves down at
 *   {@link FLICK_LOCK_MINIMUM_SPEED}, it stops moving the piece sideways.
 * - **Tap** right of the board's centre to rotate clockwise, left of it to rotate
 *   counter-clockwise.
 */
export const createTouchGesture = (
  start: ScreenPoint,
  startTimeMilliseconds: number,
  board: BoardMeasurement,
): TouchGesture => {
  const columnWidth = Math.max(board.columnWidthPixels, MINIMUM_COLUMN_WIDTH_PIXELS);
  const boardCentreX = board.bounds.left + board.bounds.width / 2;
  let anchorX = start.x;
  let hasMovedPiece = false;
  let hasLeftTapRange = false;
  let isFlickingDown = false;
  let isDragDropping = false;
  let isHoldDropping = false;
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

  /**
   * Measures from the oldest earlier sample inside the flick window, or from the last sample
   * before it when the finger sent no movement during the window.
   */
  const recentMotion = (end: Sample): Motion => {
    const earlierSamples = samples.slice(0, -1);
    const windowStart = end.timeMilliseconds - FLICK_WINDOW_MILLISECONDS;
    const reference =
      earlierSamples.find((sample) => sample.timeMilliseconds >= windowStart) ??
      earlierSamples.at(-1) ??
      end;
    return {
      horizontalDistance: end.point.x - reference.point.x,
      verticalDistance: end.point.y - reference.point.y,
      elapsedMilliseconds: Math.max(1, end.timeMilliseconds - reference.timeMilliseconds),
    };
  };

  const isMostlyVertical = (motion: Motion): boolean => {
    return (
      Math.abs(motion.verticalDistance) >=
      Math.abs(motion.horizontalDistance) * FLICK_MINIMUM_VERTICAL_RATIO
    );
  };

  const isStartingFlickDown = (motion: Motion): boolean => {
    return (
      motion.verticalDistance >= FLICK_LOCK_MINIMUM_DISTANCE_PIXELS &&
      isMostlyVertical(motion) &&
      motion.verticalDistance / motion.elapsedMilliseconds >= FLICK_LOCK_MINIMUM_SPEED
    );
  };

  /** @returns The flick's intent, or `null` when the gesture did not end in a flick. */
  const classifyFlick = (end: Sample): InputIntent | null => {
    const motion = recentMotion(end);
    const verticalDistance = Math.abs(motion.verticalDistance);
    const isFlick =
      verticalDistance >= FLICK_MINIMUM_DISTANCE_PIXELS &&
      isMostlyVertical(motion) &&
      verticalDistance / motion.elapsedMilliseconds >= FLICK_MINIMUM_SPEED;
    if (!isFlick) {
      return null;
    }
    return motion.verticalDistance > 0 ? InputIntent.HardDrop : InputIntent.Hold;
  };

  /**
   * Soft drop has two causes, dragging down and holding still; the engine hears only when the
   * combination turns on or off.
   *
   * @returns `SoftDropStart` or `SoftDropEnd` if the combined state changed, otherwise nothing.
   */
  const syncSoftDrop = (): InputIntent[] => {
    const shouldSoftDrop = isDragDropping || isHoldDropping;
    if (shouldSoftDrop === isSoftDropping) {
      return [];
    }
    isSoftDropping = shouldSoftDrop;
    return [shouldSoftDrop ? InputIntent.SoftDropStart : InputIntent.SoftDropEnd];
  };

  const endSoftDrop = (): InputIntent[] => {
    isDragDropping = false;
    isHoldDropping = false;
    return syncSoftDrop();
  };

  const stepSideways = (point: ScreenPoint): InputIntent[] => {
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
    return intents;
  };

  return {
    moveTo(point, timeMilliseconds) {
      recordSample(point, timeMilliseconds);
      if (isStartingFlickDown(recentMotion({ point, timeMilliseconds }))) {
        isFlickingDown = true;
      }
      const intents = isFlickingDown ? [] : stepSideways(point);

      const downwardDistance = point.y - start.y;
      const isMostlyDownward = downwardDistance >= Math.abs(point.x - start.x);
      isDragDropping = downwardDistance >= columnWidth && (isDragDropping || isMostlyDownward);
      intents.push(...syncSoftDrop());
      return intents;
    },

    holdStill(timeMilliseconds) {
      const hasStayedStill = !hasLeftTapRange && !hasMovedPiece;
      const hasHeldLongEnough =
        timeMilliseconds - startTimeMilliseconds >= HOLD_TO_DROP_MILLISECONDS;
      if (!hasStayedStill || !hasHeldLongEnough) {
        return [];
      }
      isHoldDropping = true;
      return syncSoftDrop();
    },

    release(point, timeMilliseconds) {
      recordSample(point, timeMilliseconds);
      const isTap =
        !hasLeftTapRange &&
        !hasMovedPiece &&
        !isHoldDropping &&
        timeMilliseconds - startTimeMilliseconds < TAP_MAXIMUM_DURATION_MILLISECONDS;
      const intents = endSoftDrop();

      const flick = classifyFlick({ point, timeMilliseconds });
      if (flick !== null) {
        intents.push(flick);
        return intents;
      }

      if (isTap) {
        intents.push(
          start.x >= boardCentreX
            ? InputIntent.RotateClockwise
            : InputIntent.RotateCounterClockwise,
        );
      }
      return intents;
    },

    cancel() {
      return endSoftDrop();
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

const INTERACTIVE_ELEMENTS = 'button, a, input, select, textarea';

const isInsideInteractiveElement = (eventTarget: EventTarget | null): boolean => {
  return eventTarget instanceof Element && eventTarget.closest(INTERACTIVE_ELEMENTS) !== null;
};

interface Finger {
  readonly gesture: TouchGesture;
  /** Fires {@link TouchGesture.holdStill}; cleared when the finger lifts. */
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

  /**
   * @param measureBoard - Returns where the board currently is on screen, or `null` before it is
   *   laid out (presses are then ignored). Measured when each finger lands.
   */
  constructor(measureBoard: () => BoardMeasurement | null) {
    this.#measureBoard = measureBoard;
  }

  attach(target: HTMLElement, onIntent: IntentHandler): DetachInput {
    const view = target.ownerDocument.defaultView;
    if (view === null) {
      return () => undefined;
    }
    const fingers = new Map<number, Finger>();

    const emit = (intents: readonly InputIntent[]): void => {
      for (const intent of intents) {
        onIntent(intent);
      }
    };

    /** @returns The finger's gesture, now forgotten and with its timer cleared. */
    const takeGesture = (pointerId: number): TouchGesture | undefined => {
      const finger = fingers.get(pointerId);
      if (finger === undefined) {
        return undefined;
      }
      fingers.delete(pointerId);
      view.clearTimeout(finger.holdTimer);
      return finger.gesture;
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
      emit(takeGesture(event.pointerId)?.cancel() ?? []);
      const gesture = createTouchGesture(point, event.timeStamp, board);
      const holdTimer = view.setTimeout(() => {
        emit(gesture.holdStill(view.performance.now()));
      }, HOLD_TO_DROP_MILLISECONDS);
      fingers.set(event.pointerId, { gesture, holdTimer });
    };

    const handlePointerMove = (event: PointerEvent): void => {
      const finger = fingers.get(event.pointerId);
      if (finger !== undefined) {
        emit(finger.gesture.moveTo({ x: event.clientX, y: event.clientY }, event.timeStamp));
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

    const handlePointerCancel = (event: PointerEvent): void => {
      emit(takeGesture(event.pointerId)?.cancel() ?? []);
    };

    /** Stops long-press menus from appearing on the game screen. */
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
      for (const pointerId of [...fingers.keys()]) {
        emit(takeGesture(pointerId)?.cancel() ?? []);
      }
    };
  }
}
