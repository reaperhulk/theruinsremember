// The sound of each place, under the music: a steady bed of air and hum, and
// small sounds that come and go on their own time.
import { createVoices } from './effects.js';
import { isNewYear } from './scenes/midwinter.js';
import { W } from './scenes/kit.js';
import { sightAt } from './scenes/sights.js';
import { SCORE } from './score.js';
import { festivalOf } from './scenes/seasons.js';
import { weatherAt } from './scenes/weather.js';
import { SIGHT_SOUNDS } from './sightSounds.js';

const pick = list => list[Math.floor(Math.random() * list.length)];
const between = (a, b) => a + Math.random() * (b - a);
const side = () => between(-0.8, 0.8);

// air: filtered noise that swells slowly. hum: a tone, doubled a little sharp so it beats.
// weather: more air, heard only while the scene's weather lasts.
// sounds: how many seconds apart, and what is heard.
export const PLACES = {
  // Night wind over the wreck, a fire, crickets.
  1: {
    air: [{ frequency: 320, q: 0.5, gain: 0.16, sway: 0.6, rate: 0.07 }, { frequency: 900, q: 1.2, gain: 0.03, sway: 0.8, rate: 0.11 }],
    sounds: [
      [[1.6, 5], v => { const pan = side(), pitch = between(3900, 4500); for (let i = 0; i < 3; i++) v.tone(pitch, { at: i * 0.055, length: 0.045, gain: 0.006, pan, echo: 0.2 }); }],
      [[0.3, 1.6], v => v.hiss(between(1800, 4200), { length: 0.02, gain: between(0.01, 0.045), q: 0.8, pan: 0.3 })],
    ],
  },
  // A mill that never stops.
  2: {
    air: [{ frequency: 210, q: 0.8, gain: 0.2, sway: 0.25, rate: 0.4 }],
    hum: [{ frequency: 49, gain: 0.05, beat: 0.4 }, { frequency: 98, gain: 0.02, beat: 0.7 }],
    sounds: [
      [[2, 6], v => { const pan = side(); [1, 2.76, 5.4].forEach((ratio, i) => v.tone(between(300, 340) * ratio, { length: 0.5 / (i + 1), gain: 0.012 / (i + 1), pan, echo: 1.2 })); }],
      [[5, 13], v => v.hiss(2600, { length: 1.1, gain: 0.03, q: 0.6, to: 5200, attack: 0.08, pan: side() })],
    ],
  },
  // Cooling fans, relays, and something answering.
  3: {
    air: [{ frequency: 1300, q: 0.4, gain: 0.03, sway: 0.1, rate: 0.2 }, { frequency: 240, q: 1, gain: 0.1, sway: 0.15, rate: 0.13 }],
    hum: [{ frequency: 120, gain: 0.012, beat: 0.2 }],
    sounds: [
      [[1.5, 6], v => { const pan = side(), base = pick([1047, 1175, 1568]); for (let i = 0; i < 4; i++) if (Math.random() < 0.75) v.tone(base * pick([1, 1.25, 1.5]), { at: i * 0.09, length: 0.05, gain: 0.006, type: 'square', pan, echo: 0.5 }); }],
      [[0.8, 3], v => v.hiss(3400, { length: 0.012, gain: 0.03, q: 3, pan: side() })],
    ],
  },
  // Inside a hull: a low rumble, radio voices, a slow ping.
  4: {
    air: [{ frequency: 95, q: 0.7, gain: 0.42, sway: 0.3, rate: 0.05 }],
    hum: [{ frequency: 73.4, gain: 0.025, beat: 0.15 }],
    sounds: [
      [[7, 11], v => v.tone(1174.7, { length: 1.8, gain: 0.01, attack: 0.01, pan: -0.4, echo: 1.6 })],
      [[6, 15], v => { const pan = side(); for (let i = 0; i < 7; i++) v.hiss(between(900, 1900), { at: i * between(0.09, 0.13), length: 0.08, gain: between(0.008, 0.022), q: 5, pan }); }],
    ],
  },
  // Orbital gardens: warm air, birds that were born up here, water.
  5: {
    air: [{ frequency: 520, q: 0.4, gain: 0.07, sway: 0.4, rate: 0.09 }],
    hum: [{ frequency: 65.4, gain: 0.02, beat: 0.2 }],
    sounds: [
      [[1.8, 6], v => { const pan = side(), base = between(2100, 3000); const calls = pick([[1, 1.2, 1], [1.3, 1], [1, 1, 1, 1.4]]); calls.forEach((r, i) => v.tone(base * r, { at: i * 0.12, length: 0.09, gain: 0.009, to: base * r * between(1.05, 1.3), attack: 0.015, pan, echo: 0.9 })); }],
      [[0.7, 2.6], v => { const p = between(700, 1300); v.tone(p, { length: 0.09, gain: 0.01, to: p * 1.7, pan: -0.5, echo: 1 }); }],
    ],
  },
  // Between stars: almost nothing, passing slowly.
  6: {
    air: [{ frequency: 160, q: 1.4, gain: 0.22, sway: 0.75, rate: 0.045 }],
    hum: [{ frequency: 61.7, gain: 0.04, beat: 0.09 }, { frequency: 92.5, gain: 0.02, beat: 0.13 }],
    sounds: [
      [[8, 18], v => v.hiss(240, { length: 5, gain: 0.07, q: 1.5, to: 1500, attack: 2.4, pan: side() })],
      [[5, 12], v => v.tone(pick([740, 987.8, 1480]), { length: 3, gain: 0.006, attack: 0.8, pan: side(), echo: 1.8 })],
    ],
  },
  // A sun held in a cage.
  7: {
    air: [{ frequency: 70, q: 0.8, gain: 0.5, sway: 0.4, rate: 0.12 }, { frequency: 3200, q: 0.5, gain: 0.012, sway: 0.7, rate: 0.23 }],
    hum: [{ frequency: 49, gain: 0.045, beat: 0.5 }],
    sounds: [
      [[4, 10], v => v.hiss(500, { length: 2.4, gain: 0.08, q: 0.7, to: 90, attack: 0.5, pan: side() })],
      [[3, 8], v => { const pan = side(), f = pick([196, 233, 294]); v.tone(f, { length: 1.4, gain: 0.01, attack: 0.02, to: f * 0.97, type: 'triangle', pan, echo: 1.4 }); }],
    ],
  },
  // A thousand worlds talking in the next room.
  8: {
    air: [{ frequency: 380, q: 2.2, gain: 0.07, sway: 0.5, rate: 0.17 }],
    hum: [{ frequency: 55, gain: 0.025, beat: 0.2 }, { frequency: 82.4, gain: 0.014, beat: 0.3 }],
    sounds: [
      [[0.8, 3], v => { const pan = side(), pitch = between(120, 260); for (let i = 0; i < 4; i++) v.hiss(pitch * pick([2, 3, 4]), { at: i * between(0.12, 0.17), length: 0.14, gain: between(0.02, 0.05), q: 7, attack: 0.04, pan, echo: 0.8 }); }],
      [[6, 14], v => { const pan = side(); [440, 554.4, 659.3].forEach((f, i) => v.tone(f, { at: i * 0.16, length: 1.2, gain: 0.006, attack: 0.05, pan, echo: 1.4 })); }],
    ],
  },
  // Space folding: sounds that arrive before they start.
  9: {
    air: [{ frequency: 130, q: 1.8, gain: 0.24, sway: 0.8, rate: 0.06 }],
    hum: [{ frequency: 46.2, gain: 0.05, beat: 0.23 }, { frequency: 49, gain: 0.02, beat: 0.11 }],
    sounds: [
      [[4, 10], v => { const f = pick([493.9, 523.3, 740]), pan = side(); v.tone(f, { length: 2.6, gain: 0.012, attack: 2.4, to: f * 1.03, pan, echo: 0.6 }); }],
      [[6, 13], v => v.hiss(2400, { length: 2, gain: 0.03, q: 2, to: 160, attack: 1.7, pan: side() })],
    ],
  },
  // The first night again, with everything else faintly underneath.
  10: {
    air: [{ frequency: 320, q: 0.5, gain: 0.13, sway: 0.6, rate: 0.07 }],
    hum: [{ frequency: 55, gain: 0.03, beat: 0.12 }],
    sounds: [
      [[2, 7], v => v.tone(pick([880, 1046.5, 1318.5, 987.8]), { length: 2.4, gain: 0.008, attack: 0.006, pan: side(), echo: 1.8 })],
      [[0.4, 2], v => v.hiss(between(1800, 4200), { length: 0.02, gain: between(0.008, 0.03), q: 0.8, pan: 0.3 })],
      [[9, 20], v => PLACES[pick([1, 2, 3, 4, 5, 8])].sounds[0][1](v)],
    ],
  },
};

