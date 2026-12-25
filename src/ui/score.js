// Original themes. Melody entries are chord-tone degrees; -1 leaves a breath.
// Four eight-bar sections move from a theme to variation, space, and a return.
// chords: eight bars of [semitones from the root, third above it].
const EMBERS = [[0,-1,2,1,0,-1,3,2], [1,-1,0,-1,2,1,0,-1], [2,3,-1,2,1,-1,0,1], [2,-1,1,0,-1,-1,0,-1]];
const CIRCUIT = [[0,2,1,2,3,-1,2,1], [0,1,2,-1,1,0,2,-1], [3,2,1,2,0,1,-1,2], [1,0,-1,2,1,-1,0,-1]];
const HORIZON = [[2,-1,-1,3,2,-1,1,-1], [0,-1,1,-1,2,-1,-1,1], [3,-1,2,1,-1,2,3,-1], [2,-1,1,-1,0,-1,-1,-1]];
const GARDEN = [[0,1,2,-1,1,3,2,-1], [2,-1,1,0,1,-1,2,3], [3,2,-1,1,2,1,0,-1], [1,2,-1,1,0,-1,-1,-1]];

export const SCORE = {
  1: { name: 'Embers', root: 45, tempo: 68, major: false, melody: EMBERS, keys: 'felt', pad: 'sine', pulse: 0, arpeggio: 0, chords: [[0, 3], [-4, 4], [3, 4], [-2, 4], [0, 3], [-5, 3], [-4, 4], [-2, 4]] },
  2: { name: 'Working Iron', root: 43, tempo: 80, major: false, melody: CIRCUIT, keys: 'wood', pad: 'triangle', pulse: 1, arpeggio: 0.35, chords: [[0, 3], [0, 3], [-2, 4], [-2, 4], [-4, 4], [-4, 4], [-5, 3], [-2, 4]] },
  3: { name: 'The First Reply', root: 48, tempo: 86, major: false, melody: CIRCUIT, keys: 'glass', pad: 'sine', pulse: 0.7, arpeggio: 0.65, chords: [[0, 3], [-7, 3], [-2, 4], [3, 4], [-4, 4], [-7, 3], [-5, 3], [0, 3]] },
  4: { name: 'Above the Weather', root: 50, tempo: 66, major: true, melody: HORIZON, keys: 'felt', pad: 'triangle', pulse: 0, arpeggio: 0.3, chords: [[0, 4], [4, 3], [-7, 4], [0, 4], [-3, 3], [4, 3], [-7, 4], [-5, 4]] },
  5: { name: 'Gardens in Orbit', root: 48, tempo: 74, major: true, melody: GARDEN, keys: 'wood', pad: 'sine', pulse: 0.35, arpeggio: 0.3, chords: [[0, 4], [-7, 4], [-3, 3], [-5, 4], [0, 4], [-7, 4], [2, 3], [-5, 4]] },
  6: { name: 'Between Lights', root: 47, tempo: 64, major: false, melody: HORIZON, keys: 'glass', pad: 'sine', pulse: 0.25, arpeggio: 0.55, chords: [[0, 3], [0, 3], [-4, 4], [-4, 4], [-7, 3], [-4, 4], [-5, 3], [-5, 3]] },
  7: { name: 'Borrowed Sun', root: 43, tempo: 82, major: false, melody: CIRCUIT, keys: 'wood', pad: 'triangle', pulse: 1, arpeggio: 0.7, chords: [[0, 3], [3, 4], [-2, 4], [-7, 4], [0, 3], [3, 4], [-4, 4], [-2, 4]] },
  8: { name: 'Many Voices', root: 45, tempo: 76, major: true, melody: GARDEN, keys: 'felt', pad: 'triangle', pulse: 0.5, arpeggio: 0.45, chords: [[0, 4], [-5, 4], [-3, 3], [-7, 4], [0, 4], [-3, 3], [-7, 4], [-5, 4]] },
  9: { name: 'The Folded Horizon', root: 47, tempo: 62, major: false, melody: HORIZON, keys: 'glass', pad: 'sine', pulse: 0, arpeggio: 0.45, chords: [[0, 3], [1, 4], [0, 3], [-2, 3], [-4, 4], [1, 4], [-5, 3], [0, 3]] },
  10: { name: 'The Ember Returns', root: 45, tempo: 68, major: false, melody: EMBERS, keys: 'felt', pad: 'triangle', pulse: 0.2, arpeggio: 0.35, chords: [[0, 3], [-4, 4], [3, 4], [-2, 4], [-7, 3], [-4, 4], [-2, 4], [0, 4]] },
};
export const MEMORY_MOTIF = [0, 3, 7, 2];

// Score time is independent of game speed, simulation ticks, and game RNG.
// activity: 0 at rest, 1 while the player digs, 2 while a glimmer's gift lasts.
export function scoreBar(era, bar, cycle = 0, activity = 0) {
  const score = SCORE[era] || SCORE[1];
  const [offset, third] = score.chords[bar % 8];
  const root = score.root + offset, chord = [0, third, 7, 12];
  const section = Math.floor(bar / 8) % 4;
  const notes = [];
  const add = (instrument, note, at, beats, gain, pan = 0) => notes.push({ instrument, note, at, beats, gain, pan });
  for (const [i, tone] of chord.slice(0, 3).entries()) add('pad', root + 12 + tone, i * 0.025, 4.5, 0.075, (i - 1) * 0.45);
  add('bass', root - 12, 0, 3.8, 0.19);
  if (section !== 2 || bar % 2 === 0) {
    const melody = score.melody[(bar + (section === 1 ? 2 : 0)) % score.melody.length];
    for (const [i, degree] of melody.entries()) {
      if (degree < 0) continue;
      const voice = section === 1 && i === 6 ? 3 : degree;
      add('keys', root + 24 + chord[voice], i * 0.5, i === 7 ? 1.1 : 0.9, 0.16 * (i % 2 ? 0.8 : 1), Math.sin(bar + i) * 0.28);
    }
  }
  const arp = score.arpeggio + (cycle > 0 ? 0.2 : 0) + activity * 0.2;
  if (arp && (section !== 2 || activity)) for (let i = 0; i < 8; i++) add('arp', root + 12 + chord[(i + bar) % 4], i * 0.5 + 0.25, 0.65, 0.045 * arp, i % 2 ? 0.45 : -0.45);
  if (section === 3 && bar % 4 === 0) for (const [i, tone] of [0, third, 7, 2].entries()) add('memory', score.root + 36 + tone, i, 1.6, 0.055, 0.15);
  // A gift doubles the figure an octave up, off the beat.
  if (activity > 1) for (let i = 0; i < 8; i++) add('arp', root + 36 + chord[(i * 3 + bar) % 4], i * 0.5, 0.4, 0.03, i % 2 ? -0.6 : 0.6);
  const pulse = Math.max(score.pulse, activity * 0.35);
  if (pulse) for (let i = 0; i < 4; i++) add(i % 2 ? 'tick' : 'pulse', root - 12, i, 0.25, pulse * (i % 2 ? 0.028 : 0.11));
  if (activity > 1) for (let i = 0; i < 4; i++) add('tick', root, i + 0.5, 0.12, 0.018, i % 2 ? 0.3 : -0.3);
  return { score, notes };
}
