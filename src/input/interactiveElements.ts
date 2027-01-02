const INTERACTIVE_ELEMENTS = 'button, a, input, select, textarea';

/** @returns Whether an event landed on a control that handles presses itself, or inside one. */
export const isInsideInteractiveElement = (eventTarget: EventTarget | null): boolean => {
  return eventTarget instanceof Element && eventTarget.closest(INTERACTIVE_ELEMENTS) !== null;
};
