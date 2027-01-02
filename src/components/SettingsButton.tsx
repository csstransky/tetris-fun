import type { GameController } from '@/runtime/GameController.ts';
import frames from '@/components/PixelFrame.module.css';
import styles from '@/components/IconButton.module.css';

interface SettingsButtonProps {
  readonly controller: GameController;
  readonly onOpen: () => void;
}

/** A wrench that pauses a running game and opens the settings window. */
export const SettingsButton = ({ controller, onOpen }: SettingsButtonProps) => (
  <button
    type="button"
    className={`${frames.button} ${styles.iconButton}`}
    onClick={() => {
      controller.pause();
      onOpen();
    }}
    aria-label="Settings"
    aria-haspopup="dialog"
  >
    <span className={`${styles.icon} ${styles.wrenchIcon}`} />
  </button>
);
