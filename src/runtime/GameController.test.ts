import { describe, expect, it, vi } from 'vitest';
import { GameEventType, GameStatus } from '@/engine/index.ts';
import { InputIntent } from '@/input/InputSource.ts';
import { GameController, MAXIMUM_FRAME_MILLISECONDS } from '@/runtime/GameController.ts';
import type { FrameScheduler } from '@/runtime/GameController.ts';

/** A scheduler the test advances by hand instead of waiting for real animation frames. */
class ManualScheduler implements FrameScheduler {
  #pending = new Map<number, (timestampMilliseconds: number) => void>();
  #nextHandle = 1;

  requestFrame(callback: (timestampMilliseconds: number) => void): number {
    const handle = this.#nextHandle;
    this.#nextHandle += 1;
    this.#pending.set(handle, callback);
    return handle;
  }

  cancelFrame(handle: number): void {
    this.#pending.delete(handle);
  }

  runFrame(timestampMilliseconds: number): void {
    const callbacks = [...this.#pending.values()];
    this.#pending.clear();
    for (const callback of callbacks) {
      callback(timestampMilliseconds);
    }
  }

  get pendingCount(): number {
    return this.#pending.size;
  }
}

const createController = () => {
  const scheduler = new ManualScheduler();
  const controller = new GameController({ scheduler, createSeed: () => 7 });
  return { scheduler, controller };
};

describe('GameController as an external store', () => {
  it('keeps the same snapshot until something changes', () => {
    const { controller } = createController();
    const first = controller.getSnapshot();
    expect(controller.getSnapshot()).toBe(first);
    controller.handleIntent(InputIntent.HardDrop); // ignored: the game hasn't started
    expect(controller.getSnapshot()).toBe(first);
  });

  it('notifies subscribers on change and stops after unsubscribing', () => {
    const { controller } = createController();
    const listener = vi.fn();
    const unsubscribe = controller.subscribe(listener);
    controller.handleIntent(InputIntent.Confirm);
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    controller.handleIntent(InputIntent.MoveLeft);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('exposes stable subscribe and getSnapshot functions', () => {
    const { controller } = createController();
    const { subscribe, getSnapshot } = controller;
    expect(subscribe).toBe(controller.subscribe);
    expect(getSnapshot()).toBe(controller.getSnapshot());
  });
});

describe('intents', () => {
  it('confirms to start, resume and restart', () => {
    const { controller } = createController();
    controller.handleIntent(InputIntent.Confirm);
    expect(controller.getSnapshot().status).toBe(GameStatus.Playing);
    controller.handleIntent(InputIntent.TogglePause);
    expect(controller.getSnapshot().status).toBe(GameStatus.Paused);
    controller.handleIntent(InputIntent.Confirm);
    expect(controller.getSnapshot().status).toBe(GameStatus.Playing);
  });

  it('holds the falling piece', () => {
    const { controller } = createController();
    controller.handleIntent(InputIntent.Confirm);
    const fallingPiece = controller.getSnapshot().activePiece?.tetromino;
    controller.handleIntent(InputIntent.Hold);
    expect(controller.getSnapshot().heldPiece).toBe(fallingPiece);
  });

  it('forwards events to event listeners', () => {
    const { controller } = createController();
    const listener = vi.fn();
    controller.onEvents(listener);
    controller.handleIntent(InputIntent.Confirm);
    controller.handleIntent(InputIntent.HardDrop);
    expect(listener).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ type: GameEventType.HardDrop })]),
    );
  });
});

describe('game loop', () => {
  it('ticks with the time between frames and draws every frame', () => {
    const { scheduler, controller } = createController();
    const drawn = vi.fn();
    controller.onFrame(drawn);
    controller.handleIntent(InputIntent.Confirm);
    const startRow = controller.getSnapshot().activePiece?.position.row ?? 0;

    controller.startLoop();
    scheduler.runFrame(1000); // first frame only records the timestamp
    for (let frame = 1; frame <= 10; frame += 1) {
      scheduler.runFrame(1000 + frame * 100);
    }
    expect(controller.getSnapshot().activePiece?.position.row).toBe(startRow + 1);
    expect(drawn).toHaveBeenCalledTimes(11);
  });

  it('caps a long pause between frames', () => {
    const { scheduler, controller } = createController();
    controller.handleIntent(InputIntent.Confirm);
    const startRow = controller.getSnapshot().activePiece?.position.row ?? 0;
    controller.startLoop();
    scheduler.runFrame(0);
    scheduler.runFrame(60_000); // a minute in a background tab
    expect(controller.getSnapshot().gravityElapsedMilliseconds).toBe(MAXIMUM_FRAME_MILLISECONDS);
    expect(controller.getSnapshot().activePiece?.position.row).toBe(startRow);
  });

  it('stops scheduling frames when stopped', () => {
    const { scheduler, controller } = createController();
    controller.startLoop();
    controller.startLoop(); // idempotent
    expect(scheduler.pendingCount).toBe(1);
    controller.stopLoop();
    expect(scheduler.pendingCount).toBe(0);
  });
});
