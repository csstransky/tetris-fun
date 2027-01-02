import { useRef } from 'react';
import type { RefObject } from 'react';
import { useBoardRenderer } from '@/hooks/useBoardRenderer.ts';
import type { GameController } from '@/runtime/GameController.ts';
import styles from '@/components/GameCanvas.module.css';
import { Overlay } from '@/components/Overlay.tsx';

interface GameCanvasProps {
  readonly controller: GameController;
  /** Set to the board canvas, which input measures to follow the finger. */
  readonly canvasRef: RefObject<HTMLCanvasElement | null>;
}

/**
 * The play area: a canvas the renderer draws into every frame outside React, sized to fit its
 * surface. Also hosts the {@link Overlay}.
 */
export const GameCanvas = ({ controller, canvasRef }: GameCanvasProps) => {
  const surfaceRef = useRef<HTMLDivElement>(null);
  useBoardRenderer(controller, surfaceRef, canvasRef);

  return (
    <div ref={surfaceRef} className={styles.surface}>
      <div className={styles.stage}>
        <canvas ref={canvasRef} className={styles.canvas} aria-label="Tetris board" role="img" />
        <Overlay controller={controller} />
      </div>
    </div>
  );
};