// A long way off, on the night the year turns: a thud, then the crackle.
const FIREWORKS = [[0.9, 2.6], v => {
  const pan = side();
  v.tone(between(80, 110), { length: 0.3, gain: 0.05, to: 42, pan, echo: 1.2 });
  for (let i = 0; i < 7; i++) v.hiss(between(2200, 4200), { at: 0.25 + i * between(0.05, 0.1), length: 0.03, gain: between(0.004, 0.012), q: 0.8, pan });
}];

// The other festivals, each from a little way off.
const FESTIVAL_SOUNDS = {
  // A bird that has decided it is spring, wherever this is.
  planting: [[4, 11], v => {
    const pan = side(), base = between(2300, 2900);
    pick([[1, 0.84, 0.84], [0.75, 1, 0.9, 1.12], [1, 1, 1.26]]).forEach((ratio, i) => v.tone(base * ratio, { at: i * 0.17, length: 0.14, gain: 0.008, attack: 0.02, to: base * ratio * 1.08, pan, echo: 1.2 }));
  }],
  // Somebody has brought a fiddle, knows four tunes, and keeps to the key of the music.
  midsummer: [[9, 21], (v, era) => {
    const pan = side(), { root, major } = SCORE[era], scale = major ? [0, 2, 4, 7, 9, 12] : [0, 3, 5, 7, 10, 12];
    const from = root + 12 * Math.ceil((66 - root) / 12);
    pick([[0, 2, 3, 4, 3], [3, 4, 3, 2, 1, 0], [0, 1, 2, 0, 3], [5, 4, 3, 2]]).forEach((degree, i) => {
      const f = 440 * 2 ** ((from + scale[degree] - 69) / 12);
      v.tone(f, { at: i * 0.24, length: 0.32, gain: 0.0065, attack: 0.05, type: 'triangle', pan, echo: 1.4 });
      v.tone(f * 2, { at: i * 0.24, length: 0.26, gain: 0.0022, attack: 0.06, pan, echo: 1.4 });
    });
  }],
  // An owl, two notes and a long one.
  lanterns: [[10, 24], v => {
    const pan = side();
    [[0, 0.16], [0.34, 0.14], [0.6, 0.75]].forEach(([at, length]) => v.tone(392, { at, length, gain: 0.013, attack: 0.05, to: 366, pan, echo: 1.8 }));
  }],
};

