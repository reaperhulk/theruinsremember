// Original themes. Melody entries are chord-tone degrees; -1 leaves a breath.
// Four eight-bar sections move from a theme to variation, space, and a return:
// one pass. Every later pass retells it, so an hour in one era stays music.
// chords: eight bars of [semitones from the root, third above it].
const EMBERS = [[0,-1,2,1,0,-1,3,2], [1,-1,0,-1,2,1,0,-1], [2,3,-1,2,1,-1,0,1], [2,-1,1,0,-1,-1,0,-1]];
const CIRCUIT = [[0,2,1,2,3,-1,2,1], [0,1,2,-1,1,0,2,-1], [3,2,1,2,0,1,-1,2], [1,0,-1,2,1,-1,0,-1]];
const HORIZON = [[2,-1,-1,3,2,-1,1,-1], [0,-1,1,-1,2,-1,-1,1], [3,-1,2,1,-1,2,3,-1], [2,-1,1,-1,0,-1,-1,-1]];
const GARDEN = [[0,1,2,-1,1,3,2,-1], [2,-1,1,0,1,-1,2,3], [3,2,-1,1,2,1,0,-1], [1,2,-1,1,0,-1,-1,-1]];
const FURNACE = [[0,-1,0,1,2,-1,1,0], [0,-1,0,1,3,-1,2,-1], [2,1,0,-1,1,0,-1,0], [1,-1,2,-1,0,-1,-1,-1]];
const ORBIT = [[0,-1,2,-1,3,-1,-1,2], [1,-1,2,-1,-1,-1,3,-1], [3,-1,-1,2,1,-1,2,-1], [0,-1,-1,-1,2,-1,-1,-1]];
const DRIFT = [[3,-1,-1,-1,2,-1,1,-1], [-1,-1,2,-1,0,-1,-1,-1], [1,-1,-1,2,3,-1,-1,-1], [-1,2,-1,1,-1,-1,0,-1]];
const SUNWARD = [[0,1,2,3,-1,2,-1,1], [2,-1,3,-1,2,1,2,-1], [0,1,2,3,-1,3,2,-1], [1,2,-1,0,-1,-1,1,-1]];
const COUNCIL = [[2,-1,2,1,0,-1,1,-1], [3,-1,3,2,1,-1,2,-1], [0,-1,1,-1,2,-1,3,2], [1,-1,-1,0,2,-1,-1,-1]];
const FOLD = [[0,-1,-1,3,-1,-1,2,-1], [2,-1,-1,0,-1,-1,1,-1], [3,-1,-1,1,-1,-1,0,-1], [1,-1,-1,2,-1,-1,-1,-1]];

export const SCORE = {
  1: { name: 'Embers', root: 45, tempo: 68, major: false, melody: EMBERS, keys: 'felt', pad: 'sine', pulse: 0, arpeggio: 0, chords: [[0, 3], [-4, 4], [3, 4], [-2, 4], [0, 3], [-5, 3], [-4, 4], [-2, 4]] },
  2: { name: 'Working Iron', root: 43, tempo: 80, major: false, melody: FURNACE, keys: 'wood', pad: 'triangle', pulse: 1, arpeggio: 0.35, chords: [[0, 3], [0, 3], [-2, 4], [-2, 4], [-4, 4], [-4, 4], [-5, 3], [-2, 4]] },
  3: { name: 'The First Reply', root: 48, tempo: 86, major: false, melody: CIRCUIT, keys: 'glass', pad: 'sine', pulse: 0.7, arpeggio: 0.65, chords: [[0, 3], [-7, 3], [-2, 4], [3, 4], [-4, 4], [-7, 3], [-5, 3], [0, 3]] },
  4: { name: 'Above the Weather', root: 50, tempo: 66, major: true, melody: ORBIT, keys: 'felt', pad: 'triangle', pulse: 0, arpeggio: 0.3, chords: [[0, 4], [4, 3], [-7, 4], [0, 4], [-3, 3], [4, 3], [-7, 4], [-5, 4]] },
  5: { name: 'Gardens in Orbit', root: 48, tempo: 74, major: true, melody: GARDEN, keys: 'wood', pad: 'sine', pulse: 0.35, arpeggio: 0.3, chords: [[0, 4], [-7, 4], [-3, 3], [-5, 4], [0, 4], [-7, 4], [2, 3], [-5, 4]] },
  6: { name: 'Between Lights', root: 47, tempo: 64, major: false, melody: DRIFT, keys: 'glass', pad: 'sine', pulse: 0.25, arpeggio: 0.55, chords: [[0, 3], [0, 3], [-4, 4], [-4, 4], [-7, 3], [-4, 4], [-5, 3], [-5, 3]] },
  7: { name: 'Borrowed Sun', root: 43, tempo: 82, major: false, melody: SUNWARD, keys: 'wood', pad: 'triangle', pulse: 1, arpeggio: 0.7, chords: [[0, 3], [3, 4], [-2, 4], [-7, 4], [0, 3], [3, 4], [-4, 4], [-2, 4]] },
  8: { name: 'Many Voices', root: 45, tempo: 76, major: true, melody: COUNCIL, keys: 'felt', pad: 'triangle', pulse: 0.5, arpeggio: 0.45, chords: [[0, 4], [-5, 4], [-3, 3], [-7, 4], [0, 4], [-3, 3], [-7, 4], [-5, 4]] },
  9: { name: 'The Folded Horizon', root: 47, tempo: 62, major: false, melody: FOLD, keys: 'glass', pad: 'sine', pulse: 0, arpeggio: 0.45, chords: [[0, 3], [1, 4], [0, 3], [-2, 3], [-4, 4], [1, 4], [-5, 3], [0, 3]] },
  10: { name: 'The Ember Returns', root: 45, tempo: 68, major: false, melody: EMBERS, keys: 'felt', pad: 'triangle', pulse: 0.2, arpeggio: 0.35, chords: [[0, 3], [-4, 4], [3, 4], [-2, 4], [-7, 3], [-4, 4], [-2, 4], [0, 4]] },
};
export const MEMORY_MOTIF = [0, 3, 7, 2];

