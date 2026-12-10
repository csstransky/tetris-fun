import type { GameState } from '../engine/index.ts';

/**
 * The contract every renderer implements. The game only ever talks to this interface, so the
 * flat-colour canvas renderer can later be swapped for a sprite-based one without touching
 * the engine or the React layer.
 */
export interface Renderer {
  /**
   * Draws the state. Called every frame, so implementations may skip work when `state` is the
   * same object as last time.
   */
  draw(state: GameState): void;
  /**
   * Fits the drawing to the space available. Must be called before the first `draw`, and again
   * whenever the space or the device pixel ratio changes.
   *
   * @param cssWidth - Space available, in CSS pixels. The board may use less to keep its shape.
   * @param cssHeight - Space available, in CSS pixels.
   * @param devicePixelRatio - Usually `window.devicePixelRatio`.
   */
  resize(cssWidth: number, cssHeight: number, devicePixelRatio: number): void;
}
