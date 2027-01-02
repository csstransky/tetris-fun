import { describe, expect, it } from 'vitest';
import { clampToUnit, easeOut } from '@/graphics/effects/easing.ts';

describe('clampToUnit', () => {
  it('holds values between 0 and 1', () => {
    expect(clampToUnit(-0.5)).toBe(0);
    expect(clampToUnit(0.25)).toBe(0.25);
    expect(clampToUnit(3)).toBe(1);
  });
});

describe('easeOut', () => {
  it('runs from 0 to 1, fast at first and slowing to a stop', () => {
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
    expect(easeOut(0.5)).toBeGreaterThan(0.5);
  });
});
