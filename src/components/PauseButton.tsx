import { GameStatus } from '@/engine/index.ts';
import { InputIntent } from '@/input/InputSource.ts';
import { useGameSelector } from '@/hooks/useGame.ts';
import type { GameController } from '@/runtime/GameController.ts';
import frames from '@/components/PixelFrame.module.css';
import styles from '@/components/PauseButton.module.css';

interface PauseButtonProps {
  readonly controller: GameController;
}

/**
 * Pauses and resumes for touch players, showing a play icon while paused. Disabled outside a
 * game. Sits in grid area `pause`, so the page layout decides where it goes.
 */
export const PauseButton = ({ controller }: PauseButtonProps) => {
  const status = useGameSelector(controller, (state) => state.status);

  const canPause = status === GameStatus.Playing || status === GameStatus.Paused;
  const isPaused = status === GameStatus.Paused;

  return (
    <button
      type="button"
      className={`${frames.button} ${styles.pauseButton}`}
      disabled={!canPause}
      onClick={() => {
        controller.handleIntent(InputIntent.TogglePause);
      }}
      aria-label={isPaused ? 'Resume' : 'Pause'}
    >
      <span className={isPaused ? styles.playIcon : styles.pauseIcon} />
    </button>
  );
};
