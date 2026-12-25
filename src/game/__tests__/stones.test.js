import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createStones, stoneAt } from '../../ui/scenes/stones.js';
import { COLUMNS } from '../../ui/scenes/kit.js';
import { TUNES } from '../tunes.js';

describe('the standing stones', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });
  const listen = () => {
    const heard = { struck: [], answered: [], tunes: 0 };
    const stones = createStones({ onNote: (stone, answer) => heard[answer ? 'answered' : 'struck'].push(stone), onTune: () => { heard.tunes++; } });
    return { heard, stones };
  };

  it('answer a pause with the tune, once, until it is known', () => {
    const { heard, stones } = listen();
    stones.strike(2, 3, false);
    vi.advanceTimersByTime(20000);
    expect(heard).toEqual({ struck: [2], answered: TUNES[3].notes, tunes: 0 });
    stones.strike(2, 3, true);
    vi.advanceTimersByTime(20000);
    expect(heard.answered).toEqual(TUNES[3].notes);
  });

  it('know every tune when it is played back, even after a false start', () => {
    for (const [era, { notes }] of Object.entries(TUNES)) {
      const { heard, stones } = listen();
      for (const stone of [3, ...notes]) { stones.strike(stone, era, false); vi.advanceTimersByTime(300); }
      vi.advanceTimersByTime(20000);
      expect(heard.tunes, `era ${era}`).toBe(1);
      expect(heard.answered).toEqual([]);
    }
  });

  it('stop answering when somebody strikes again, and ignore hammering', () => {
    const { heard, stones } = listen();
    stones.strike(0, 1, false);
    vi.advanceTimersByTime(1500);
    expect(heard.answered).toHaveLength(1);
    for (let i = 0; i < 30; i++) { stones.strike(0, 1, false); vi.advanceTimersByTime(100); }
    vi.advanceTimersByTime(20000);
    expect(heard.answered).toHaveLength(1);
    expect(heard.tunes).toBe(0);
  });

  it('are where they are drawn', () => {
    COLUMNS.forEach(([x, base, height], i) => expect(stoneAt(x, base - height / 2)).toBe(i));
    expect(stoneAt(140, 110)).toBeNull();
    expect(stoneAt(47, 20)).toBeNull();
  });
});
