// Synthesized sound effects. Pitched sounds take their notes from the key of
// the music that is playing, so digging and buying sit inside the score.
import { RELIC_SOUNDS } from './relicSounds.js';
import { MEMORY_MOTIF, SCORE } from './score.js';

const hz = midi => 440 * 2 ** ((midi - 69) / 12);
const MINOR = [0, 3, 5, 7, 10];
const MAJOR = [0, 2, 4, 7, 9];
// Nothing should pierce, or climb out of hearing: past here a note comes down an octave.
const HIGHEST = 8000;
const within = frequency => { while (frequency > HIGHEST) frequency /= 2; return frequency; };

// The two raw sounds everything is made of, tones and noise, in a short, dark room.
export function createVoices(ctx, bus) {
  const room = ctx.createConvolver();
  const impulse = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * 1.1), ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = impulse.getChannelData(channel);
    let low = 0;
    for (let i = 0; i < samples.length; i++) {
      low += (Math.random() * 2 - 1 - low) * 0.35;
      samples[i] = low * (1 - i / samples.length) ** 4;
    }
  }
  room.buffer = impulse;
  const wet = ctx.createGain();
  wet.gain.value = 0.5;
  room.connect(wet); wet.connect(bus);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const grain = noise.getChannelData(0);
  for (let i = 0; i < grain.length; i++) grain[i] = Math.random() * 2 - 1;

  // Where a sound's envelope goes: straight to the bus, or placed left or right first.
  function place(envelope, pan, echo) {
    const nodes = [envelope];
    let out = envelope;
    if (pan) { out = ctx.createStereoPanner(); out.pan.value = pan; envelope.connect(out); nodes.push(out); }
    out.connect(bus);
    if (echo) { const send = ctx.createGain(); send.gain.value = echo; out.connect(send); send.connect(room); nodes.push(send); }
    return () => { for (const node of nodes) node.disconnect(); };
  }

  function tone(frequency, { at = 0, length = 0.3, gain = 0.05, type = 'sine', attack = 0.004, to, echo = 0.4, pan = 0 }) {
    const start = ctx.currentTime + at;
    const osc = ctx.createOscillator(), envelope = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, start + length);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.linearRampToValueAtTime(gain, start + attack);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(envelope);
    const release = place(envelope, pan, echo);
    osc.start(start); osc.stop(start + length + 0.02);
    osc.onended = () => { osc.disconnect(); release(); };
  }

  function hiss(frequency, { at = 0, length = 0.08, gain = 0.1, q = 1, to, attack = 0.002, type = 'bandpass', echo = 0.3, pan = 0 }) {
    const start = ctx.currentTime + at;
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), envelope = ctx.createGain();
    source.buffer = noise; source.loop = true;
    filter.type = type; filter.Q.value = q;
    filter.frequency.setValueAtTime(frequency, start);
    if (to) filter.frequency.exponentialRampToValueAtTime(to, start + length);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.linearRampToValueAtTime(gain, start + attack);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + length);
    source.connect(filter); filter.connect(envelope);
    const release = place(envelope, pan, echo);
    source.start(start, Math.random() * 0.5, length + 0.05);
    source.onended = () => { source.disconnect(); filter.disconnect(); release(); };
  }
  return { tone, hiss, noise };
}

