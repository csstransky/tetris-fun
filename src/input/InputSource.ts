/**
 * What the player wants to do, independent of the device that expressed it. Every input device
 * translates its raw events into these intents.
 */
export const InputIntent = {
  MoveLeft: 'moveLeft',
  MoveRight: 'moveRight',
  RotateClockwise: 'rotateClockwise',
  RotateCounterClockwise: 'rotateCounterClockwise',
  SoftDropStart: 'softDropStart',
  SoftDropEnd: 'softDropEnd',
  HardDrop: 'hardDrop',
  TogglePause: 'togglePause',
  /** Start a new game, restart after game over, or resume from pause. */
  Confirm: 'confirm',
} as const;
export type InputIntent = (typeof InputIntent)[keyof typeof InputIntent];

export type IntentHandler = (intent: InputIntent) => void;

/** Stops listening and releases any timers. */
export type DetachInput = () => void;

/**
 * The contract every input device implements (keyboard, touch, and any future gamepad).
 * The rest of the app depends only on this interface, never on a concrete device.
 */
export interface InputSource {
  attach(target: HTMLElement, onIntent: IntentHandler): DetachInput;
}
