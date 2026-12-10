import { GameStatus } from '@/engine/index.ts';
import { InputIntent } from '@/input/InputSource.ts';
import { useGameSelector } from '@/hooks/useGame.ts';
import type { GameController } from '@/runtime/GameController.ts';
import frames from '@/components/PixelFrame.module.css';
import styles from '@/components/Hud.module.css';

interface HudProps {
  readonly controller: GameController;
  readonly highScore: number;
}

interface StatProps {
  readonly label: string;
  readonly value: number;
}

const Stat = ({ label, value }: StatProps) => {
  return (
    <div className={styles.stat}>
      <dt className={frames.heading}>{label}</dt>
      <dd className={styles.value}>{value.toLocaleString()}</dd>
    </div>
  );
};

/**
 * Score, level, lines and best score, plus a pause button for touch players. Renders the two as
 * siblings in grid areas `stats` and `pause`, so the page layout decides where each one goes.
 */
export const Hud = ({ controller, highScore }: HudProps) => {
  const score = useGameSelector(controller, (state) => state.score);
  const level = useGameSelector(controller, (state) => state.level);
  const lines = useGameSelector(controller, (state) => state.totalLinesCleared);
  const status = useGameSelector(controller, (state) => state.status);

  const canPause = status === GameStatus.Playing || status === GameStatus.Paused;
  const isPaused = status === GameStatus.Paused;

  return (
    <>
      <dl className={`${frames.panel} ${styles.stats}`}>
        <Stat label="Score" value={score} />
        <Stat label="Best" value={Math.max(highScore, score)} />
        <Stat label="Level" value={level} />
        <Stat label="Lines" value={lines} />
      </dl>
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
    </>
  );
};
