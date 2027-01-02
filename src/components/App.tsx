import { useRef, useState } from 'react';
import { useGameController, useHighScore, useInputSources } from '@/hooks/useGame.ts';
import { useLevelBackground } from '@/hooks/useLevelLook.ts';
import styles from '@/components/App.module.css';
import { BackgroundParticles } from '@/components/BackgroundParticles.tsx';
import { ControlsHint } from '@/components/ControlsHint.tsx';
import { GameCanvas } from '@/components/GameCanvas.tsx';
import { HoldPreview } from '@/components/HoldPreview.tsx';
import { Hud } from '@/components/Hud.tsx';
import { NextPreview } from '@/components/NextPreview.tsx';
import { PauseButton } from '@/components/PauseButton.tsx';
import { SettingsButton } from '@/components/SettingsButton.tsx';
import { SettingsModal } from '@/components/SettingsModal.tsx';

/**
 * The whole game screen. Owns the `GameController` for the page's lifetime, and takes touch
 * gestures anywhere on it, so a finger that misses the board still plays.
 */
export const App = () => {
  const controller = useGameController();
  const background = useLevelBackground(controller);
  const highScore = useHighScore(controller);
  const screenRef = useRef<HTMLDivElement>(null);
  const boardCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  useInputSources(controller, screenRef, boardCanvasRef, !isSettingsOpen);

  return (
    <div ref={screenRef} className={styles.app}>
      <BackgroundParticles motion={background.particles.motion} />
      <header className={styles.status}>
        <h1 className={styles.title}>Tetris Fun</h1>
        <HoldPreview controller={controller} />
        <Hud controller={controller} highScore={highScore} />
        <div className={styles.buttons}>
          <PauseButton controller={controller} />
          <SettingsButton
            controller={controller}
            onOpen={() => {
              setIsSettingsOpen(true);
            }}
          />
        </div>
      </header>
      <main className={styles.board}>
        <GameCanvas controller={controller} canvasRef={boardCanvasRef} />
      </main>
      <aside className={styles.upcoming}>
        <NextPreview controller={controller} />
        <ControlsHint />
      </aside>
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => {
          setIsSettingsOpen(false);
        }}
      />
    </div>
  );
};