// What the weather of each place sounds like. On the Moon it makes no sound.
const WEATHER_AIR = {
  1: [{ frequency: 5200, q: 0.35, gain: 0.05, sway: 0.25, rate: 0.13 }, { frequency: 850, q: 0.5, gain: 0.07, sway: 0.3, rate: 0.21 }],
  2: [{ frequency: 460, q: 0.7, gain: 0.16, sway: 0.7, rate: 0.31 }],
  3: [{ frequency: 2900, q: 4, gain: 0.04, sway: 0.9, rate: 2.7 }],
  5: [{ frequency: 620, q: 1.6, gain: 0.2, sway: 0.8, rate: 0.19 }, { frequency: 3600, q: 0.6, gain: 0.025, sway: 0.6, rate: 0.37 }],
  6: [{ frequency: 740, q: 2.6, gain: 0.13, sway: 0.8, rate: 0.23 }],
  7: [{ frequency: 58, q: 1, gain: 0.6, sway: 0.6, rate: 0.3 }, { frequency: 1500, q: 0.8, gain: 0.03, sway: 0.9, rate: 0.6 }],
  // Applause, from a long way up.
  8: [{ frequency: 1700, q: 0.6, gain: 0.05, sway: 0.5, rate: 5.3 }, { frequency: 2600, q: 0.8, gain: 0.03, sway: 0.7, rate: 3.7 }],
  9: [{ frequency: 1976, q: 24, gain: 0.12, sway: 0.7, rate: 0.17 }, { frequency: 1480, q: 24, gain: 0.12, sway: 0.7, rate: 0.13 }],
  10: [{ frequency: 260, q: 0.6, gain: 0.16, sway: 0.5, rate: 0.9 }],
};

