import { updateEffectSettings, useEffectSettings } from '@/hooks/useEffectSettings.ts';
import { updateParticleSetting, useParticleSetting } from '@/hooks/useParticleSetting.ts';
import { useModalDialog } from '@/hooks/useModalDialog.ts';
import { ParticleSetting } from '@/lib/particleSetting.ts';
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

interface WordChoiceProps<Value extends string> {
  readonly label: string;
  /** Each value with the word shown for it. */
  readonly options: readonly (readonly [value: Value, text: string])[];
  readonly value: Value;
  readonly onChange: (value: Value) => void;
}

/** A labeled row of words to pick one from, drawn like the track of a switch. */
const WordChoice = <Value extends string>({
  label,
  options,
  value,
  onChange,
}: WordChoiceProps<Value>) => (
  <li className={styles.setting}>
    <span className={styles.label}>{label}</span>
    <div role="radiogroup" aria-label={label} className={styles.choice}>
      {options.map(([option, text]) => (
        <label key={option} className={styles.option}>
          <input
            type="radio"
            name={label}
            className={styles.radio}
            checked={option === value}
            onChange={() => {
              onChange(option);
            }}
          />
          {text}
        </label>
      ))}
    </div>
  </li>
);

const PARTICLE_OPTIONS = [
  [ParticleSetting.Moving, 'Moving'],
  [ParticleSetting.Still, 'Still'],
  [ParticleSetting.Off, 'Off'],
] as const;

/**
 * The settings window, drawn with the game's own panel, heading, font and buttons. A native
 * modal dialog: it traps focus, closes with Esc and dims the page behind it. The game stops
 * listening to input while it is open (see `App`), so Esc closes the window without also resuming
 * play.
 */
export const SettingsModal = ({ isOpen, onClose }: SettingsModalProps) => {
  const dialogRef = useModalDialog(isOpen);
  const settings = useEffectSettings();
  const particleSetting = useParticleSetting();

  return (
    <dialog
      ref={dialogRef}
      className={`${frames.panel} ${styles.dialog}`}
      aria-labelledby="settings-heading"
      onClose={onClose}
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
        <WordChoice
          label="Particles"
          options={PARTICLE_OPTIONS}
          value={particleSetting}
          onChange={updateParticleSetting}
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
