import { useIsTouchPrimary } from '@/hooks/useGame.ts';
import frames from '@/components/PixelFrame.module.css';
import styles from '@/components/ControlsHint.module.css';
import { Keycap } from '@/components/Keycap.tsx';
import { KEYBOARD_CONTROLS, TOUCH_CONTROLS } from '@/components/keyboardControls.ts';

/**
 * A legend for whichever controls fit the player's primary pointer: pixel-art keys for a keyboard,
 * plain text for touch. Display only.
 */
export const ControlsHint = () => {
  const isTouchPrimary = useIsTouchPrimary();

  return (
    <section className={`${frames.panel} ${styles.hint}`} aria-label="Controls">
      <h2 className={frames.heading}>Controls</h2>
      <dl className={styles.list}>
        {isTouchPrimary
          ? TOUCH_CONTROLS.map(([gesture, action]) => (
              <div key={gesture} className={styles.row}>
                <dt className={styles.gesture}>{gesture}</dt>
                <dd className={styles.action}>{action}</dd>
              </div>
            ))
          : KEYBOARD_CONTROLS.map(({ keyGroups, action }) => (
              <div key={action} className={styles.row}>
                <dt className={styles.keys}>
                  {keyGroups.map((group) => (
                    <span key={group.join()} className={styles.keyGroup}>
                      {group.map((code) => (
                        <Keycap key={code} code={code} />
                      ))}
                    </span>
                  ))}
                </dt>
                <dd className={styles.action}>{action}</dd>
              </div>
            ))}
      </dl>
    </section>
  );
};
