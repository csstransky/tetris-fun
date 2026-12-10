import { useIsTouchPrimary } from '@/hooks/useGame.ts';
import frames from '@/components/PixelFrame.module.css';
import styles from '@/components/ControlsHint.module.css';

const KEYBOARD_CONTROLS: readonly (readonly [keys: string, action: string])[] = [
  ['Left Right, A D', 'Move'],
  ['Down, S', 'Soft drop'],
  ['Space', 'Hard drop'],
  ['Up, W', 'Rotate right'],
  ['Z, Q', 'Rotate left'],
  ['Esc, P', 'Pause'],
];

const TOUCH_CONTROLS: readonly (readonly [gesture: string, action: string])[] = [
  ['Drag sideways', 'Move'],
  ['Drag down', 'Soft drop'],
  ['Flick down', 'Hard drop'],
  ['Tap right half', 'Rotate right'],
  ['Tap left half', 'Rotate left'],
  ['Flick up', 'Hold'],
];

/** A legend for whichever controls fit the player's primary pointer. Display only. */
export const ControlsHint = () => {
  const isTouchPrimary = useIsTouchPrimary();
  const controls = isTouchPrimary ? TOUCH_CONTROLS : KEYBOARD_CONTROLS;

  return (
    <section className={`${frames.panel} ${styles.hint}`} aria-label="Controls">
      <h2 className={frames.heading}>Controls</h2>
      <dl className={styles.list}>
        {controls.map(([input, action]) => (
          <div key={input} className={styles.row}>
            <dt className={styles.input}>{input}</dt>
            <dd className={styles.action}>{action}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
