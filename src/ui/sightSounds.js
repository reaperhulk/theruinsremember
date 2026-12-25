// What each passer-by sounds like from the ring, so that there is a reason to
// look up. Every `[from, to]` seconds while it passes, from wherever it is.
const between = (a, b) => a + Math.random() * (b - a);
const pick = list => list[Math.floor(Math.random() * list.length)];
const run = (count, play) => { for (let i = 0; i < count; i++) play(i); };

export const SIGHT_SOUNDS = {
  // Geese, more or less.
  1: [[1.1, 2.4], (v, pan) => run(pick([1, 2, 2]), i => v.tone(between(430, 520), { at: i * 0.19, length: 0.16, gain: 0.043, to: between(330, 390), type: 'triangle', attack: 0.02, pan, echo: 1.4 }))],
  // Engines, and the horn once in a while.
  2: [[4, 7], (v, pan) => { v.tone(87.3, { length: 2.6, gain: 0.019, attack: 0.3, type: 'triangle', pan, echo: 1.2 }); v.tone(130.8, { length: 2.6, gain: 0.012, attack: 0.3, type: 'triangle', pan, echo: 1.2 }); }],
  // It sings.
  3: [[3.5, 6], (v, pan) => { const f = pick([196, 220, 262]); v.tone(f, { length: 2.8, gain: 0.013, attack: 0.7, to: f * pick([1.5, 0.67, 1.33]), pan, echo: 1.8 }); }],
  4: [[1.4, 2.4], (v, pan) => v.hiss(5200, { length: 1.9, gain: 0.044, q: 0.7, to: 2100, attack: 0.5, pan, echo: 0.8 })],
  5: [[2.6, 3.6], (v, pan) => { v.tone(196, { length: 3.2, gain: 0.014, attack: 1.2, pan, echo: 1.5 }); v.tone(293.7, { length: 3.2, gain: 0.0096, attack: 1.4, pan, echo: 1.5 }); }],
  6: [[3, 4], (v, pan) => { v.hiss(180, { length: 2.6, gain: 0.065, q: 0.9, to: 2600, attack: 1.2, pan, echo: 1 }); v.tone(110, { length: 2.2, gain: 0.019, to: 330, attack: 0.9, pan, echo: 1 }); }],
  7: [[2.4, 4], (v, pan) => v.hiss(140, { length: 3, gain: 0.16, q: 0.8, to: 520, attack: 1.4, pan, echo: 0.7 })],
  // Bells, one for each light.
  8: [[0.9, 1.7], (v, pan) => { const f = pick([554.4, 659.3, 740, 880]); v.tone(f, { length: 1.8, gain: 0.02, pan, echo: 1.6 }); v.tone(f * 2.76, { length: 0.6, gain: 0.0051, pan, echo: 1.6 }); }],
  9: [[2.6, 4.4], (v, pan) => { const f = pick([246.9, 293.7, 370]); v.tone(f, { length: 2.4, gain: 0.014, attack: 0.9, to: f * 1.12, pan, echo: 1.8 }); v.tone(f * 1.5, { at: 0.3, length: 2, gain: 0.0064, attack: 0.9, to: f * 1.68, pan, echo: 1.8 }); }],
  10: [[2, 3], (v, pan) => { v.hiss(900, { length: 2.6, gain: 0.075, q: 0.8, to: 160, attack: 0.3, pan, echo: 1 }); v.tone(620, { length: 2.6, gain: 0.009, to: 180, attack: 0.3, pan, echo: 1.2 }); }],
  // Cloth, snapping in the wind.
  11: [[0.7, 2.2], (v, pan) => run(pick([2, 3, 4]), i => v.hiss(between(700, 1300), { at: i * between(0.05, 0.08), length: 0.06, gain: between(0.054, 0.14), q: 0.7, pan }))],
  // The whistle first, then the wheels.
  12: [[2.7, 2.7], (v, pan, first) => {
    if (first) for (const f of [311.1, 370, 466.2]) run(2, i => v.tone(f, { at: i * 0.55, length: i ? 1.7 : 0.4, gain: 0.017, attack: 0.05, to: f * (i ? 0.96 : 1), type: 'triangle', pan, echo: 1.8 }));
    run(12, i => v.hiss(i % 4 < 2 ? 420 : 620, { at: (Math.floor(i / 2) + (i % 2) * 0.28) * 0.45, length: 0.07, gain: 0.053, q: 1.4, pan, echo: 0.6 }));
  }],
  13: [[0.5, 1.3], (v, pan) => { const f = pick([784, 988, 1175, 1319]); run(3, i => v.tone(f * [1, 1.25, 1.5][i], { at: i * 0.06, length: 0.07, gain: 0.03, pan, echo: 1 })); }],
  // The same question.
  14: [[2.2, 2.2], (v, pan) => [0, 0.12, 0.24, 0.5].forEach((at, i) => v.tone(i < 3 ? 1318.5 : 1760, { at, length: i < 3 ? 0.07 : 0.22, gain: 0.028, attack: 0.005, pan, echo: 1.2 }))],
  // A burner, and part of a tune from the fair.
  15: [[2.6, 5], (v, pan) => (Math.random() < 0.5 ? v.hiss(520, { length: 1.3, gain: 0.12, q: 0.6, attack: 0.1, pan, echo: 0.5 })
    : pick([[523, 659, 784, 659], [784, 698, 659, 523], [523, 523, 784, 1047]]).forEach((f, i) => v.tone(f, { at: i * 0.21, length: 0.2, gain: 0.012, attack: 0.02, type: 'triangle', pan, echo: 1.3 })))],
  // Rigging.
  16: [[2.4, 4.4], (v, pan) => { const f = between(150, 210); v.tone(f, { length: 0.9, gain: 0.026, to: f * 1.22, attack: 0.25, type: 'triangle', pan, echo: 1.6 }); v.tone(pick([1174.7, 1568]), { at: 0.6, length: 2, gain: 0.0078, pan, echo: 1.8 }); }],
  // Forty mirrors, beating.
  17: [[1.5, 1.5], (v, pan) => { v.hiss(300, { length: 0.6, gain: 0.14, q: 0.8, to: 900, attack: 0.25, pan }); run(5, i => v.tone(between(1500, 3200), { at: 0.15 + i * 0.05, length: 0.3, gain: 0.006, pan, echo: 1.4 })); }],
  // Trams, and somebody practicing scales with the window open.
  18: [[2.2, 4], (v, pan) => (Math.random() < 0.35 ? run(2, i => v.tone(1108.7, { at: i * 0.2, length: 0.5, gain: 0.03, pan, echo: 1 }))
    : [440, 493.9, 554.4, 587.3, 659.3].forEach((f, i) => v.tone(f, { at: i * 0.17, length: 0.3, gain: 0.024, attack: 0.008, type: 'triangle', pan, echo: 1.5 })))],
  // The hinge, or a kettle in the kitchen.
  19: [[3, 5.5], (v, pan) => (Math.random() < 0.5 ? v.tone(between(270, 320), { length: 1.1, gain: 0.029, to: between(380, 460), attack: 0.35, type: 'sawtooth', pan, echo: 1.2 })
    : run(9, i => v.hiss(between(420, 760), { at: i * 0.07, length: 0.05, gain: 0.072, q: 5, pan, echo: 0.8 })))],
  // Digging, a little out of step with yours.
  20: [[1.55, 1.6], (v, pan) => { v.hiss(1900, { length: 0.07, gain: 0.09, q: 1.4, to: 900, pan, echo: 1.6 }); v.tone(150, { length: 0.16, gain: 0.06, to: 70, pan, echo: 1.6 }); }],
};
