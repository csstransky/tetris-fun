import type { GameState } from '../engine/index.ts';

/**
 * The contract every renderer implements. The game only ever talks to this interface, so the
 * flat-colour canvas renderer can later be swapped for a sprite-based one without touching
 * the engine or the React layer.
 */
export interface Renderer {
  /** Draws the state. Implementations may skip work if the state hasn't changed. */
  draw(state: GameState): void;
  /** Called when the drawing surface changes size (in CSS pixels). */
  resize(cssWidth: number, cssHeight: number, devicePixelRatio: number): void;
}
