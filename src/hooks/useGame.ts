import { useEffect, useState, useSyncExternalStore } from 'react';
import type { RefObject } from 'react';
import { GameEventType } from '@/engine/index.ts';
import type { GameState } from '@/engine/index.ts';
import type { InputSource } from '@/input/InputSource.ts';
import { KeyboardInputSource } from '@/input/KeyboardInputSource.ts';
import { TouchInputSource } from '@/input/TouchInputSource.ts';
import type { BoardMeasurement } from '@/input/TouchInputSource.ts';
import { readHighScore, saveHighScore } from '@/lib/highScoreStorage.ts';
import { measureColumnWidth } from '@/render/PixelArtRenderer.ts';
import { GameController } from '@/runtime/GameController.ts';

/**
 * Creates one controller for the component's lifetime and runs its loop while mounted.
 * The game pauses itself when the page is hidden (the player switches tabs or apps).
 */
export const useGameController = (): GameController => {
  const [controller] = useState(() => new GameController());

  useEffect(() => {
    controller.startLoop();

    const pauseWhenHidden = (): void => {
      if (document.visibilityState === 'hidden') {
        controller.pause();
      }
    };
    document.addEventListener('visibilitychange', pauseWhenHidden);

    return () => {
      document.removeEventListener('visibilitychange', pauseWhenHidden);
      controller.stopLoop();
    };
  }, [controller]);

  return controller;
};

/**
 * Subscribes a component to one value from the game state. React re-renders only when that
 * value changes (compared with `Object.is`).
 *
 * @param selector - Must return a primitive or a reference that already exists in the state.
 *   Building a new object or array here causes an infinite render loop.
 * @example
 * // Fine: a primitive, and an array that already exists in the state.
 * const score = useGameSelector(controller, (state) => state.score);
 * const queue = useGameSelector(controller, (state) => state.upcomingPieces);
 * // Infinite loop: a new object on every call.
 * useGameSelector(controller, (state) => ({ score: state.score }));
 */
export const useGameSelector = <Selected>(
  controller: GameController,
  selector: (state: GameState) => Selected,
): Selected => {
  return useSyncExternalStore(controller.subscribe, () => selector(controller.getSnapshot()));
};

/**
 * Attaches every input device for as long as the component is mounted. All of them stay
 * attached at once and each reacts only to its own events, which is more reliable than guessing
 * the device type.
 *
 * @param touchTargetRef - The whole game screen, where touch gestures are accepted. Must be set
 *   by the time effects run.
 * @param boardCanvasRef - The board canvas, measured so a dragged piece follows the finger and
 *   taps rotate by which side of the board they land.
 * @param isListening - `false` detaches every device, for when a window covers the game. Held
 *   keys and fingers are let go, so nothing stays stuck when it closes.
 */
export const useInputSources = (
  controller: GameController,
  touchTargetRef: RefObject<HTMLElement | null>,
  boardCanvasRef: RefObject<HTMLCanvasElement | null>,
  isListening: boolean,
): void => {
  useEffect(() => {
    const target = touchTargetRef.current;
    if (target === null || !isListening) {
      return;
    }
    const measureBoard = (): BoardMeasurement | null => {
      const canvas = boardCanvasRef.current;
      if (canvas === null) {
        return null;
      }
      const bounds = canvas.getBoundingClientRect();
      return bounds.width === 0 ? null : { bounds, columnWidthPixels: measureColumnWidth(canvas) };
    };
    const isNotClearingLines = (): boolean => controller.getSnapshot().lineClear === null;
    const sources: InputSource[] = [
      new KeyboardInputSource(),
      new TouchInputSource(measureBoard, isNotClearingLines),
    ];
    const detachAll = sources.map((source) =>
      source.attach(target, (intent) => {
        controller.handleIntent(intent);
      }),
    );
    return () => {
      for (const detach of detachAll) {
        detach();
      }
    };
  }, [controller, touchTargetRef, boardCanvasRef, isListening]);
};

/**
 * @returns The best score from earlier games. Updated, and saved to local storage, when a game
 *   ends with a new record. It does not include the game in progress.
 */
export const useHighScore = (controller: GameController): number => {
  const [highScore, setHighScore] = useState(() => readHighScore());

  useEffect(
    () =>
      controller.onEvents((events) => {
        if (events.some((event) => event.type === GameEventType.GameOver)) {
          setHighScore(saveHighScore(controller.getSnapshot().score));
        }
      }),
    [controller],
  );

  return highScore;
};

const COARSE_POINTER_QUERY = '(pointer: coarse)';

const subscribeToPointerType = (onChange: () => void): (() => void) => {
  const query = window.matchMedia(COARSE_POINTER_QUERY);
  query.addEventListener('change', onChange);
  return () => {
    query.removeEventListener('change', onChange);
  };
};

/**
 * @returns `true` when the primary pointer is a finger. Updates if that changes. For choosing
 *   which control hints to show only: input handling must not depend on it.
 */
export const useIsTouchPrimary = (): boolean => {
  return useSyncExternalStore(
    subscribeToPointerType,
    () => window.matchMedia(COARSE_POINTER_QUERY).matches,
  );
};
