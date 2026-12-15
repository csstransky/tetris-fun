import { GameStatus } from '@/engine/index.ts';
import { useGameSelector, useIsTouchPrimary } from '@/hooks/useGame.ts';
import type { GameController } from '@/runtime/GameController.ts';
import frames from '@/components/PixelFrame.module.css';
import styles from '@/components/Overlay.module.css';

interface OverlayProps {
  readonly controller: GameController;
}

/** Start, pause and game-over screens shown on top of the board. */
export const Overlay = ({ controller }: OverlayProps) => {
  const status = useGameSelector(controller, (state) => state.status);
  const score = useGameSelector(controller, (state) => state.score);
  const isTouchPrimary = useIsTouchPrimary();

  const confirm = (): void => {
    controller.confirm();
  };

  switch (status) {
    case GameStatus.Playing:
      return null;
    case GameStatus.Ready:
      return (
        <div className={styles.overlay}>
          <h2 className={styles.heading}>Tetris Fun</h2>
          <button type="button" className={`${frames.button} ${styles.button}`} onClick={confirm}>
            Start
          </button>
          {isTouchPrimary ? (
            <p className={styles.hint}>
              Drag to move
              <br />
              Tap to rotate
              <br />
              Hold still to speed up
              <br />
              Flick down to drop
              <br />
              Flick up to hold
            </p>
          ) : (
            <p className={styles.hint}>or press Enter</p>
          )}
        </div>
      );
    case GameStatus.Paused:
      return (
        <div className={styles.overlay}>
          <h2 className={styles.heading}>Paused</h2>
          <button type="button" className={`${frames.button} ${styles.button}`} onClick={confirm}>
            Resume
          </button>
        </div>
      );
    case GameStatus.GameOver:
      return (
        <div className={styles.overlay}>
          <h2 className={styles.heading}>Game over</h2>
          <p className={styles.score}>Score {score.toLocaleString()}</p>
          <button type="button" className={`${frames.button} ${styles.button}`} onClick={confirm}>
            Play again
          </button>
        </div>
      );
  }
};
