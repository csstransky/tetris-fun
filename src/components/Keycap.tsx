import styles from '@/components/Keycap.module.css';

/** Keys drawn with an arrow sprite instead of text, with their spoken names. */
const ARROW_KEYS: Readonly<
  Record<string, { readonly className: string | undefined; readonly name: string }>
> = {
  ArrowLeft: { className: styles.arrowLeft, name: 'Left arrow' },
  ArrowRight: { className: styles.arrowRight, name: 'Right arrow' },
  ArrowUp: { className: styles.arrowUp, name: 'Up arrow' },
  ArrowDown: { className: styles.arrowDown, name: 'Down arrow' },
};

/** Legends that are not simply the letter in the key code. */
const TEXT_LEGENDS: Readonly<Record<string, string>> = {
  Escape: 'Esc',
  ShiftLeft: 'Shift',
  ShiftRight: 'Shift',
  Space: 'Space',
};

/** @example keyLegend('KeyQ'); // 'Q' */
const keyLegend = (code: string): string => TEXT_LEGENDS[code] ?? code.replace(/^Key/, '');

interface KeycapProps {
  /** The physical key, as in `KeyboardEvent.code`. */
  readonly code: string;
}

/**
 * One keyboard key drawn as a pixel-art key cap, with its legend: an arrow sprite for the arrow
 * keys, text for the rest. The space bar is long and, like a real one, carries no printed legend,
 * so its name is written in faint grey.
 */
export const Keycap = ({ code }: KeycapProps) => {
  const arrow = ARROW_KEYS[code];
  if (arrow !== undefined) {
    return (
      <kbd className={styles.keycap} aria-label={arrow.name}>
        <span className={`${styles.arrow} ${arrow.className ?? ''}`} />
      </kbd>
    );
  }
  const isSpaceBar = code === 'Space';
  return (
    <kbd className={`${styles.keycap} ${isSpaceBar ? styles.spaceBar : ''}`}>{keyLegend(code)}</kbd>
  );
};
