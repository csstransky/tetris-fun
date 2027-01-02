import { useEffect, useMemo, useRef, useState } from 'react';
import { fade } from '@/graphics/effects/fade.ts';
import type { LineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import { LINE_CLEAR_EFFECTS } from '@/graphics/effects/pool.ts';
import { NATIVE_SIZE, PixelArtRenderer } from '@/render/PixelArtRenderer.ts';
import {
  FRAME_MILLISECONDS,
  advanceGame,
  createClearingGame,
} from '@gallery/effects/effectGallerySample.ts';
import styles from '@gallery/effects/EffectGallery.module.css';

/** The pool plus the quiet fade, each once. */
const ALL_EFFECTS: readonly LineClearEffect[] = [...new Set([...LINE_CLEAR_EFFECTS, fade])];
const LINE_COUNTS = [1, 2, 3, 4] as const;
const LEVELS = [1, 10, 17] as const;
/** Pause between loops, so the end of each clear can be seen. */
const LOOP_GAP_MILLISECONDS = 700;
const SLOW_MOTION = 0.25;
/** Screen pixels per art pixel for the looping boards. */
const ZOOM = 1.5;

interface CaptureRequest {
  readonly effect: LineClearEffect;
  readonly lineCount: number;
  readonly level: number;
  readonly frame: number;
}

const readCaptureRequest = (search: string): CaptureRequest | null => {
  const parameters = new URLSearchParams(search);
  const effect = ALL_EFFECTS.find((candidate) => candidate.id === parameters.get('effect'));
  const frame = Number(parameters.get('frame'));
  if (effect === undefined || !parameters.has('frame') || !Number.isInteger(frame)) {
    return null;
  }
  return {
    effect,
    lineCount: Number(parameters.get('lines') ?? 4),
    level: Number(parameters.get('level') ?? 1),
    frame,
  };
};

/**
 * One board frozen at one frame of a clear, at one screen pixel per art pixel and nothing else
 * on the page, for screenshots: `/gallery/effects/?effect=katana-slash&lines=4&level=1&frame=6`.
 * The canvas gets `data-ready` once drawn.
 */
const EffectCapture = ({ effect, lineCount, level, frame }: CaptureRequest) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) {
      return;
    }
    const renderer = new PixelArtRenderer(canvas, { chooseEffect: () => effect });
    renderer.resize(NATIVE_SIZE.width, NATIVE_SIZE.height, 1);
    renderer.draw(advanceGame(createClearingGame(lineCount, level), frame * FRAME_MILLISECONDS));
    canvas.dataset.ready = 'true';
  }, [effect, lineCount, level, frame]);

  return <canvas ref={canvasRef} className={styles.capture} />;
};

interface EffectBoardProps {
  readonly effect: LineClearEffect;
  readonly lineCount: number;
  readonly level: number;
  readonly speed: number;
  /** Changes to restart the loop from the contact. */
  readonly replayCount: number;
}

/** One effect looping on a board. */
const EffectBoard = ({ effect, lineCount, level, speed, replayCount }: EffectBoardProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) {
      return;
    }
    const renderer = new PixelArtRenderer(canvas, { chooseEffect: () => effect });
    renderer.resize(NATIVE_SIZE.width * ZOOM, NATIVE_SIZE.height * ZOOM, window.devicePixelRatio);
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
  }, [effect, lineCount, level, speed, replayCount]);

  return (
    <figure className={styles.card}>
      <canvas ref={canvasRef} />
      <figcaption>{effect.name}</figcaption>
    </figure>
  );
};

interface ChoiceProps<Value extends number> {
  readonly label: string;
  readonly options: readonly Value[];
  readonly value: Value;
  readonly onChange: (value: Value) => void;
}

const Choice = <Value extends number>({ label, options, value, onChange }: ChoiceProps<Value>) => (
  <fieldset className={styles.choice}>
    <legend>{label}</legend>
    {options.map((option) => (
      <button
        key={option}
        type="button"
        aria-pressed={option === value}
        onClick={() => {
          onChange(option);
        }}
      >
        {option}
      </button>
    ))}
  </fieldset>
);

/** Every effect looping side by side, with the clear size, level and speed to choose. */
const EffectBrowser = () => {
  const [lineCount, setLineCount] = useState<(typeof LINE_COUNTS)[number]>(4);
  const [level, setLevel] = useState<(typeof LEVELS)[number]>(1);
  const [isSlow, setIsSlow] = useState(false);
  const [replayCount, setReplayCount] = useState(0);
  const speed = isSlow ? SLOW_MOTION : 1;
  const durationMilliseconds = useMemo(
    () => createClearingGame(lineCount, level).lineClear?.durationMilliseconds ?? 0,
    [lineCount, level],
  );

  return (
    <main className={styles.gallery}>
      <h1 className={styles.title}>Line-clear effects</h1>
      <div className={styles.controls}>
        <Choice label="Lines" options={LINE_COUNTS} value={lineCount} onChange={setLineCount} />
        <Choice label="Level" options={LEVELS} value={level} onChange={setLevel} />
        <button
          type="button"
          aria-pressed={isSlow}
          onClick={() => {
            setIsSlow(!isSlow);
          }}
        >
          Slow motion ×¼
        </button>
        <button
          type="button"
          onClick={() => {
            setReplayCount(replayCount + 1);
          }}
        >
          Replay
        </button>
        <p className={styles.dim}>Pause: {Math.round(durationMilliseconds)} ms</p>
      </div>
      <div className={styles.grid}>
        {ALL_EFFECTS.map((effect) => (
          <EffectBoard
            key={effect.id}
            effect={effect}
            lineCount={lineCount}
            level={level}
            speed={speed}
            replayCount={replayCount}
          />
        ))}
      </div>
    </main>
  );
};

/**
 * Every line-clear effect playing on a real board, for reviewing them side by side. Development
 * only: open the dev server with `/gallery/effects/`. Add
 * `?effect=<id>&lines=<n>&level=<n>&frame=<i>` for one frozen frame, for screenshots.
 */
export const EffectGallery = () => {
  const captureRequest = readCaptureRequest(window.location.search);
  return captureRequest === null ? <EffectBrowser /> : <EffectCapture {...captureRequest} />;
};
