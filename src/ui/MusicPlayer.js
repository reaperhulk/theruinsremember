import { SCORE, scoreBar, withBells } from './score.js';
import { isMidwinter } from './scenes/midwinter.js';

const frequency = midi => 440 * 2 ** ((midi - 69) / 12);

// How far each of a pad's two voices is from true, in hundredths of a semitone.
const PAD_SPREAD = 5;

// A small synthesized ensemble: mellow keys, bowed pads, bass, and soft taps.
// The same renderer is used by the real-time player and offline audio checks.
export function createMusicInstrument(ctx, destination) {
  const mix = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 3400; filter.Q.value = 0.45;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -12; limiter.knee.value = 12; limiter.ratio.value = 4;
  limiter.attack.value = 0.008; limiter.release.value = 0.25;
  mix.connect(filter); filter.connect(limiter); limiter.connect(destination);
  const reverb = ctx.createConvolver(), wet = ctx.createGain();
  const impulse = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * 1.8), ctx.sampleRate);
  let seed = 419;
  for (let channel = 0; channel < 2; channel++) {
    const samples = impulse.getChannelData(channel);
    let previous = 0;
    for (let i = 0; i < samples.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      previous = previous * 0.65 + (seed / 4294967296 * 2 - 1) * 0.35;
      samples[i] = previous * (1 - i / samples.length) ** 3;
    }
  }
  reverb.buffer = impulse; wet.gain.value = 0.2;
  mix.connect(reverb); reverb.connect(wet); wet.connect(limiter);
  const waves = Object.fromEntries(Object.entries({ felt: [0, 1, 0.3, 0.08, 0.025], glass: [0, 1, 0.2, 0.06], reed: [0, 1, 0.04, 0.3, 0.03, 0.12], bell: [0, 1, 0, 0.12, 0.3, 0, 0.1] }).map(([name, values]) => [name, ctx.createPeriodicWave(new Float32Array(values), new Float32Array(values.length))]));
  const voices = new Set();
  // Every note of a piece passes through one gain, so the piece can fade as a
  // whole. Cancelling a note's own envelope would make it jump first.
  let piece = ctx.createGain();
  piece.connect(mix);
  function note(event, score, start, secondsPerBeat) {
    // Do not schedule whole phrases ahead: this cap covers active and queued voices.
    if ([...voices].filter(voice => voice.end > start).length >= 24) return;
    const osc = ctx.createOscillator(), envelope = ctx.createGain(), pan = ctx.createStereoPanner();
    const length = event.beats * secondsPerBeat;
    const pad = event.instrument === 'pad', bass = event.instrument === 'bass';
    const percussion = event.instrument === 'pulse' || event.instrument === 'tick';
    const { keys } = event;
    osc.type = pad ? score.pad : event.instrument === 'tick' || event.instrument === 'keys' && keys === 'wood' ? 'triangle' : 'sine';
    osc.frequency.value = frequency(event.note);
    if (event.instrument === 'keys' && waves[keys]) osc.setPeriodicWave(waves[keys]);
    if (event.instrument === 'pulse') {
      osc.frequency.setValueAtTime(95, start); osc.frequency.exponentialRampToValueAtTime(42, start + length);
    }
    if (event.instrument === 'tick') osc.frequency.value = 720;
    const attack = Math.min(length * 0.3, pad ? 0.9 : bass ? 0.08 : percussion ? 0.005 : 0.012);
    const level = pad ? event.gain * 0.7 : event.gain;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(level, start + attack);
    if (pad || bass) {
      envelope.gain.linearRampToValueAtTime(level * 0.7, start + length * 0.72);
      envelope.gain.linearRampToValueAtTime(0, start + length);
    } else envelope.gain.exponentialRampToValueAtTime(0.0001, start + length);
    pan.pan.value = event.pan;
    const sources = [osc];
    if (pad) {
      // Two players a hair apart, as no two are ever quite in tune.
      const second = ctx.createOscillator();
      second.type = osc.type; second.frequency.value = osc.frequency.value;
      osc.detune.value = -PAD_SPREAD; second.detune.value = PAD_SPREAD;
      sources.push(second);
    } else if (event.instrument === 'keys' && keys === 'reed' && length > 0.6) {
      // A held breath begins to waver.
      const waver = ctx.createOscillator(), depth = ctx.createGain();
      waver.frequency.value = 5.2;
      depth.gain.setValueAtTime(0, start + length * 0.3);
      depth.gain.linearRampToValueAtTime(11, start + length * 0.8);
      waver.connect(depth); depth.connect(osc.detune);
      waver.start(start); waver.stop(start + length + 0.02);
      waver.onended = () => { waver.disconnect(); depth.disconnect(); };
    }
    for (const source of sources) source.connect(envelope);
    envelope.connect(pan); pan.connect(piece);
    const voice = { sources, end: start + length };
    voices.add(voice);
    osc.onended = () => { for (const source of sources) source.disconnect(); envelope.disconnect(); pan.disconnect(); voices.delete(voice); };
    for (const source of sources) { source.start(start); source.stop(voice.end + 0.02); }
  }
  function silence(fade = 0.08) {
    const now = ctx.currentTime, leaving = piece;
    leaving.gain.setTargetAtTime(0, now, fade / 4);
    for (const voice of voices) for (const source of voice.sources) source.stop(now + fade);
    setTimeout(() => leaving.disconnect(), fade * 1000 + 200);
    piece = ctx.createGain();
    piece.connect(mix);
  }
  return { note, silence, get voices() { return voices.size; } };
}

