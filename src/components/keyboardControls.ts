/** One line of the controls legend: the keys that do something, and what they do. */
export interface ControlsRow {
  /**
   * Physical key codes (`KeyboardEvent.code`). Each inner list is drawn as one cluster of keys,
   * with a wider gap between clusters, so the main keys and their alternates read as separate
   * sets.
   */
  readonly keyGroups: readonly (readonly string[])[];
  readonly action: string;
}

/** The keyboard legend. A test checks it against the real bindings in `KeyboardInputSource`. */
export const KEYBOARD_CONTROLS: readonly ControlsRow[] = [
  {
    keyGroups: [
      ['ArrowLeft', 'ArrowRight'],
      ['KeyA', 'KeyD'],
    ],
    action: 'Move',
  },
  { keyGroups: [['ArrowDown'], ['KeyS']], action: 'Soft drop' },
  { keyGroups: [['Space']], action: 'Hard drop' },
  { keyGroups: [['ArrowUp', 'KeyX'], ['KeyW']], action: 'Rotate right' },
  { keyGroups: [['KeyZ'], ['KeyQ']], action: 'Rotate left' },
  { keyGroups: [['KeyC', 'ShiftLeft']], action: 'Hold' },
  { keyGroups: [['Escape', 'KeyP']], action: 'Pause' },
];

/** The touch legend, shown in place of the keyboard one when the main pointer is a finger. */
export const TOUCH_CONTROLS: readonly (readonly [gesture: string, action: string])[] = [
  ['Drag sideways', 'Move'],
  ['Drag down', 'Soft drop'],
  ['Hold still', 'Soft drop'],
  ['Flick down', 'Hard drop'],
  ['Tap right side', 'Rotate right'],
  ['Tap left side', 'Rotate left'],
  ['Flick up', 'Hold'],
];
