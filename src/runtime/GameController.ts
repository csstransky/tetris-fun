import {
  GameActionType,
  GameStatus,
  HorizontalDirection,
  RotationDirection,
  createGame,
  reduceGame,
} from '../engine/index.ts';
import type { GameAction, GameEvent, GameState } from '../engine/index.ts';
import { InputIntent } from '../input/InputSource.ts';

/** Longest frame we simulate, so a stalled tab doesn't fast-forward the game. */
export const MAXIMUM_FRAME_MILLISECONDS = 100;

/** Abstraction over `requestAnimationFrame` so the loop can be driven manually in tests. */
export interface FrameScheduler {
  requestFrame(callback: (timestampMilliseconds: number) => void): number;
  cancelFrame(handle: number): void;
}

export const browserFrameScheduler: FrameScheduler = {
  requestFrame: (callback) => requestAnimationFrame(callback),
  cancelFrame: (handle) => {
    cancelAnimationFrame(handle);
  },
};

export type StateListener = () => void;
export type FrameListener = (state: GameState) => void;
export type EventListener = (events: readonly GameEvent[]) => void;

export interface GameControllerOptions {
  readonly scheduler?: FrameScheduler;
  /** Produces the seed for each new game. */
  readonly createSeed?: () => number;
}

function createRandomSeed(): number {
  return Math.floor(Math.random() * 2 ** 32);
}

/**
 * Owns the game state outside React and runs the game loop.
 *
 * It is an external store for `useSyncExternalStore`: `subscribe` and `getSnapshot` are
 * stable, pre-bound functions, and `getSnapshot` returns the same object until an action
 * actually changes the state.
 */
export class GameController {
  #state: GameState;
  readonly #scheduler: FrameScheduler;
  readonly #createSeed: () => number;
  readonly #stateListeners = new Set<StateListener>();
  readonly #frameListeners = new Set<FrameListener>();
  readonly #eventListeners = new Set<EventListener>();
  #frameHandle: number | null = null;
  #previousTimestampMilliseconds: number | null = null;

  constructor(options: GameControllerOptions = {}) {
    this.#scheduler = options.scheduler ?? browserFrameScheduler;
    this.#createSeed = options.createSeed ?? createRandomSeed;
    this.#state = createGame(this.#createSeed());
  }

  readonly getSnapshot = (): GameState => this.#state;

  readonly subscribe = (listener: StateListener): (() => void) => {
    this.#stateListeners.add(listener);
    return () => this.#stateListeners.delete(listener);
  };

  /** Called once per animation frame with the latest state, for drawing. */
  onFrame(listener: FrameListener): () => void {
    this.#frameListeners.add(listener);
    return () => this.#frameListeners.delete(listener);
  }

  /** Called whenever an action produces game events (wall kicks, line clears, ...). */
  onEvents(listener: EventListener): () => void {
    this.#eventListeners.add(listener);
    return () => this.#eventListeners.delete(listener);
  }

  dispatch(action: GameAction): void {
    const nextState = reduceGame(this.#state, action);
    if (nextState === this.#state) {
      return;
    }
    this.#replaceState(nextState);
  }

  /** Translates a device-independent intent into the matching engine action. */
  handleIntent(intent: InputIntent): void {
    switch (intent) {
      case InputIntent.MoveLeft:
        this.dispatch({ type: GameActionType.Move, direction: HorizontalDirection.Left });
        return;
      case InputIntent.MoveRight:
        this.dispatch({ type: GameActionType.Move, direction: HorizontalDirection.Right });
        return;
      case InputIntent.RotateClockwise:
        this.dispatch({
          type: GameActionType.Rotate,
          rotationDirection: RotationDirection.Clockwise,
        });
        return;
      case InputIntent.RotateCounterClockwise:
        this.dispatch({
          type: GameActionType.Rotate,
          rotationDirection: RotationDirection.CounterClockwise,
        });
        return;
      case InputIntent.SoftDropStart:
        this.dispatch({ type: GameActionType.SetSoftDrop, isActive: true });
        return;
      case InputIntent.SoftDropEnd:
        this.dispatch({ type: GameActionType.SetSoftDrop, isActive: false });
        return;
      case InputIntent.HardDrop:
        this.dispatch({ type: GameActionType.HardDrop });
        return;
      case InputIntent.TogglePause:
        this.dispatch({ type: GameActionType.TogglePause });
        return;
      case InputIntent.Confirm:
        this.confirm();
        return;
    }
  }

  /** Starts, restarts or resumes, depending on where the game is. */
  confirm(): void {
    switch (this.#state.status) {
      case GameStatus.Ready:
        this.dispatch({ type: GameActionType.Start });
        return;
      case GameStatus.Paused:
        this.dispatch({ type: GameActionType.TogglePause });
        return;
      case GameStatus.GameOver:
        this.restart();
        return;
      case GameStatus.Playing:
        return;
    }
  }

  restart(): void {
    this.#replaceState(reduceGame(createGame(this.#createSeed()), { type: GameActionType.Start }));
  }

  pause(): void {
    if (this.#state.status === GameStatus.Playing) {
      this.dispatch({ type: GameActionType.TogglePause });
    }
  }

  startLoop(): void {
    if (this.#frameHandle !== null) {
      return;
    }
    this.#previousTimestampMilliseconds = null;
    this.#frameHandle = this.#scheduler.requestFrame(this.#runFrame);
  }

  stopLoop(): void {
    if (this.#frameHandle !== null) {
      this.#scheduler.cancelFrame(this.#frameHandle);
      this.#frameHandle = null;
    }
  }

  readonly #runFrame = (timestampMilliseconds: number): void => {
    const elapsedMilliseconds =
      this.#previousTimestampMilliseconds === null
        ? 0
        : Math.min(
            timestampMilliseconds - this.#previousTimestampMilliseconds,
            MAXIMUM_FRAME_MILLISECONDS,
          );
    this.#previousTimestampMilliseconds = timestampMilliseconds;

    this.dispatch({ type: GameActionType.Tick, elapsedMilliseconds });
    for (const listener of this.#frameListeners) {
      listener(this.#state);
    }
    this.#frameHandle = this.#scheduler.requestFrame(this.#runFrame);
  };

  #replaceState(nextState: GameState): void {
    this.#state = nextState;
    if (nextState.events.length > 0) {
      for (const listener of this.#eventListeners) {
        listener(nextState.events);
      }
    }
    for (const listener of this.#stateListeners) {
      listener();
    }
  }
}