// Ways to retell a bar of melody. Each keeps to the chord, so nothing clashes.
const TELLINGS = [
  line => line,
  // Backwards, as an answer.
  line => [...line].reverse(),
  // Only what falls on the beat, held longer.
  line => line.map((degree, i) => (i % 2 ? -1 : degree)),
  // Upside down.
  line => line.map(degree => (degree < 0 ? -1 : 3 - degree)),
  // The breaths filled by a neighbor.
  line => line.map((degree, i) => (degree >= 0 || i % 2 === 0 ? degree : (Math.max(0, line[i - 1]) + 1) % 4)),
];
// Who plays the tune in each later cycle. An era never gets back the voice it
// was written for until the whole band has had a turn.
const PLAYERS = ['reed', 'bell', 'felt', 'glass', 'wood'];
const player = (score, cycle) => {
  if (!cycle) return score.keys;
  const others = PLAYERS.filter(keys => keys !== score.keys);
  return [...others, score.keys][(cycle - 1) % PLAYERS.length];
};

// Which telling each section of a pass gets. The first pass is always the
// theme as written, though a later cycle only opens with it.
const telling = (era, pass, section, cycle) => {
  if (!pass) return cycle && section ? (cycle + section) % TELLINGS.length : 0;
  return (pass * 3 + section * (pass % 2 ? 2 : 1) + era + cycle) % TELLINGS.length;
};

// Score time is independent of game speed, simulation ticks, and game RNG.
// activity: 0 at rest, 1 while the player digs, 2 while a glimmer's gift lasts.
export function scoreBar(era, bar, cycle = 0, activity = 0) {
  const score = SCORE[era] || SCORE[1];
  const pass = Math.floor(bar / 32);
  const section = Math.floor(bar / 8) % 4;
  // Every other pass, the middle sections begin from the far half of the progression.
  const away = pass % 2 === 1 && (section === 1 || section === 2);
  const [offset, third] = score.chords[(bar + (away ? 4 : 0)) % 8];
  const root = score.root + offset, chord = [0, third, 7, 12];
  // The last era hears the others again: once its own theme has been told, the
  // middle sections borrow a tune, and its voice, from each earlier era in turn.
  const tune = era === 10 && pass && (section === 1 || section === 2) ? SCORE[2 + (pass * 2 + section) % 8] : score;
  const keys = tune === score ? player(score, cycle) : tune.keys;
  const notes = [];
  const add = (instrument, note, at, beats, gain, pan = 0) => notes.push({ instrument, note, at, beats, gain, pan, keys });
  for (const [i, tone] of chord.slice(0, 3).entries()) add('pad', root + 12 + tone, i * 0.025, 4.5, 0.075, (i - 1) * 0.45);
  add('bass', root - 12, 0, 3.8, 0.19);
  // Every third pass the tune sinks an octave and the keys leave room above it.
  const low = pass % 3 === 2 && section !== 3;
  if (section !== 2 || bar % 2 === 0) {
    const melody = TELLINGS[tune === score ? telling(era, pass, section, cycle) : 0](tune.melody[(bar + (section === 1 ? 2 : 0)) % tune.melody.length]);
    for (const [i, degree] of melody.entries()) {
      if (degree < 0) continue;
      const voice = section === 1 && i === 6 ? 3 : degree;
      const held = melody[i + 1] === -1 ? 1.5 : 0.9;
      add('keys', root + (low ? 12 : 24) + chord[voice], i * 0.5, i === 7 ? 1.1 : held, 0.16 * (i % 2 ? 0.8 : 1), Math.sin(bar + i) * 0.28);
    }
  }
  // A slow second voice joins the return once the theme has been heard through.
  if (pass && section === 3 && bar % 2) add('keys', root + 36 + chord[(bar >> 1) % 3], 1, 2.8, 0.06, -0.35);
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

// At midwinter somebody follows the tune on small bells, an octave up, for as
// much of it as falls on the beat.
export const withBells = notes => [...notes, ...notes.filter(({ instrument, at }) => instrument === 'keys' && at % 1 === 0)
  .map(event => ({ ...event, keys: 'bell', note: event.note + 12, beats: 1.6, gain: event.gain * 0.36, pan: 0.4 }))];
