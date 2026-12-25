// What each relic sounds like in the hand, built from the two raw voices.
const many = (n, step, play) => { for (let i = 0; i < n; i++) play(i, i * step); };
// Struck metal or stone: a few partials over one pitch.
const struck = (v, pitch, length, gain, partials, at = 0) => partials.forEach((ratio, i) => v.tone(pitch * ratio, { at, length: length / (1 + i * 0.6), gain: gain / (1 + i), echo: 0.9 }));
const METAL = [1, 2.76, 5.4], BELL = [1, 2, 2.4, 3, 4.5], CLAY = [1, 1.6];
const tick = (v, at, pitch = 3200, gain = 0.09) => v.hiss(pitch, { at, length: 0.03, gain, q: 2.5 });

export const RELIC_SOUNDS = {
  compass: v => many(5, 0.11, (i, at) => tick(v, at + i * i * 0.016, 4200, 0.24 - i * 0.03)),
  tag: v => many(3, 0.07, (i, at) => struck(v, 2300 + i * 310, 0.35, 0.028, METAL, at)),
  mug: v => struck(v, 980, 0.3, 0.06, CLAY),
  gear: v => many(7, 0.075, (i, at) => { tick(v, at, 1700, 0.14); v.tone(150, { at, length: 0.04, gain: 0.07 }); }),
  wrench: v => { struck(v, 620, 0.7, 0.05, METAL); struck(v, 590, 0.4, 0.02, METAL, 0.16); },
  lamp: v => { tick(v, 0, 5000, 0.12); v.hiss(620, { at: 0.08, length: 1, gain: 0.13, q: 0.6, attack: 0.12 }); },
  reel: v => { v.tone(140, { length: 0.9, gain: 0.04, to: 620, type: 'triangle' }); v.hiss(2400, { length: 0.9, gain: 0.035, q: 3, to: 5200 }); },
  chip: v => [0, 7, 3, 12].forEach((step, i) => v.tone(880 * 2 ** (step / 12), { at: i * 0.075, length: 0.07, gain: 0.024, type: 'square' })),
  radio: v => { v.hiss(2100, { length: 1.2, gain: 0.09, q: 1.4, to: 1300, attack: 0.05 }); many(6, 0.13, (i, at) => v.hiss(420 + i * 173 % 500, { at: 0.2 + at, length: 0.1, gain: 0.3, q: 8, attack: 0.03 })); },
  visor: v => { v.hiss(900, { length: 0.8, gain: 0.1, q: 0.8, to: 1700, attack: 0.5 }); v.hiss(1300, { at: 0.95, length: 0.9, gain: 0.08, q: 0.8, to: 500, attack: 0.15 }); },
  patch: v => many(3, 0.16, (i, at) => v.hiss(1500 + i * 200, { at, length: 0.13, gain: 0.1, q: 0.7, attack: 0.05 })),
  key: v => { many(4, 0.06, (i, at) => struck(v, 1900 + i * 270 % 700, 0.2, 0.015, METAL, at)); v.tone(95, { at: 0.42, length: 0.2, gain: 0.14, to: 55 }); },
  seed: v => { v.tone(520, { length: 0.09, gain: 0.05, to: 900 }); v.tone(330, { at: 0.2, length: 1.4, gain: 0.03, to: 660, attack: 0.6, echo: 1.2 }); },
  core: v => [320, 540, 210].forEach((pitch, i) => struck(v, pitch, 0.22, 0.07, CLAY, i * 0.2)),
  rover: v => many(9, 0.06, (i, at) => struck(v, 1100 + i * 397 % 500, 0.06, 0.03, CLAY, at)),
  chart: v => many(3, 0.17, (i, at) => v.hiss(3400 - i * 500, { at, length: 0.15, gain: 0.08, q: 0.5, attack: 0.03, to: 5200 })),
  glass: v => v.hiss(2600, { length: 1.6, gain: 0.08, q: 1.6, to: 7600, attack: 0.3 }),
  beacon: v => [0, 0.55].forEach((at, i) => v.tone(1240, { at, length: 0.5, gain: 0.03 - i * 0.017, echo: 1.6 })),
  mirror: v => { v.tone(1760, { length: 0.7, gain: 0.02, attack: 0.65 }); v.tone(1760, { at: 0.72, length: 1, gain: 0.02, echo: 1.3 }); },
  diadem: v => [220, 277.2, 330, 440].forEach((pitch, i) => v.tone(pitch, { at: i * 0.05, length: 1.5, gain: 0.022, attack: 0.35, type: 'triangle' })),
  ember: v => many(9, 0.1, (i, at) => v.hiss(1400 + i * 811 % 2600, { at: at + i * 37 % 60 / 1000, length: 0.02, gain: 0.13 + i % 3 * 0.07, q: 0.9 })),
  gavel: v => [0, 0.24].forEach(at => { v.tone(210, { at, length: 0.12, gain: 0.16, to: 90 }); tick(v, at, 1100, 0.16); }),
  mask: v => many(6, 0.12, (i, at) => v.hiss(300 + i * 257 % 700, { at, length: 0.16, gain: 0.36, q: 8, attack: 0.05, pan: i % 2 ? 0.6 : -0.6, echo: 0.9 })),
  treaty: v => many(6, 0.09, (i, at) => v.hiss(4600 + i % 2 * 900, { at, length: 0.07, gain: 0.11, q: 1.8, attack: 0.02 })),
  lantern: v => { v.tone(98, { length: 1.6, gain: 0.07, attack: 1.4 }); v.tone(147, { at: 0.2, length: 1.4, gain: 0.04, attack: 1.1 }); },
  knot: v => { v.tone(300, { length: 0.8, gain: 0.05, to: 120, type: 'triangle' }); v.tone(120, { at: 0.8, length: 0.9, gain: 0.05, to: 300, type: 'triangle', pan: 0.7, echo: 1.4 }); },
  bell: v => struck(v, 330, 3, 0.05, BELL),
  prism: v => many(11, 0.05, (i, at) => v.tone(660 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5)), { at, length: 0.6, gain: 0.014, pan: i / 5 - 1, echo: 1.2 })),
  ledger: v => many(5, 0.12, (i, at) => v.hiss(2300 + i * 130, { at, length: 0.09, gain: 0.08, q: 0.6, attack: 0.03 })),
  carving: v => { v.tone(110, { length: 0.4, gain: 0.15, to: 60 }); v.hiss(700, { at: 0.03, length: 0.5, gain: 0.06, q: 0.7, to: 300 }); },
};
