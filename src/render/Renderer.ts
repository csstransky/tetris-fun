import type { GameState } from '@/engine/index.ts';

/** How line clears look and what shakes. None of it changes the game's timing. */
export interface EffectSettings {
  /** `full` plays the level's own effect; `simple` always fades the rows quietly. */
  readonly lineClearEffects: 'full' | 'simple';
  /** Whether the board shakes when a big clear lands, and the Hold box when a piece goes in. */
  readonly screenShake: boolean;
  /** Whether line clears may light up: the white flash on a Tetris, and bright effects. */
  readonly flashes: boolean;
}

/** Everything on: the game as designed. */
export const DEFAULT_EFFECT_SETTINGS: EffectSettings = {
  lineClearEffects: 'full',
  screenShake: true,
  flashes: true,
};

/**
 * The contract every renderer implements. The game only ever talks to this interface, so the
 * pixel-art canvas renderer could be swapped for another one (WebGL, say) without touching the
 * engine or the React layer.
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
  /** Changes how line clears look, from the next frame on. */
  setEffectSettings(settings: EffectSettings): void;
}
