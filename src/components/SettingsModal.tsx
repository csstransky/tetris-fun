import { useEffect, useRef } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { updateEffectSettings, useEffectSettings } from '@/hooks/useEffectSettings.ts';
import frames from '@/components/PixelFrame.module.css';
import styles from '@/components/SettingsModal.module.css';

interface SettingsModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

interface SwitchProps {
  readonly label: string;
  readonly isOn: boolean;
  /** Words for each position, shown beside the switch. */
  readonly onText: string;
  readonly offText: string;
  readonly onChange: (isOn: boolean) => void;
}

/** A labeled pixel switch. */
const Switch = ({ label, isOn, onText, offText, onChange }: SwitchProps) => (
  <li className={styles.setting}>
    <span className={styles.label}>{label}</span>
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={label}
      className={styles.switch}
      onClick={() => {
        onChange(!isOn);
      }}
    >
      <span className={isOn ? styles.switchOn : styles.switchOff} />
      <span className={styles.state}>{isOn ? onText : offText}</span>
    </button>
  </li>
);

/** Keeps key and pointer presses inside the window from reaching the game's input. */
const stopAtWindow = (event: KeyboardEvent | PointerEvent): void => {
  event.stopPropagation();
};

/**
 * The settings window, drawn with the game's own panel, heading, font and buttons. A native
 * modal dialog: it traps focus, closes with Esc and dims the page behind it. Key presses inside
 * never reach the game, so Esc closes the window without also resuming play.
 */
export const SettingsModal = ({ isOpen, onClose }: SettingsModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const settings = useEffectSettings();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return;
    }
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      className={`${frames.panel} ${styles.dialog}`}
      aria-labelledby="settings-heading"
      onClose={onClose}
      onKeyDown={stopAtWindow}
      onKeyUp={stopAtWindow}
      onPointerDown={stopAtWindow}
    >
      <h2 id="settings-heading" className={frames.heading}>
        Settings
      </h2>
      <ul className={styles.settings}>
        <Switch
          label="Line clears"
          isOn={settings.lineClearEffects === 'full'}
          onText="Full"
          offText="Simple"
          onChange={(isOn) => {
            updateEffectSettings({ ...settings, lineClearEffects: isOn ? 'full' : 'simple' });
          }}
        />
        <Switch
          label="Shake"
          isOn={settings.screenShake}
          onText="On"
          offText="Off"
          onChange={(isOn) => {
            updateEffectSettings({ ...settings, screenShake: isOn });
          }}
        />
        <Switch
          label="Flashes"
          isOn={settings.flashes}
          onText="On"
          offText="Off"
          onChange={(isOn) => {
            updateEffectSettings({ ...settings, flashes: isOn });
          }}
        />
      </ul>
      <button
        type="button"
        className={`${frames.button} ${styles.done}`}
        onClick={() => {
          dialogRef.current?.close();
        }}
      >
        Done
      </button>
    </dialog>
  );
};
