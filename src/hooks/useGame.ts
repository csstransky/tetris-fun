import { useEffect, useState, useSyncExternalStore } from 'react';
import type { RefObject } from 'react';
import { GameEventType } from '../engine/index.ts';
import type { GameState } from '../engine/index.ts';
import type { InputSource } from '../input/InputSource.ts';
import { KeyboardInputSource } from '../input/KeyboardInputSource.ts';
import { TouchInputSource } from '../input/TouchInputSource.ts';
import { readHighScore, saveHighScore } from '../lib/highScoreStorage.ts';
import { GameController } from '../runtime/GameController.ts';

/** Creates one controller for the component's lifetime and runs its loop while mounted. */
export function useGameController(): GameController {
  const [controller] = useState(() => new GameController());

  useEffect(() => {
    controller.startLoop();

    // Auto-pause when the player switches tabs or apps.
    const handleVisibilityChange = (): void => {
      if (document.visibilityState === 'hidden') {
        controller.pause();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      controller.stopLoop();
    };
  }, [controller]);

  return controller;
}

/**
 * Subscribes a component to one value derived from the game state. React re-renders only when
 * that value changes.
 *
 * The selector MUST return a primitive or a reference that already exists in the state (e.g.
 * `state.upcomingPieces`). Building a new object or array here causes an infinite render loop.
 */
export function useGameSelector<Selected>(
  controller: GameController,
  selector: (state: GameState) => Selected,
): Selected {
  return useSyncExternalStore(controller.subscribe, () => selector(controller.getSnapshot()));
}

/**
 * Attaches every input device. All of them stay attached at once; each only reacts to its own
 * events, which is more reliable than guessing the device type.
 */
export function useInputSources(
  controller: GameController,
  touchTargetRef: RefObject<HTMLElement | null>,
): void {
  useEffect(() => {
    const target = touchTargetRef.current;
    if (target === null) {
      return;
    }
    const sources: InputSource[] = [new KeyboardInputSource(), new TouchInputSource()];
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
  }, [controller, touchTargetRef]);
}

/** The best score so far, saved to local storage whenever a game ends with a new record. */
export function useHighScore(controller: GameController): number {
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
}

const COARSE_POINTER_QUERY = '(pointer: coarse)';

function subscribeToPointerType(onChange: () => void): () => void {
  const query = window.matchMedia(COARSE_POINTER_QUERY);
  query.addEventListener('change', onChange);
  return () => {
    query.removeEventListener('change', onChange);
  };
}

/**
 * Whether the primary pointer is a finger. Used only to choose which controls hint to show;
 * input handling never depends on it.
 */
export function useIsTouchPrimary(): boolean {
  return useSyncExternalStore(
    subscribeToPointerType,
    () => window.matchMedia(COARSE_POINTER_QUERY).matches,
  );
}
