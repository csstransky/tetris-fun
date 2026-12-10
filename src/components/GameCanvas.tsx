import { useEffect, useRef } from 'react';
import { useInputSources } from '@/hooks/useGame.ts';
import { CanvasRenderer } from '@/render/CanvasRenderer.ts';
import type { Renderer } from '@/render/Renderer.ts';
import type { GameController } from '@/runtime/GameController.ts';
import styles from '@/components/GameCanvas.module.css';
import { Overlay } from '@/components/Overlay.tsx';

interface GameCanvasProps {
  readonly controller: GameController;
}

/**
 * The play area: a canvas the renderer draws into every frame outside React, wrapped in the
 * surface that receives touch gestures. Also hosts the {@link Overlay}.
 */
export const GameCanvas = ({ controller }: GameCanvasProps) => {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useInputSources(controller, surfaceRef);

  useEffect(() => {
    const surface = surfaceRef.current;
    const canvas = canvasRef.current;
    if (surface === null || canvas === null) {
      return;
    }

    const renderer: Renderer = new CanvasRenderer(canvas);
    const resize = (): void => {
      const { width, height } = surface.getBoundingClientRect();
      renderer.resize(width, height, window.devicePixelRatio);
      renderer.draw(controller.getSnapshot());
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(surface);
    resize();

    const stopDrawing = controller.onFrame((state) => {
      renderer.draw(state);
    });

    return () => {
      resizeObserver.disconnect();
      stopDrawing();
    };
  }, [controller]);

  return (
    <div ref={surfaceRef} className={styles.surface}>
      <canvas ref={canvasRef} className={styles.canvas} aria-label="Tetris board" role="img" />
      <Overlay controller={controller} />
    </div>
  );
};