// What a glimmer turns out to hold, heard once its chime has opened: `note` is
// the scale of the era it is caught in.
const GIFTS = {
  // The lid of a crate, and what slides out.
  cache({ tone, hiss }) {
    hiss(420, { at: 0.3, length: 0.09, gain: 0.12, q: 1.1 }); tone(120, { at: 0.3, length: 0.12, gain: 0.08, to: 70 });
    for (let i = 0; i < 9; i++) tone(1700 + (i * 739) % 1500, { at: 0.42 + i * 0.045 + (i % 3) * 0.012, length: 0.09, gain: 0.014, type: 'triangle', pan: (i % 3 - 1) * 0.4 });
  },
  // Everything at work again: a wide, warm chord that takes its time.
  remembrance({ tone }, note) {
    [0, 4, 7, 9].forEach((degree, i) => tone(note(degree, 2), { at: 0.28 + i * 0.05, length: 1.9, gain: 0.03, attack: 0.25, type: 'triangle', pan: (i - 1.5) * 0.3, echo: 1 }));
  },
  // The ground shifts.
  looseEarth({ tone, hiss }) {
    hiss(130, { at: 0.25, length: 0.9, gain: 0.17, q: 0.7, to: 60, attack: 0.12, type: 'lowpass' }); tone(62, { at: 0.25, length: 0.7, gain: 0.04, to: 40, attack: 0.05 });
    for (let i = 0; i < 6; i++) hiss(900 + (i * 577) % 900, { at: 0.4 + i * 0.09, length: 0.03, gain: 0.05, q: 2, pan: (i % 3 - 1) * 0.5 });
  },
  // Somebody has already started building: three taps and a nail home.
  familiarGround({ tone, hiss }) {
    [0, 0.13, 0.26, 0.46].forEach((at, i) => { hiss(1500 + i * 180, { at: 0.3 + at, length: 0.035, gain: 0.09, q: 2 }); tone(310 + i * 24, { at: 0.3 + at, length: 0.07, gain: 0.04, type: 'triangle' }); });
  },
  // A lot of people finding the beat.
  goodCompany({ hiss }) {
    for (let clap = 0; clap < 3; clap++) for (let hand = 0; hand < 4; hand++) hiss(1150 + hand * 210, { at: 0.32 + clap * 0.24 + hand * 0.009 * (3 - clap), length: 0.05, gain: 0.045, q: 1.2, pan: (hand - 1.5) * 0.45, echo: 0.6 });
  },
  // Picks, from a long way down, and a voice that knows the tune.
  lastCrew({ tone, hiss }, note) {
    [[0, -0.5], [0.21, 0.4], [0.37, -0.1], [0.6, 0.6], [0.74, -0.6]].forEach(([at, pan]) => { hiss(1900, { at: 0.3 + at, length: 0.04, gain: 0.03, q: 1.6, pan, echo: 1.6 }); tone(note(4, 3), { at: 0.3 + at, length: 0.3, gain: 0.01, type: 'triangle', pan, echo: 1.6 }); });
    [0, 2, 1].forEach((degree, i) => tone(note(degree, 1), { at: 0.45 + i * 0.3, length: 0.5, gain: 0.03, attack: 0.08, type: 'triangle', echo: 1.4 }));
  },
  // All of those hands, one after another, faster.
  ancientHands({ tone, hiss }) {
    let at = 0.25;
    for (let i = 0; i < 9; i++) { tone(105, { at, length: 0.1, gain: 0.05 + i * 0.006, to: 58, pan: i % 2 ? 0.4 : -0.4 }); hiss(1700, { at, length: 0.025, gain: 0.04, q: 1.2, pan: i % 2 ? 0.4 : -0.4 }); at += 0.13 - i * 0.009; }
  },
};

// What each era digs through: the scrape of the pick (its pitch, sharpness and
// length), the thud beneath it (from, to), and how the ground rings
// (overtones of the note, their wave and how long they last).
const GROUND = {
  1: { scrape: [2300, 0.9, 0.045], thud: [150, 62], ring: [1], wave: 'triangle', last: 0.16 },              // packed earth
  2: { scrape: [3100, 2.4, 0.05], thud: [170, 70], ring: [1, 2.76], wave: 'triangle', last: 0.26 },         // iron plate
  3: { scrape: [4200, 3, 0.03], thud: [190, 90], ring: [1, 2], wave: 'square', last: 0.09 },                // glass and circuitry
  4: { scrape: [900, 0.7, 0.07], thud: [105, 48], ring: [0.5], wave: 'sine', last: 0.12 },                  // dust, heard through a helmet
  5: { scrape: [5200, 1.6, 0.05], thud: [140, 66], ring: [1, 3.01], wave: 'sine', last: 0.3 },              // ice
  6: { scrape: [3600, 2, 0.04], thud: [130, 58], ring: [1, 1.5], wave: 'sine', last: 0.42 },                // crystal
  7: { scrape: [1500, 1.2, 0.08], thud: [165, 50], ring: [1, 2.41], wave: 'triangle', last: 0.34 },         // hot metal
  8: { scrape: [2700, 1.1, 0.04], thud: [155, 74], ring: [1, 4], wave: 'triangle', last: 0.2 },             // marble
  9: { scrape: [650, 0.6, 0.12], thud: [88, 34], ring: [0.5, 1.5], wave: 'sine', last: 0.55 },              // almost nothing
  10: { scrape: [2300, 0.9, 0.06], thud: [150, 62], ring: [1, 1.005, 2], wave: 'triangle', last: 0.4 },     // packed earth, twice over
};