export function createAmbience(ctx, destination) {
  let place = null, era = 1, again = false, timer = null;

  function open(id) {
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, ctx.currentTime);
    out.gain.linearRampToValueAtTime(2.5, ctx.currentTime + 3);
    out.connect(destination);
    const voices = createVoices(ctx, out);
    const running = [];
    const drift = (param, depth, rate) => {
      const osc = ctx.createOscillator(), amount = ctx.createGain();
      osc.frequency.value = rate; amount.gain.value = depth;
      osc.connect(amount); amount.connect(param); osc.start();
      running.push(osc);
    };
    const { air = [], hum = [], sounds: usual = [] } = PLACES[id] || PLACES[1];
    const sounds = [...usual, isNewYear() ? FIREWORKS : FESTIVAL_SOUNDS[festivalOf()]].filter(Boolean);
    const weather = ctx.createGain();
    weather.gain.value = 0;
    weather.connect(out);
    for (const layer of [...air, ...(WEATHER_AIR[id] || [])]) {
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), level = ctx.createGain();
      source.buffer = voices.noise; source.loop = true;
      filter.type = 'bandpass'; filter.frequency.value = layer.frequency; filter.Q.value = layer.q;
      level.gain.value = layer.gain * (1 - layer.sway / 2);
      source.connect(filter); filter.connect(level); level.connect(air.includes(layer) ? out : weather);
      source.start(); running.push(source);
      drift(level.gain, layer.gain * layer.sway / 2, layer.rate);
      drift(filter.frequency, layer.frequency * 0.25 * layer.sway, layer.rate * 0.63);
    }
    for (const layer of hum) {
      for (const offset of [0, layer.beat]) {
        const osc = ctx.createOscillator(), level = ctx.createGain();
        osc.frequency.value = layer.frequency + offset; level.gain.value = layer.gain / 2;
        osc.connect(level); level.connect(out); osc.start(); running.push(osc);
      }
    }
    const next = sounds.map(([[a, b]]) => ctx.currentTime + between(a, b));
    let passing = null, call = 0;
    return {
      step() {
        const t = performance.now() / 1000;
        weather.gain.setTargetAtTime(weatherAt(t, id), ctx.currentTime, 0.4);
        const sight = sightAt(t, id, again), first = sight && sight.id !== passing;
        passing = sight?.id ?? null;
        if (first || (sight && ctx.currentTime >= call)) {
          const [[a, b], play] = SIGHT_SOUNDS[sight.id];
          call = ctx.currentTime + between(a, b);
          play(voices, (sight.x / W - 0.5) * 1.5, first);
        }
        sounds.forEach(([[a, b], play], i) => {
          if (ctx.currentTime < next[i]) return;
          next[i] = ctx.currentTime + between(a, b);
          play(voices, id);
        });
      },
      close(fade) {
        const now = ctx.currentTime;
        out.gain.cancelScheduledValues(now);
        out.gain.setTargetAtTime(0, now, fade / 4);
        for (const node of running) node.stop(now + fade);
        setTimeout(() => out.disconnect(), fade * 1000 + 200);
      },
    };
  }

  return {
    start() {
      if (timer !== null) return;
      place = open(era);
      timer = setInterval(() => place.step(), 200);
    },
    stop() {
      if (timer === null) return;
      clearInterval(timer); timer = null;
      place.close(0.3); place = null;
    },
    // `again` for those who have been here before, who see and hear more.
    setEra(next, before = false) {
      again = before;
      if (next === era) return;
      era = next;
      if (timer === null) return;
      place.close(3); place = open(era);
    },
    get playing() { return timer !== null; },
  };
}
