import type { ReactNode } from 'react';
import styles from '@gallery/Choice.module.css';

interface ToggleButtonProps {
  readonly isPressed?: boolean;
  readonly onClick: () => void;
  readonly children: ReactNode;
}

/** A plain gallery button, lit while `isPressed`. */
export const GalleryButton = ({ isPressed, onClick, children }: ToggleButtonProps) => (
  <button type="button" className={styles.option} aria-pressed={isPressed} onClick={onClick}>
    {children}
  </button>
);

interface ChoiceProps<Value> {
  readonly label: string;
  /** Each value to choose from with the word on its button. */
  readonly options: readonly (readonly [value: Value, text: string])[];
  readonly value: Value;
  readonly onChange: (value: Value) => void;
}

/** A labeled row of buttons, one of them lit. Shared by the gallery pages. */
export const Choice = <Value,>({ label, options, value, onChange }: ChoiceProps<Value>) => (
  <fieldset className={styles.choice}>
    <legend>{label}</legend>
    {options.map(([option, text]) => (
      <GalleryButton
        key={text}
        isPressed={option === value}
        onClick={() => {
          onChange(option);
        }}
      >
        {text}
      </GalleryButton>
    ))}
  </fieldset>
);
