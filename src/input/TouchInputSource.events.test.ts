import { beforeEach, describe, expect, it, vi } from 'vitest';
import { InputIntent } from '@/input/InputSource.ts';
import type { DetachInput } from '@/input/InputSource.ts';
import { TouchInputSource } from '@/input/TouchInputSource.ts';
import { FakeElement, FakeWindow, sendEvent } from '@/input/testBrowser.ts';

const COLUMN_WIDTH = 20;

describe('a finger dragged during the line-clear pause', () => {
  let canMovePiece: boolean;
  let intents: InputIntent[];
  let view: FakeWindow;
  let screen: FakeElement;
  let detach: DetachInput;

  const point = (type: string, clientX: number): void => {
    sendEvent(screen, type, screen, { pointerId: 1, pointerType: 'touch', clientX, clientY: 200 });
  };

  beforeEach(() => {
    view = new FakeWindow();
    vi.stubGlobal('Element', FakeElement);
    vi.stubGlobal('window', view);
    canMovePiece = false;
    intents = [];
    screen = new FakeElement('div', view);
    const source = new TouchInputSource(
      () => ({
        bounds: { left: 100, top: 50, width: 200, height: 400 },
        columnWidthPixels: COLUMN_WIDTH,
      }),
      () => canMovePiece,
    );
    detach = source.attach(screen as unknown as HTMLElement, (intent) => {
      intents.push(intent);
    });
    return () => {
      vi.unstubAllGlobals();
    };
  });

  it('moves the next piece as soon as it spawns, without the finger moving again', () => {
    point('pointerdown', 200);
    point('pointermove', 200 + COLUMN_WIDTH * 2);
    view.runFrame(0);
    view.runFrame(16);
    expect(intents).toEqual([]);
    canMovePiece = true;
    view.runFrame(32);
    expect(intents).toEqual([InputIntent.MoveRight, InputIntent.MoveRight]);
  });

  it('leaves the next piece alone when the finger lifted during the pause', () => {
    point('pointerdown', 200);
    point('pointermove', 200 + COLUMN_WIDTH * 2);
    point('pointerup', 200 + COLUMN_WIDTH * 2);
    canMovePiece = true;
    view.runFrame(0);
    expect(intents).toEqual([]);
  });

  it('stops waiting once detached', () => {
    point('pointerdown', 200);
    point('pointermove', 200 + COLUMN_WIDTH * 2);
    detach();
    canMovePiece = true;
    view.runFrame(0);
    expect(intents).toEqual([]);
  });
});
