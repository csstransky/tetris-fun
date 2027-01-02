import { useEffect, useMemo, useRef, useState } from 'react';
import type { BlockArt } from '@/graphics/BlockArt.ts';
import type { LineClearEffect } from '@/graphics/effects/LineClearEffect.ts';
import { LINE_CLEAR_THEMES } from '@/graphics/levels/lineClearThemes.ts';
import { NATIVE_SIZE, PixelArtRenderer } from '@/render/PixelArtRenderer.ts';
import { Choice, GalleryButton } from '@gallery/Choice.tsx';
import { ClearingBoard } from '@gallery/ClearingBoard.tsx';
import { FRAME_MILLISECONDS, advanceGame, createClearingGame } from '@gallery/clearingGame.ts';
import styles from '@gallery/effects/EffectGallery.module.css';

const LINE_COUNTS = [
  [1, '1'],
  [2, '2'],
  [3, '3'],
  [4, '4'],
] as const;
/** Levels to take the speed from: clears get shorter up to level 17. */
const SPEED_LEVELS = [
  [1, '1'],
  [10, '10'],
  [17, '17'],
] as const;
/** `null` shows each effect in the palette of its own level. */
const ART_CHOICES: readonly (readonly [BlockArt | null, string])[] = [
  [null, 'Own'],
  ...LINE_CLEAR_THEMES.map(({ art }) => [art, art.palette.name] as const),
];
const SLOW_MOTION = 0.25;

interface CaptureRequest {
  readonly effect: LineClearEffect;
  readonly art: BlockArt;
  readonly lineCount: number;
  readonly level: number;
  readonly frame: number;
}

const readCaptureRequest = (search: string): CaptureRequest | null => {
  const parameters = new URLSearchParams(search);
  const theme = LINE_CLEAR_THEMES.find(({ effect }) => effect.id === parameters.get('effect'));
  const frame = Number(parameters.get('frame'));
  if (theme === undefined || !parameters.has('frame') || !Number.isInteger(frame)) {
    return null;
  }
  return {
    effect: theme.effect,
    art: theme.art,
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
const EffectCapture = ({ effect, art, lineCount, level, frame }: CaptureRequest) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) {
      return;
    }
    const renderer = new PixelArtRenderer(canvas, { chooseTheme: () => ({ effect, art }) });
    renderer.resize(NATIVE_SIZE.width, NATIVE_SIZE.height, 1);
    renderer.draw(advanceGame(createClearingGame(lineCount, level), frame * FRAME_MILLISECONDS));
    canvas.dataset.ready = 'true';
  }, [effect, art, lineCount, level, frame]);

  return <canvas ref={canvasRef} className={styles.capture} />;
};

/** Every effect looping side by side, with the clear size, level and speed to choose. */
const EffectBrowser = () => {
  const [lineCount, setLineCount] = useState<(typeof LINE_COUNTS)[number][0]>(4);
  const [level, setLevel] = useState<(typeof SPEED_LEVELS)[number][0]>(1);
  const [chosenArt, setChosenArt] = useState<BlockArt | null>(null);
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
        <Choice label="Speed of level" options={SPEED_LEVELS} value={level} onChange={setLevel} />
        <Choice label="Palette" options={ART_CHOICES} value={chosenArt} onChange={setChosenArt} />
        <GalleryButton
          isPressed={isSlow}
          onClick={() => {
            setIsSlow(!isSlow);
          }}
        >
          Slow motion ×¼
        </GalleryButton>
        <GalleryButton
          onClick={() => {
            setReplayCount(replayCount + 1);
          }}
        >
          Replay
        </GalleryButton>
        <p className={styles.dim}>Pause: {Math.round(durationMilliseconds)} ms</p>
      </div>
      <div className={styles.grid}>
        {LINE_CLEAR_THEMES.map(({ effect, art }) => (
          <figure key={effect.id} className={styles.card}>
            <ClearingBoard
              effect={effect}
              art={chosenArt ?? art}
              lineCount={lineCount}
              level={level}
              speed={speed}
              replayCount={replayCount}
            />
            <figcaption>{effect.name}</figcaption>
          </figure>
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
