import { useGameController, useHighScore } from '@/hooks/useGame.ts';
import styles from '@/components/App.module.css';
import { ControlsHint } from '@/components/ControlsHint.tsx';
import { GameCanvas } from '@/components/GameCanvas.tsx';
import { Hud } from '@/components/Hud.tsx';
import { NextPreview } from '@/components/NextPreview.tsx';

/** The whole game screen. Owns the `GameController` for the page's lifetime. */
export const App = () => {
  const controller = useGameController();
  const highScore = useHighScore(controller);

  return (
    <div className={styles.app}>
      <aside className={styles.sidePanel}>
        <h1 className={styles.title}>Tetris Fun</h1>
        <Hud controller={controller} highScore={highScore} />
        <NextPreview controller={controller} />
        <ControlsHint />
      </aside>
      <main className={styles.board}>
        <GameCanvas controller={controller} />
      </main>
    </div>
  );
};
