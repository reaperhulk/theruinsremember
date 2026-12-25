import { describe, expect, it } from 'vitest';
import { createPacer } from '../../ui/pacer.js';

// Runs the pacer against a screen whose frames take `cost(quality)` milliseconds.
function screen(cost) {
  const quality = { current: 1 };
  let changes = 0;
  const pace = createPacer(quality, () => { changes++; });
  let now = cost;
  return {
    quality,
    changes: () => changes,
    becomes(next) { now = next; },
    run(frames) { for (let i = 0; i < frames; i++) pace(now(quality.current)); },
  };
}

describe('the pacer', () => {
  it('leaves a quick screen alone, however slow the loading was', () => {
    const shown = screen(() => 120);
    shown.run(80);
    shown.becomes(() => 16.7);
    shown.run(5000);
    expect(shown.quality.current).toBe(1);
    expect(shown.changes()).toBe(0);
  });

  it('softens a screen that painting slows down, and stays there', () => {
    const shown = screen(q => 50 * q * q);
    shown.run(20000);
    expect(shown.quality.current).toBe(0.75);
    expect(shown.changes()).toBe(1);
  });

  it('goes back to sharp where softening does not help', () => {
    const shown = screen(() => 45);
    shown.run(600);
    expect(shown.quality.current).toBe(1);
  });

  it('leaves a phone held to 30 frames a second alone', () => {
    const shown = screen(() => 33.4);
    shown.run(20000);
    expect(shown.changes()).toBe(0);
  });

  it('tries less and less often where softening does not help', () => {
    const shown = screen(() => 45);
    shown.run(30000);
    expect(shown.changes()).toBeLessThanOrEqual(8);
    expect(shown.quality.current).toBe(1);
  });

  it('sharpens again once the frames come easily', () => {
    const shown = screen(q => 50 * q * q);
    shown.run(1000);
    shown.becomes(() => 16.7);
    shown.run(2000);
    expect(shown.quality.current).toBe(1);
  });

  it('tries less and less often on a screen at the edge', () => {
    const shown = screen(q => q > 0.8 ? 40 : 16.7);
    shown.run(20000);
    const early = shown.changes();
    shown.run(20000);
    expect(shown.changes() - early).toBeLessThan(early);
  });
});
