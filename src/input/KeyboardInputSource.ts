import { DEFAULT_HANDLING, HorizontalDirection } from '@/engine/index.ts';
import type { HandlingSettings } from '@/engine/index.ts';
import { InputIntent } from '@/input/InputSource.ts';
import type { DetachInput, InputSource, IntentHandler } from '@/input/InputSource.ts';
import { isInsideInteractiveElement } from '@/input/interactiveElements.ts';

/**
 * Physical key codes (`KeyboardEvent.code`), so WASD stays in place on any keyboard layout.
 *
 * Arrows, Space, Z, X and C/Shift are the Tetris Guideline defaults; WASD and Q are alternates.
 * The guideline's Ctrl for rotating left is left out because browsers reserve Ctrl shortcuts.
 */
export const KEY_BINDINGS: Readonly<Record<string, KeyBinding>> = {
  ArrowLeft: { kind: 'horizontal', direction: HorizontalDirection.Left },
  KeyA: { kind: 'horizontal', direction: HorizontalDirection.Left },
  ArrowRight: { kind: 'horizontal', direction: HorizontalDirection.Right },
  KeyD: { kind: 'horizontal', direction: HorizontalDirection.Right },
  ArrowDown: { kind: 'softDrop' },
  KeyS: { kind: 'softDrop' },
  ArrowUp: { kind: 'press', intent: InputIntent.RotateClockwise },
  KeyX: { kind: 'press', intent: InputIntent.RotateClockwise },
  KeyW: { kind: 'press', intent: InputIntent.RotateClockwise },
  KeyZ: { kind: 'press', intent: InputIntent.RotateCounterClockwise },
  KeyQ: { kind: 'press', intent: InputIntent.RotateCounterClockwise },
  Space: { kind: 'press', intent: InputIntent.HardDrop },
  KeyC: { kind: 'press', intent: InputIntent.Hold },
  ShiftLeft: { kind: 'press', intent: InputIntent.Hold },
  ShiftRight: { kind: 'press', intent: InputIntent.Hold },
  Escape: { kind: 'press', intent: InputIntent.TogglePause },
  KeyP: { kind: 'press', intent: InputIntent.TogglePause },
  Enter: { kind: 'press', intent: InputIntent.Confirm },
};

export type KeyBinding =
  /** Moves once on press, then auto-repeats while held (DAS / ARR). */
  | { readonly kind: 'horizontal'; readonly direction: HorizontalDirection }
  /** Active for as long as the key is held. */
  | { readonly kind: 'softDrop' }
  /** Fires once per press; holding the key never repeats it. */
  | { readonly kind: 'press'; readonly intent: InputIntent };

/**
 * Which left/right keys are held and for how long, for delayed auto shift (DAS): a held key
 * moves once, waits `delayedAutoShiftMilliseconds`, then repeats every
 * `autoRepeatRateMilliseconds`.
 */
export interface AutoShiftState {
  /** Held directions in the order they were pressed; the last one is the active direction. */
  readonly heldDirections: readonly HorizontalDirection[];
  /** How long the active direction has been held. */
  readonly heldMilliseconds: number;
}

export const INITIAL_AUTO_SHIFT: AutoShiftState = { heldDirections: [], heldMilliseconds: 0 };

/** @returns The most recently pressed direction still held, or `undefined` if none is held. */
export const getActiveDirection = (state: AutoShiftState): HorizontalDirection | undefined => {
  return state.heldDirections.at(-1);
};

/**
 * Records a pressed direction. It becomes the active direction and starts charging from zero.
 * This only tracks timing: the caller sends the first move itself.
 */
export const pressDirection = (
  state: AutoShiftState,
  direction: HorizontalDirection,
): AutoShiftState => {
  return {
    heldDirections: [...state.heldDirections.filter((held) => held !== direction), direction],
    heldMilliseconds: 0,
  };
};

/**
 * Records a released direction. If it was active and the other direction is still held, that
 * one takes over and starts charging from zero.
 */
export const releaseDirection = (
  state: AutoShiftState,
  direction: HorizontalDirection,
): AutoShiftState => {
  const heldDirections = state.heldDirections.filter((held) => held !== direction);
  const activeChanged = getActiveDirection(state) === direction;
  return {
    heldDirections,
    heldMilliseconds: activeChanged ? 0 : state.heldMilliseconds,
  };
};

/**
 * @returns Automatic repeats due after holding for `heldMilliseconds`; `Infinity` once the
 *   delay has passed if the repeat rate is 0.
 */
const repeatsAfter = (heldMilliseconds: number, handling: HandlingSettings): number => {
  if (heldMilliseconds < handling.delayedAutoShiftMilliseconds) {
    return 0;
  }
  if (handling.autoRepeatRateMilliseconds <= 0) {
    return Number.POSITIVE_INFINITY;
  }
  const repeatingMilliseconds = heldMilliseconds - handling.delayedAutoShiftMilliseconds;
  return Math.floor(repeatingMilliseconds / handling.autoRepeatRateMilliseconds) + 1;
};

export interface AutoShiftAdvance {
  readonly state: AutoShiftState;
  /** Moves to make in the active direction this frame (Infinity = slide to the wall). */
  readonly moveCount: number;
}

/**
 * Advances the held-key timer.
 *
 * @returns The new state, and how many repeat moves became due during `elapsedMilliseconds`.
 *   The count does not depend on how the time is split into frames.
 */
