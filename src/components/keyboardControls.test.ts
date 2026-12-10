import { describe, expect, it } from 'vitest';
import { InputIntent } from '@/input/InputSource.ts';
import { KEY_BINDINGS } from '@/input/KeyboardInputSource.ts';
import type { KeyBinding } from '@/input/KeyboardInputSource.ts';
import { KEYBOARD_CONTROLS } from '@/components/keyboardControls.ts';

/** What the legend should call each binding. */
const describeBinding = (binding: KeyBinding): string => {
  switch (binding.kind) {
    case 'horizontal':
      return 'Move';
    case 'softDrop':
      return 'Soft drop';
    case 'press':
      return {
        [InputIntent.MoveLeft]: 'Move',
        [InputIntent.MoveRight]: 'Move',
        [InputIntent.RotateClockwise]: 'Rotate right',
        [InputIntent.RotateCounterClockwise]: 'Rotate left',
        [InputIntent.SoftDropStart]: 'Soft drop',
        [InputIntent.SoftDropEnd]: 'Soft drop',
        [InputIntent.HardDrop]: 'Hard drop',
        [InputIntent.Hold]: 'Hold',
        [InputIntent.TogglePause]: 'Pause',
        [InputIntent.Confirm]: 'Confirm',
      }[binding.intent];
  }
};

/** Bound keys the legend leaves out: Enter only starts a game, and one Shift key is enough. */
const UNLISTED_KEYS = ['Enter', 'ShiftRight'];

const listedKeys = KEYBOARD_CONTROLS.flatMap((row) =>
  row.keyGroups.flat().map((code) => [code, row.action] as const),
);

describe('keyboard controls legend', () => {
  it.each(listedKeys)('shows %s doing what it is bound to do: %s', (code, action) => {
    const binding = KEY_BINDINGS[code];
    expect(binding).toBeDefined();
    if (binding !== undefined) {
      expect(describeBinding(binding)).toBe(action);
    }
  });

  it('lists every bound key', () => {
    const listed = new Set(listedKeys.map(([code]) => code));
    const missing = Object.keys(KEY_BINDINGS).filter(
      (code) => !listed.has(code) && !UNLISTED_KEYS.includes(code),
    );
    expect(missing).toEqual([]);
  });
});
