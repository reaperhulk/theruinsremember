// Synthesized sound effects. Pitched sounds take their notes from the key of
// the music that is playing, so digging and buying sit inside the score.
import { MEMORY_MOTIF, SCORE } from './score.js';

const hz = midi => 440 * 2 ** ((midi - 69) / 12);
const MINOR = [0, 3, 5, 7, 10];
const MAJOR = [0, 2, 4, 7, 9];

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

export function createEffects(ctx, bus) {
  const { tone, hiss } = createVoices(ctx, bus);
  // Resolve an era to its key: a scale degree becomes a frequency.
  const key = era => {
    const score = SCORE[era] || SCORE[1];
    const scale = score.major ? MAJOR : MINOR;
    return (degree, octave = 0) => hz(score.root + 12 * (octave + Math.floor(degree / 5)) + scale[((degree % 5) + 5) % 5]);
  };

  return {
    // A pick on stone. The ring climbs as the relic comes loose.
    dig(era, progress) {
      const note = key(era);
      const loose = 0.92 + Math.random() * 0.16;
      hiss(2300 * loose, { length: 0.045, gain: 0.16, q: 0.9, echo: 0.15 });
      tone(150 * loose, { length: 0.07, gain: 0.13, to: 62, echo: 0.1 });
      tone(note(Math.floor(progress * 10), 3) * (0.998 + Math.random() * 0.004), { length: 0.16, gain: 0.018 + progress * 0.012, type: 'triangle', echo: 0.7 });
    },
    // A clean hit on a seam: steel ringing, a step higher for each in a row.
    strike(era, chain) {
      const root = key(era)(4 + Math.min(8, chain), 3);
      [[1, 0.05, 0.7], [2.01, 0.024, 0.45], [3.93, 0.012, 0.25]].forEach(([ratio, gain, length]) => tone(root * ratio, { length, gain, type: ratio === 1 ? 'triangle' : 'sine', echo: 1 }));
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
    // Something set down heavily, then a note that rises with how many you own.
    build(era, owned) {
      const note = key(era);
      tone(120, { length: 0.14, gain: 0.17, to: 48, echo: 0.2 });
      hiss(700, { length: 0.07, gain: 0.12, q: 0.7, echo: 0.2 });
      tone(note(owned % 5 + 5, 1), { at: 0.03, length: 0.35, gain: 0.04, type: 'triangle', echo: 0.6 });
    },
    improve(era) {
      const note = key(era);
      [0, 2, 4].forEach((degree, i) => tone(note(degree, 3), { at: i * 0.055, length: 0.45, gain: 0.04, type: 'triangle', echo: 0.7 }));
      hiss(5200, { at: 0.02, length: 0.22, gain: 0.02, q: 2, to: 8000 });
    },
    // A glimmer surfaces: quiet, high and a little unsettled.
    glimmer(era) {
      const note = key(era);
      [4, 7, 6, 9].forEach((degree, i) => tone(note(degree, 4), { at: i * 0.13, length: 0.9, gain: 0.022, attack: 0.03, echo: 1.4 }));
    },
    caught(era) {
      const note = key(era);
      [0, 2, 4, 5, 7, 9, 10].forEach((degree, i) => tone(note(degree, 4), { at: i * 0.04, length: 0.5, gain: 0.03, echo: 1.2 }));
      hiss(3000, { length: 0.4, gain: 0.035, q: 1.5, to: 9000, attack: 0.1 });
    },
    // Each light on a trail sounds a step above the last.
    trail(era, step) {
      const note = key(era);
      [0, 2].forEach((degree, i) => tone(note(step + degree, 4), { at: i * 0.06, length: 0.6, gain: 0.035, echo: 1.3 }));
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