export function createMusicPlayer(ctx, destination) {
  const instrument = createMusicInstrument(ctx, destination);
  let era = 1, cycle = 0, activity = 0, bar = 0, pending = [], nextBar = 0, timer = null;
  function schedule() {
    if (ctx.state !== 'running') return;
    // A background interruption drops missed beats instead of playing a backlog.
    if (nextBar < ctx.currentTime - 0.3) { nextBar = ctx.currentTime + 0.03; pending = []; }
    // A hidden page may only look at the clock once a second.
    const horizon = ctx.currentTime + (document.hidden ? 1.6 : 0.22);
    if (nextBar <= horizon) {
      const { score, notes } = scoreBar(era, bar++, cycle, activity);
      const beat = 60 / score.tempo;
      pending.push(...(isMidwinter() ? withBells(notes) : notes).map(event => ({ event, score, beat, time: nextBar + event.at * beat })));
      pending.sort((a, b) => a.time - b.time);
      nextBar += 4 * beat;
    }
    while (pending[0]?.time <= horizon) {
      const { event, score, beat, time } = pending.shift();
      if (time >= ctx.currentTime - 0.05) instrument.note(event, score, Math.max(time, ctx.currentTime), beat);
    }
  }
  const start = (after = 0.04) => {
    if (timer !== null) return;
    nextBar = ctx.currentTime + after; pending = [];
    schedule(); timer = setInterval(schedule, 100);
  };
  const stop = fade => { clearInterval(timer); timer = null; pending = []; instrument.silence(fade); };
  return {
    start: () => start(), stop: () => stop(),
    setScene(nextEra, nextCycle = 0, nextActivity = 0) {
      // The band picks up from the next bar; only a new place starts a new piece.
      activity = nextActivity;
      nextEra = SCORE[nextEra] ? nextEra : 1;
      if (nextEra === era && nextCycle === cycle) return;
      const playing = timer !== null;
      // The old piece rings out before the new one begins.
      stop(playing ? 1.8 : undefined); era = nextEra; cycle = nextCycle; bar = 0;
      if (playing) start(1.1);
    },
    get playing() { return timer !== null; },
    get voices() { return instrument.voices; },
  };
}
