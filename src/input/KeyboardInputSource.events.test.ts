import { beforeEach, describe, expect, it, vi } from 'vitest';
import { InputIntent } from '@/input/InputSource.ts';
import type { DetachInput } from '@/input/InputSource.ts';
import { KeyboardInputSource } from '@/input/KeyboardInputSource.ts';
import { FakeElement, FakeWindow, sendEvent } from '@/input/testBrowser.ts';

let view: FakeWindow;
let screen: FakeElement;
let intents: InputIntent[];

const attach = (): DetachInput =>
  new KeyboardInputSource().attach(screen as unknown as HTMLElement, (intent) => {
    intents.push(intent);
  });

/** @returns Whether the browser may still respond to the key, for example by pressing a button. */
const press = (code: string, type: 'keydown' | 'keyup' = 'keydown'): boolean =>
  sendEvent(view, type, screen, { code });

beforeEach(() => {
  vi.stubGlobal('Element', FakeElement);
  view = new FakeWindow();
  screen = new FakeElement('div', view);
  intents = [];
  return () => {
    vi.unstubAllGlobals();
  };
});

describe('detaching while keys are held, as when settings opens', () => {
  const holdThroughFrames = (): void => {
    view.runFrame(0);
    view.runFrame(1000);
  };

  it('repeats a held direction while attached', () => {
    attach();
    press('ArrowLeft');
    holdThroughFrames();
    expect(intents.length).toBeGreaterThan(1);
  });

  it('forgets a direction released while detached', () => {
    const detach = attach();
    press('ArrowLeft');
    detach();
    press('ArrowLeft', 'keyup');
    attach();
    intents = [];
    holdThroughFrames();
    expect(intents).toEqual([]);
  });

  it('ends a held soft drop at once, and accepts the next one', () => {
    const detach = attach();
    press('ArrowDown');
    detach();
    expect(intents).toEqual([InputIntent.SoftDropStart, InputIntent.SoftDropEnd]);
    press('ArrowDown', 'keyup');
    attach();
    press('ArrowDown');
    expect(intents.at(-1)).toBe(InputIntent.SoftDropStart);
  });

  it('ignores every key while detached', () => {
    attach()();
    for (const code of ['Enter', 'KeyP', 'Escape', 'Space', 'ArrowLeft']) {
      expect(press(code)).toBe(true);
    }
    expect(intents).toEqual([]);
  });
});
