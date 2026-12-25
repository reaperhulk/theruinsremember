import { describe, expect, it } from 'vitest';
import { SCORE, scoreBar, withBells } from '../../ui/score.js';

const pass = (era, n, cycle = 0) => Array.from({ length: 32 }, (_, i) => scoreBar(era, n * 32 + i, cycle).notes);
const tune = bars => JSON.stringify(bars.map(notes => notes.filter(n => n.instrument === 'keys').map(n => [n.at, n.note])));

describe('the score', () => {
  it('gives every era its own music, and never repeats a pass straight away', () => {
    const themes = Object.keys(SCORE).map(era => tune(pass(Number(era), 0)));
    expect(new Set(themes).size).toBe(10);
    for (const era of Object.keys(SCORE).map(Number)) {
      const passes = [0, 1, 2, 3, 4, 5].map(n => tune(pass(era, n)));
      expect(new Set(passes).size, SCORE[era].name).toBe(6);
    }
  });

  it('keeps every pitched note in the chord under it', () => {
    for (const era of Object.keys(SCORE).map(Number)) {
      for (const notes of [0, 1, 2, 5].flatMap(n => [...pass(era, n), ...pass(era, n, 2)])) {
        const chord = new Set(notes.filter(n => n.instrument === 'pad').map(n => n.note % 12));
        for (const note of notes.filter(n => ['keys', 'bass', 'arp'].includes(n.instrument))) expect(chord.has(note.note % 12)).toBe(true);
      }
    }
  });

  it('has bells at midwinter that only ever follow the tune, above it and softer', () => {
    const bars = pass(1, 0), added = bars.flatMap(notes => withBells(notes).slice(notes.length)), keys = bars.flat().filter(n => n.instrument === 'keys');
    expect(added.length).toBeGreaterThan(40);
    for (const bell of added) expect(keys.some(n => n.at === bell.at && n.note === bell.note - 12 && n.gain > bell.gain * 2)).toBe(true);
  });

  it('opens a later cycle with the theme it knows, on another instrument, and then tells it differently', () => {
    const plays = (era, cycle) => pass(era, 0, cycle)[0].find(n => n.instrument === 'keys').keys;
    for (const era of Object.keys(SCORE).map(Number)) {
      expect(plays(era, 0)).toBe(SCORE[era].keys);
      expect(new Set([1, 2, 3, 4, 5].map(cycle => plays(era, cycle))).size).toBe(5);
      expect(plays(era, 1)).not.toBe(SCORE[era].keys);
      expect(tune(pass(era, 0, 1).slice(0, 8))).toBe(tune(pass(era, 0).slice(0, 8)));
      expect(tune(pass(era, 0, 1))).not.toBe(tune(pass(era, 0)));
    }
  });
});
