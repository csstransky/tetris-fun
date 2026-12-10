import { useIsTouchPrimary } from '@/hooks/useGame.ts';
import styles from '@/components/ControlsHint.module.css';

const KEYBOARD_CONTROLS: readonly (readonly [keys: string, action: string])[] = [
  ['← → / A D', 'Move'],
  ['↓ / S', 'Soft drop'],
  ['Space', 'Hard drop'],
  ['↑ / W', 'Rotate ↻'],
  ['Z / Q', 'Rotate ↺'],
  ['Esc / P', 'Pause'],
];

const TOUCH_CONTROLS: readonly (readonly [gesture: string, action: string])[] = [
  ['Tap left / right', 'Move'],
  ['Tap top', 'Rotate ↻'],
  ['Tap bottom', 'Rotate ↺'],
  ['Swipe down', 'Hard drop'],
];

/** A legend for whichever controls fit the player's primary pointer. Display only. */
export const ControlsHint = () => {
  const isTouchPrimary = useIsTouchPrimary();
  const controls = isTouchPrimary ? TOUCH_CONTROLS : KEYBOARD_CONTROLS;

  return (
    <section className={styles.hint} aria-label="Controls">
      <h2 className={styles.heading}>Controls</h2>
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