export function createEffects(ctx, bus) {
  const voices = createVoices(ctx, bus);
  const { tone, hiss } = voices;
  // Resolve an era to its key: a scale degree becomes a frequency.
  const key = era => {
    const score = SCORE[era] || SCORE[1];
    const scale = score.major ? MAJOR : MINOR;
    return (degree, octave = 0) => within(hz(score.root + 12 * (octave + Math.floor(degree / 5)) + scale[((degree % 5) + 5) % 5]));
  };

  return {
    // A pick on stone. The ring climbs as the relic comes loose.
    dig(era, progress, geode) {
      const note = key(era);
      // Crystal answers high up, and goes on ringing.
      if (geode) [0, 2, 4].forEach((degree, i) => tone(note(Math.floor(progress * 5) + degree + (Math.random() < 0.5 ? 1 : 0), 4), { at: i * 0.035, length: 0.9 - i * 0.15, gain: 0.016 / (1 + i * 0.4), echo: 1.4 }));
      const loose = 0.92 + Math.random() * 0.16;
      const { scrape: [pitch, q, length], thud: [from, to], ring, wave, last } = GROUND[era] || GROUND[1];
      hiss(pitch * loose, { length, gain: 0.13 + q * 0.03, q, echo: 0.15 });
      tone(from * loose, { length: 0.07, gain: 0.13, to, echo: 0.1 });
      const pitched = note(Math.floor(progress * 10), 3) * (0.998 + Math.random() * 0.004);
      const gain = (0.018 + progress * 0.012) * (wave === 'square' ? 0.4 : wave === 'sine' ? 1.3 : 1);
      ring.forEach((ratio, i) => tone(within(pitched * ratio), { length: last / (1 + i * 0.5), gain: gain / (1 + i), type: wave, echo: 0.7 }));
    },
    // A clean hit on a seam: steel ringing, a step higher for each in a row.
    strike(era, chain) {
      const root = key(era)(4 + Math.min(8, chain), 3);
      [[1, 0.05, 0.7], [2.01, 0.024, 0.45], [3.93, 0.012, 0.25]].forEach(([ratio, gain, length]) => tone(within(root * ratio), { length, gain, type: ratio === 1 ? 'triangle' : 'sine', echo: 1 }));
      hiss(4800, { length: 0.06, gain: 0.12, q: 0.8 });
      tone(110, { length: 0.12, gain: 0.14, to: 45, echo: 0.2 });
    },
    // The crust gives way.
    relic(era, first) {
      const note = key(era);
      hiss(900, { length: 0.35, gain: 0.2, q: 0.5, to: 200 });
      tone(90, { length: 0.35, gain: 0.16, to: 40 });
      const phrase = first ? [0, 2, 4, 5, 7, 9] : [2, 4, 5];
      phrase.forEach((degree, i) => tone(note(degree, 3), { at: 0.06 + i * 0.07, length: first ? 1.1 : 0.5, gain: 0.04, type: 'triangle', echo: 1 }));
      if (first) [0, 2, 4].forEach(degree => tone(note(degree, 2), { at: 0.45, length: 1.6, gain: 0.03, attack: 0.15, echo: 1 }));
    },
    // Picked up from its shelf.
    handle(id) { RELIC_SOUNDS[id]?.(voices); },
    // Something set down heavily, then a note that rises with how many you own.
    build(era, owned) {
      const note = key(era);
      tone(120, { length: 0.14, gain: 0.17, to: 48, echo: 0.2 });
      hiss(700, { length: 0.07, gain: 0.12, q: 0.7, echo: 0.2 });
      // Built of what its own era digs through.
      const { scrape: [pitch, q, length], ring, wave } = GROUND[era] || GROUND[1];
      hiss(pitch * 0.8, { at: 0.05, length: length * 1.6, gain: 0.05 + q * 0.015, q, echo: 0.4 });
      ring.forEach((ratio, i) => tone(note(owned % 5 + 5, 1) * ratio, { at: 0.03 + i * 0.02, length: 0.35, gain: (wave === 'square' ? 0.02 : 0.04) / (1 + i), type: i ? 'sine' : wave, echo: 0.6 }));
    },
    improve(era) {
      const note = key(era);
      [0, 2, 4].forEach((degree, i) => tone(note(degree, 3), { at: i * 0.055, length: 0.45, gain: 0.04, type: 'triangle', echo: 0.7 }));
      hiss(5200, { at: 0.02, length: 0.22, gain: 0.02, q: 2, to: 8000 });
    },
    // A glimmer surfaces: quiet, high and a little unsettled.
    glimmer(era, pair) {
      const note = key(era);
      // Two of them answer each other from either side.
      if (pair) [[4, -0.7], [7, 0.7], [6, -0.7], [9, 0.7]].forEach(([degree, pan], i) => tone(note(degree, 3), { at: 0.06 + i * 0.13, length: 0.9, gain: 0.022, attack: 0.03, pan, echo: 1 }));
      [4, 7, 6, 9].forEach((degree, i) => tone(note(degree, 4), { at: i * 0.13, length: 0.9, gain: 0.022, attack: 0.03, echo: 1.4 }));
    },
    caught(era, gift) {
      const note = key(era);
      [0, 2, 4, 5, 7, 9, 10].forEach((degree, i) => tone(note(degree, 4), { at: i * 0.04, length: 0.5, gain: 0.03, echo: 1.2 }));
      hiss(3000, { length: 0.4, gain: 0.035, q: 1.5, to: 9000, attack: 0.1 });
      GIFTS[gift]?.({ tone, hiss }, note);
    },
    // Each light on a trail sounds a step above the last.
    trail(era, step) {
      const note = key(era);
      [0, 2].forEach((degree, i) => tone(note(step + degree, 4), { at: i * 0.06, length: 0.6, gain: 0.035, echo: 1.3 }));
    },
    // Somebody says something: a few hummed syllables in the key of the place,
    // one for each word, each person at a pitch of their own.
    speak(era, who, words) {
      const note = key(era);
      let at = 0;
      words.split(' ').slice(0, 7).forEach((word, i, { length }) => {
        const last = i === length - 1, long = 0.07 + Math.min(6, word.length) * 0.014 + (last ? 0.12 : 0);
        const pitch = note([0, 2, 1, 3, 2, 4][who % 6] + (last ? 0 : (word.charCodeAt(0) + word.length) % 3), 1 + who % 2);
        tone(pitch, { at, length: long, gain: 0.05, attack: 0.018, type: 'triangle', to: pitch * (last ? 0.94 : 1.02), echo: 0.35 });
        tone(pitch * 3, { at, length: long * 0.7, gain: 0.012, attack: 0.018, echo: 0.2 });
        at += long + 0.025;
      });
    },
    // One of the standing stones: mostly the note, then what is under it. The
    // place answers more softly than whoever struck it.
    stone(era, height, answer) {
      const pitch = key(era)([0, 2, 3, 5][height], 2), gain = answer ? 0.6 : 1, pan = [-0.5, 0.4, -0.35, 0.55][height];
      [[1, 0.075, 1.5], [2, 0.026, 0.9], [2.99, 0.012, 0.5], [0.5, 0.03, 1.2]].forEach(([ratio, level, length]) => tone(pitch * ratio, { length, gain: level * gain, attack: 0.012, type: ratio === 1 ? 'triangle' : 'sine', pan, echo: 1.1 }));
    },
    // All four at once, and the ring under them.
    tune(era) {
      const note = key(era);
      [0, 2, 3, 5, 7].forEach((degree, i) => tone(note(degree, 2), { at: i * 0.07, length: 2.4, gain: 0.034, attack: 0.03, type: 'triangle', pan: (i - 2) * 0.25, echo: 1.4 }));
      tone(note(0, 0), { length: 2.6, gain: 0.07, attack: 0.2, echo: 0.8 });
    },
    // Two short barks, the second one surer of itself.
    dog() {
      [[0, 300, 0.09], [0.17, 340, 0.12]].forEach(([at, pitch, length]) => {
        tone(pitch * 0.8, { at, length, gain: 0.075, type: 'triangle', attack: 0.012, to: pitch * 0.55, echo: 0.3 });
        tone(pitch * 1.7, { at, length: length * 0.8, gain: 0.02, type: 'sawtooth', attack: 0.012, to: pitch, echo: 0.2 });
        hiss(900, { at, length: length * 0.8, gain: 0.035, q: 1.4, to: 500, attack: 0.01 });
      });
    },
    // Joining in: up to the note, held a little too long, and down again.
    howl(era) {
      const top = key(era)(3, 2);
      for (const [ratio, gain, type] of [[1, 0.042, 'triangle'], [2.02, 0.012, 'sine'], [3.01, 0.006, 'sine']]) {
        tone(top * 0.72 * ratio, { length: 0.42, gain, type, attack: 0.09, to: top * ratio, echo: 0.8 });
        tone(top * ratio, { at: 0.24, length: 1.35, gain: gain * 1.1, type, attack: 0.16, to: top * 0.86 * ratio, echo: 1 });
      }
    },
    // A small question, and then a purr.
    cat() {
      tone(520, { length: 0.16, gain: 0.028, type: 'triangle', attack: 0.03, to: 760, echo: 0.4 });
      for (let i = 0; i < 30; i++) {
        const swell = Math.sin((i + 0.5) / 30 * Math.PI) ** 0.6;
        hiss(240 + (i % 14 < 7 ? 40 : 0), { at: 0.22 + i * 0.042, length: 0.036, gain: 0.26 * swell, q: 1.3, attack: 0.008, type: 'lowpass', echo: 0 });
      }
    },
    // Not enough salvage: a knuckle on an empty box.
    refused() {
      for (const at of [0, 0.09]) { tone(150, { at, length: 0.07, gain: 0.07, to: 95 }); hiss(700, { at, length: 0.03, gain: 0.03, q: 1.2 }); }
    },
    faded(era) {
      const note = key(era);
      [4, 2, 0].forEach((degree, i) => tone(note(degree, 3), { at: i * 0.12, length: 0.5, gain: 0.014, attack: 0.04, echo: 1 }));
    },
    achievement(era) {
      const note = key(era);
      [0, 2, 4, 5].forEach((degree, i) => tone(note(degree, 2), { at: i * 0.08, length: 0.45, gain: 0.05, type: 'triangle', echo: 0.8 }));
    },
    discovery() {
      MEMORY_MOTIF.forEach((step, i) => tone(hz(57 + step), { at: i * 0.2, length: 0.9, gain: 0.05, attack: 0.03, echo: 1 }));
    },
    // A new age: a low swell, then the new era's own chord opening out.
    era(era) {
      const note = key(era);
      hiss(180, { length: 1.4, gain: 0.16, q: 0.6, to: 2600, attack: 0.9, type: 'lowpass' });
      tone(note(0, 0), { length: 2.6, gain: 0.14, attack: 0.25, type: 'triangle', echo: 0.8 });
      [0, 2, 3, 5, 7, 10].forEach((degree, i) => tone(note(degree, 2), { at: 0.75 + i * 0.09, length: 2.2, gain: 0.035, attack: 0.02, type: 'triangle', echo: 1.2 }));
    },
    // A page of the story turns: the old motif, slowly, over an open chord.
    story() {
      [45, 52, 57, 64].forEach((midi, i) => tone(hz(midi), { at: i * 0.12, length: 4.5, gain: 0.035, attack: 1.1, type: 'triangle', echo: 0.8 }));
      MEMORY_MOTIF.forEach((step, i) => tone(hz(69 + step), { at: 0.9 + i * 0.55, length: 2.2, gain: 0.035, attack: 0.03, echo: 1.5 }));
    },
    // Everything falls back into the ground, and one ember is left.
    cycle() {
      const note = key(1);
      hiss(3800, { length: 2.6, gain: 0.16, q: 0.5, to: 90, attack: 0.5, type: 'lowpass' });
      [10, 9, 7, 5, 4, 2, 0].forEach((degree, i) => tone(note(degree, 2), { at: i * 0.17, length: 1.2, gain: 0.035, type: 'triangle', echo: 1 }));
      tone(55, { at: 1.1, length: 2.4, gain: 0.2, to: 32, attack: 0.03 });
      MEMORY_MOTIF.forEach((step, i) => tone(hz(69 + step), { at: 2.1 + i * 0.28, length: 1.6, gain: 0.03, attack: 0.02, echo: 1.4 }));
    },
  };
}
