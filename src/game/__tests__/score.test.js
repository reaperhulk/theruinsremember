import { describe, expect, it } from 'vitest';
import { SCORE, scoreBar } from '../../ui/score.js';

const pass = (era, n) => Array.from({ length: 32 }, (_, i) => scoreBar(era, n * 32 + i).notes);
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
      for (const notes of [0, 1, 2, 5].flatMap(n => pass(era, n))) {
        const chord = new Set(notes.filter(n => n.instrument === 'pad').map(n => n.note % 12));
        for (const note of notes.filter(n => ['keys', 'bass', 'arp'].includes(n.instrument))) expect(chord.has(note.note % 12)).toBe(true);
      }
    }
  });
});
