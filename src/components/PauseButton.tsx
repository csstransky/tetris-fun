import { GameStatus } from '@/engine/index.ts';
import { InputIntent } from '@/input/InputSource.ts';
import { useGameSelector } from '@/hooks/useGame.ts';
import type { GameController } from '@/runtime/GameController.ts';
import frames from '@/components/PixelFrame.module.css';
import styles from '@/components/IconButton.module.css';

interface PauseButtonProps {
  readonly controller: GameController;
}

/**
 * Pauses and resumes for touch players, showing a play icon while paused. Disabled outside a
 * game.
 */
export const PauseButton = ({ controller }: PauseButtonProps) => {
  const status = useGameSelector(controller, (state) => state.status);

  const canPause = status === GameStatus.Playing || status === GameStatus.Paused;
  const isPaused = status === GameStatus.Paused;

  return (
    <button
      type="button"
      className={`${frames.button} ${styles.iconButton}`}
      disabled={!canPause}
      onClick={() => {
        controller.handleIntent(InputIntent.TogglePause);
      }}
      aria-label={isPaused ? 'Resume' : 'Pause'}
    >
      <span className={`${styles.icon} ${isPaused ? styles.playIcon : styles.pauseIcon}`} />
    </button>
  );
};
