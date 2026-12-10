import { useGameController, useHighScore } from '@/hooks/useGame.ts';
import styles from '@/components/App.module.css';
import { ControlsHint } from '@/components/ControlsHint.tsx';
import { GameCanvas } from '@/components/GameCanvas.tsx';
import { HoldPreview } from '@/components/HoldPreview.tsx';
import { Hud } from '@/components/Hud.tsx';
import { NextPreview } from '@/components/NextPreview.tsx';
import { PauseButton } from '@/components/PauseButton.tsx';

/** The whole game screen. Owns the `GameController` for the page's lifetime. */
export const App = () => {
  const controller = useGameController();
  const highScore = useHighScore(controller);

  return (
    <div className={styles.app}>
      <header className={styles.status}>
        <h1 className={styles.title}>Tetris Fun</h1>
        <HoldPreview controller={controller} />
        <Hud controller={controller} highScore={highScore} />
        <PauseButton controller={controller} />
      </header>
      <main className={styles.board}>
        <GameCanvas controller={controller} />
      </main>
      <aside className={styles.upcoming}>
        <NextPreview controller={controller} />
        <ControlsHint />
      </aside>
    </div>
  );
};
