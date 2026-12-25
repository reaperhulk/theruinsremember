import { describe, expect, it } from 'vitest';
import { createEffects } from '../../ui/effects.js';

// Enough of an audio context to hear which notes are asked for.
function listen() {
  const heard = [];
  const param = note => ({ value: 0, setValueAtTime: v => note?.(v), linearRampToValueAtTime() {}, exponentialRampToValueAtTime: v => note?.(v) });
  const node = extra => ({ connect() {}, disconnect() {}, start() {}, stop() {}, ...extra });
  const ctx = {
    sampleRate: 100, currentTime: 0, destination: {},
    createBuffer: () => ({ getChannelData: () => new Float32Array(200) }),
    createConvolver: () => node({}), createBufferSource: () => node({}),
    createGain: () => node({ gain: param() }), createStereoPanner: () => node({ pan: param() }),
    createBiquadFilter: () => node({ frequency: param(), Q: param() }),
    createOscillator: () => node({ frequency: param(v => heard.push(v)) }),
  };
  return { heard, effects: createEffects(ctx, {}) };
}

describe('the effects', () => {
  it('never pierce or climb out of hearing, however far a dig or a chain has come', () => {
    const { heard, effects } = listen();
    for (let era = 1; era <= 10; era++) {
      for (let progress = 0; progress <= 1; progress += 0.05) { effects.dig(era, progress, false); effects.dig(era, progress, true); }
      for (let chain = 0; chain < 30; chain++) effects.strike(era, chain);
      for (let step = 1; step <= 7; step++) effects.trail(era, step);
      for (let owned = 0; owned < 6; owned++) effects.build(era, owned);
      for (const gift of ['cache', 'remembrance', 'looseEarth', 'ancientHands', 'lastCrew']) effects.caught(era, gift);
      effects.glimmer(era, true); effects.relic(era, true); effects.improve(era); effects.tune(era); effects.howl(era); effects.era(era);
    }
    expect(heard.length).toBeGreaterThan(1000);
    expect(Math.max(...heard)).toBeLessThanOrEqual(8000);
    expect(Math.min(...heard)).toBeGreaterThan(20);
  });

  it('ring higher as a geode comes loose', () => {
    const { heard, effects } = listen();
    const highest = progress => { heard.length = 0; for (let i = 0; i < 20; i++) effects.dig(6, progress, true); return Math.max(...heard); };
    expect(highest(0.95)).toBeGreaterThan(highest(0));
  });
});
