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

/** Score, best score, level and lines, in grid area `stats`. */
export const Hud = ({ controller, highScore }: HudProps) => {
  const score = useGameSelector(controller, (state) => state.score);
  const level = useGameSelector(controller, (state) => state.level);
  const lines = useGameSelector(controller, (state) => state.totalLinesCleared);

  return (
    <dl className={`${frames.panel} ${styles.stats}`}>
      <Stat label="Score" value={score} />
      <Stat label="Best" value={Math.max(highScore, score)} />
      <Stat label="Level" value={level} />
      <Stat label="Lines" value={lines} />
    </dl>
  );
};
