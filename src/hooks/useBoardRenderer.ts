import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useEffectSettings } from '@/hooks/useEffectSettings.ts';
import { PixelArtRenderer } from '@/render/PixelArtRenderer.ts';
import type { Renderer } from '@/render/Renderer.ts';
import type { GameController } from '@/runtime/GameController.ts';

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
 * Draws the game into the canvas every frame, outside React, for as long as the component is
 * mounted, and keeps the canvas fitted to `surfaceRef`.
 */
export const useBoardRenderer = (
  controller: GameController,
  surfaceRef: RefObject<HTMLElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
): void => {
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
  }, [controller, surfaceRef, canvasRef]);
};
