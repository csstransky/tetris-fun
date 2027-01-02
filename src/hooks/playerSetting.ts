const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** One setting shared by every component that reads it, for `useSyncExternalStore`. */
export interface PlayerSetting<Value> {
  readonly subscribe: (onChange: () => void) => () => void;
  readonly getSnapshot: () => Value;
  /** Saves a new value and applies it everywhere at once. */
  readonly update: (value: Value) => void;
}

/** How a {@link PlayerSetting} is stored and what it defaults to. */
export interface PlayerSettingDefinition<Value> {
  /** Called once per page. Returns `null` until the player has chosen. */
  readonly read: () => Value | null;
  readonly save: (value: Value) => void;
  /**
   * @returns The value to use. Must be a primitive, `saved` itself or a constant, never a new
   *   object, as the selector rule asks.
   */
  readonly resolve: (saved: Value | null, prefersReducedMotion: boolean) => Value;
}

/** Creates a setting that falls back to a default for the player's motion preference. */
export const createPlayerSetting = <Value>({
  read,
  save,
  resolve,
}: PlayerSettingDefinition<Value>): PlayerSetting<Value> => {
  let saved = read();
  const listeners = new Set<() => void>();
  return {
    subscribe: (onChange) => {
      const query = window.matchMedia(REDUCED_MOTION_QUERY);
      listeners.add(onChange);
      query.addEventListener('change', onChange);
      return () => {
        listeners.delete(onChange);
        query.removeEventListener('change', onChange);
      };
    },
    getSnapshot: () => resolve(saved, window.matchMedia(REDUCED_MOTION_QUERY).matches),
    update: (value) => {
      saved = value;
      save(value);
      for (const listener of listeners) {
        listener();
      }
    },
  };
};
