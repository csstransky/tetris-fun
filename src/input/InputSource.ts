/**
 * What the player wants to do, independent of the device that expressed it. Every input device
 * translates its raw events into these intents.
 */
export const InputIntent = {
  MoveLeft: 'moveLeft',
  MoveRight: 'moveRight',
  RotateClockwise: 'rotateClockwise',
  RotateCounterClockwise: 'rotateCounterClockwise',
  /** Soft drop is held until the matching `SoftDropEnd`. Devices must always send both. */
  SoftDropStart: 'softDropStart',
  SoftDropEnd: 'softDropEnd',
  HardDrop: 'hardDrop',
  /** Swap the falling piece with the held one. */
  Hold: 'hold',
  TogglePause: 'togglePause',
  /** Start a new game, restart after game over, or resume from pause. */
  Confirm: 'confirm',
} as const;
export type InputIntent = (typeof InputIntent)[keyof typeof InputIntent];

export type IntentHandler = (intent: InputIntent) => void;

/** Stops listening, lets go of everything still held, and releases any timers. */
export type DetachInput = () => void;

/**
 * The contract every input device implements (keyboard, touch, and any future gamepad).
 * The rest of the app depends only on this interface, never on a concrete device.
 */
export interface InputSource {
  /**
   * Starts listening. Several sources can be attached at once; each reacts only to its own
   * device's events.
   *
   * @param target - The play area. A device may listen more widely (the keyboard listens on
   *   the target's whole window).
   * @param onIntent - Called with each intent as the player expresses it.
   * @returns A function that stops listening.
   */
  attach(target: HTMLElement, onIntent: IntentHandler): DetachInput;
}
