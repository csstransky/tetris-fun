import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useEffectSettings } from '@/hooks/useEffectSettings.ts';
import { PixelArtRenderer } from '@/render/PixelArtRenderer.ts';
import type { Renderer } from '@/render/Renderer.ts';
import type { GameController } from '@/runtime/GameController.ts';
import styles from '@/components/GameCanvas.module.css';
import { Overlay } from '@/components/Overlay.tsx';

interface GameCanvasProps {
  readonly controller: GameController;
  /** Set to the board canvas, which input measures to follow the finger. */
  readonly canvasRef: RefObject<HTMLCanvasElement | null>;
}

/**
 * Calls `onChange` whenever the device pixel ratio changes, for example when the window moves to
 * another monitor or the page is zoomed.
 *
 * @returns A function that stops watching.
 */
const watchDevicePixelRatio = (onChange: () => void): (() => void) => {
  let query: MediaQueryList | null = null;
  const handleChange = (): void => {
    onChange();
    listen();
  };
  const listen = (): void => {
    query?.removeEventListener('change', handleChange);
    query = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    query.addEventListener('change', handleChange);
  };
  listen();
  return () => {
    query?.removeEventListener('change', handleChange);
  };
};

/**
 * The play area: a canvas the renderer draws into every frame outside React, sized to fit its
 * surface. Also hosts the {@link Overlay}.
 */
export const GameCanvas = ({ controller, canvasRef }: GameCanvasProps) => {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<Renderer>(null);
  const effectSettings = useEffectSettings();
  const effectSettingsRef = useRef(effectSettings);

  useEffect(() => {
    effectSettingsRef.current = effectSettings;
    rendererRef.current?.setEffectSettings(effectSettings);
  }, [effectSettings]);

  useEffect(() => {
    const surface = surfaceRef.current;
    const canvas = canvasRef.current;
    if (surface === null || canvas === null) {
      return;
    }

    const renderer: Renderer = new PixelArtRenderer(canvas);
    renderer.setEffectSettings(effectSettingsRef.current);
    rendererRef.current = renderer;
    const resize = (): void => {
      const { width, height } = surface.getBoundingClientRect();
      renderer.resize(width, height, window.devicePixelRatio);
      renderer.draw(controller.getSnapshot());
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(surface);
    const stopWatchingPixelRatio = watchDevicePixelRatio(resize);
    resize();

    const stopDrawing = controller.onFrame((state) => {
      renderer.draw(state);
    });

    return () => {
      resizeObserver.disconnect();
      stopWatchingPixelRatio();
      stopDrawing();
      rendererRef.current = null;
    };
  }, [controller, canvasRef]);

  return (
    <div ref={surfaceRef} className={styles.surface}>
      <div className={styles.stage}>
        <canvas ref={canvasRef} className={styles.canvas} aria-label="Tetris board" role="img" />
        <Overlay controller={controller} />
      </div>
    </div>
  );
};
