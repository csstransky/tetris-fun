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
  ['Tap left, right', 'Move'],
  ['Tap top', 'Rotate right'],
  ['Tap bottom', 'Rotate left'],
  ['Swipe down', 'Hard drop'],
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
