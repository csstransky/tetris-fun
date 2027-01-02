import { vi } from 'vitest';

/** Just enough of an element to receive events and be recognized as a button. */
export class FakeElement extends EventTarget {
  readonly tagName: string;
  readonly ownerDocument: { readonly defaultView: FakeWindow };
  readonly setPointerCapture = vi.fn();

  constructor(tagName: string, view: FakeWindow) {
    super();
    this.tagName = tagName;
    this.ownerDocument = { defaultView: view };
  }

  closest(selectors: string): FakeElement | null {
    return selectors.split(', ').includes(this.tagName) ? this : null;
  }
}

/** A window whose animation frames the test runs by hand, and whose timers never fire. */
export class FakeWindow extends EventTarget {
  readonly setTimeout = vi.fn(() => 0);
  readonly clearTimeout = vi.fn();
  #frames = new Map<number, (timestampMilliseconds: number) => void>();
  #nextHandle = 1;

  requestAnimationFrame(callback: (timestampMilliseconds: number) => void): number {
    const handle = this.#nextHandle;
    this.#nextHandle += 1;
    this.#frames.set(handle, callback);
    return handle;
  }

  cancelAnimationFrame(handle: number): void {
    this.#frames.delete(handle);
  }

  runFrame(timestampMilliseconds: number): void {
    const callbacks = [...this.#frames.values()];
    this.#frames.clear();
    for (const callback of callbacks) {
      callback(timestampMilliseconds);
    }
  }
}

/**
 * Sends an event to `listener` as if it had bubbled up from `target`.
 *
 * @returns `false` when a listener prevented the browser's own response, such as a button press.
 */
export const sendEvent = (
  listener: EventTarget,
  type: string,
  target: EventTarget,
  properties: Readonly<Record<string, unknown>>,
): boolean => {
  const event = Object.assign(new Event(type, { cancelable: true }), properties);
  Object.defineProperty(event, 'target', { value: target });
  return listener.dispatchEvent(event);
};