export const advanceAutoShift = (
  state: AutoShiftState,
  elapsedMilliseconds: number,
  handling: HandlingSettings = DEFAULT_HANDLING,
): AutoShiftAdvance => {
  if (state.heldDirections.length === 0 || elapsedMilliseconds <= 0) {
    return { state, moveCount: 0 };
  }
  const heldMilliseconds = state.heldMilliseconds + elapsedMilliseconds;
  const repeatsBefore = repeatsAfter(state.heldMilliseconds, handling);
  const repeatsNow = repeatsAfter(heldMilliseconds, handling);
  const moveCount =
    repeatsNow === Number.POSITIVE_INFINITY
      ? repeatsBefore === Number.POSITIVE_INFINITY
        ? 0
        : Number.POSITIVE_INFINITY
      : repeatsNow - repeatsBefore;
  return { state: { ...state, heldMilliseconds }, moveCount };
};

/** Enough moves to cross the board, used when the auto repeat rate is instant. */
const SLIDE_TO_WALL_MOVES = 10;

/** Keys that press a focused button, as well as being game controls. */
const BUTTON_KEYS: ReadonlySet<string> = new Set(['Enter', 'Space']);

const intentForDirection = (direction: HorizontalDirection): InputIntent => {
  return direction === HorizontalDirection.Left ? InputIntent.MoveLeft : InputIntent.MoveRight;
};

/**
 * Keyboard controls (arrows + WASD). Listens on the whole window so focus doesn't matter, with one
 * exception: Enter and Space press a button the player reached with Tab. Any other game key, or a
 * click, gives them back to the game, so a button left focused never swallows a hard drop.
 *
 * Ignores the operating system's key repeat and times held left/right keys itself with
 * {@link advanceAutoShift}, so repeat speed is the same on every machine.
 */
export class KeyboardInputSource implements InputSource {
  readonly #handling: HandlingSettings;

  constructor(handling: HandlingSettings = DEFAULT_HANDLING) {
    this.#handling = handling;
  }

  attach(target: HTMLElement, onIntent: IntentHandler): DetachInput {
    const view = target.ownerDocument.defaultView;
    if (view === null) {
      return () => undefined;
    }

    let autoShift = INITIAL_AUTO_SHIFT;
    let isSoftDropHeld = false;
    let frameHandle: number | null = null;
    let previousTimestamp: number | null = null;
    let isTabbing = false;

    const emitMoves = (moveCount: number): void => {
      const direction = getActiveDirection(autoShift);
      if (direction === undefined) return;
      const count = Math.min(moveCount, SLIDE_TO_WALL_MOVES);
      for (let move = 0; move < count; move += 1) {
        onIntent(intentForDirection(direction));
      }
    };

    const runAutoShiftFrame = (timestamp: number): void => {
      const elapsed = previousTimestamp === null ? 0 : timestamp - previousTimestamp;
      previousTimestamp = timestamp;
      const advance = advanceAutoShift(autoShift, elapsed, this.#handling);
      autoShift = advance.state;
      emitMoves(advance.moveCount);
      frameHandle =
        autoShift.heldDirections.length > 0 ? view.requestAnimationFrame(runAutoShiftFrame) : null;
    };

    const ensureAutoShiftLoop = (): void => {
      if (frameHandle === null) {
        previousTimestamp = null;
        frameHandle = view.requestAnimationFrame(runAutoShiftFrame);
      }
    };

    const isForButton = (event: KeyboardEvent): boolean =>
      isTabbing && BUTTON_KEYS.has(event.code) && isInsideInteractiveElement(event.target);

    const stopTabbing = (): void => {
      isTabbing = false;
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.code === 'Tab') {
        isTabbing = true;
        return;
      }
      if (isForButton(event)) {
        return;
      }
      const binding = KEY_BINDINGS[event.code];
      if (binding === undefined || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      event.preventDefault();
      stopTabbing();
      if (event.repeat) {
        return;
      }
      switch (binding.kind) {
        case 'horizontal':
          autoShift = pressDirection(autoShift, binding.direction);
          onIntent(intentForDirection(binding.direction));
          ensureAutoShiftLoop();
          return;
        case 'softDrop':
          if (!isSoftDropHeld) {
            isSoftDropHeld = true;
            onIntent(InputIntent.SoftDropStart);
          }
          return;
        case 'press':
          onIntent(binding.intent);
          return;
      }
    };

    const handleKeyUp = (event: KeyboardEvent): void => {
      const binding = KEY_BINDINGS[event.code];
      if (binding === undefined || isForButton(event)) {
        return;
      }
      event.preventDefault();
      switch (binding.kind) {
        case 'horizontal':
          autoShift = releaseDirection(autoShift, binding.direction);
          return;
        case 'softDrop':
          if (isSoftDropHeld) {
            isSoftDropHeld = false;
            onIntent(InputIntent.SoftDropEnd);
          }
          return;
        case 'press':
          return;
      }
    };

    /** Keys released while the window is unfocused never send keyup, so release everything. */
    const releaseAll = (): void => {
      autoShift = INITIAL_AUTO_SHIFT;
      if (isSoftDropHeld) {
        isSoftDropHeld = false;
        onIntent(InputIntent.SoftDropEnd);
      }
    };

    view.addEventListener('keydown', handleKeyDown);
    view.addEventListener('keyup', handleKeyUp);
    view.addEventListener('blur', releaseAll);
    view.addEventListener('pointerdown', stopTabbing, { capture: true });

    return () => {
      view.removeEventListener('keydown', handleKeyDown);
      view.removeEventListener('keyup', handleKeyUp);
      view.removeEventListener('blur', releaseAll);
      view.removeEventListener('pointerdown', stopTabbing, { capture: true });
      releaseAll();
      if (frameHandle !== null) {
        view.cancelAnimationFrame(frameHandle);
      }
    };
  }
}
