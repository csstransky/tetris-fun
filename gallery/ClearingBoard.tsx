import { useEffect, useRef } from 'react';
import type { BlockArt } from '@/graphics/BlockArt.ts';
import type { LineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import { NATIVE_SIZE, PixelArtRenderer } from '@/render/PixelArtRenderer.ts';
import { advanceGame, createClearingGame } from '@gallery/clearingGame.ts';

/** Pause between loops, so the end of each clear can be seen. */
const LOOP_GAP_MILLISECONDS = 700;

interface ClearingBoardProps {
  readonly effect: LineClearEffect;
  readonly art: BlockArt;
  readonly lineCount: number;
  readonly level: number;
  /** 1 for real time. */
  readonly speed?: number;
  /** Changes to restart the loop from the contact. */
  readonly replayCount?: number;
  /** Screen pixels per art pixel. */
  readonly zoom?: number;
}

/** A board playing one line clear over and over. */
export const ClearingBoard = ({
  effect,
  art,
  lineCount,
  level,
  speed = 1,
  replayCount = 0,
  zoom = 1.5,
}: ClearingBoardProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) {
      return;
    }
    const renderer = new PixelArtRenderer(canvas, { chooseTheme: () => ({ effect, art }) });
    renderer.resize(NATIVE_SIZE.width * zoom, NATIVE_SIZE.height * zoom, window.devicePixelRatio);
    const clearing = createClearingGame(lineCount, level);
    const loopMilliseconds =
      (clearing.lineClear?.durationMilliseconds ?? 0) + LOOP_GAP_MILLISECONDS;

    let startTimestamp: number | null = null;
    let frameHandle = 0;
    const drawFrame = (timestamp: number): void => {
      startTimestamp ??= timestamp;
      const elapsed = ((timestamp - startTimestamp) * speed) % loopMilliseconds;
      renderer.draw(advanceGame(clearing, elapsed));
      frameHandle = requestAnimationFrame(drawFrame);
    };
    frameHandle = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(frameHandle);
    };
  }, [effect, art, lineCount, level, speed, replayCount, zoom]);

  return <canvas ref={canvasRef} />;
};
