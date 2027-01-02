/** @returns `value` held between 0 and 1. */
export const clampToUnit = (value: number): number => Math.min(Math.max(value, 0), 1);

/** @returns A quick start that slows to a stop: 0 to 1 for `t` from 0 to 1. */
export const easeOut = (t: number): number => 1 - (1 - t) * (1 - t);
