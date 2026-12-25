// Every place has its weather: a shower over the crash site, a dust storm on
// red ground, a flare from the caged sun. It comes for a minute and passes.
// The sound of each place listens to the same clock.
import { isMidwinter } from './midwinter.js';
import { DAIS, H, W, glow, line, rgba, seeded, wrap } from './kit.js';

const TAU = Math.PI * 2;
const EVERY = 290;
const LASTS = 65;
const FADE = 9;
// It snows on the crash site at midwinter, so it doesn't rain.
const DRY = isMidwinter() ? 1 : null;

// How strong the weather is, from 0 to 1. `t` is in seconds of page time.
export function weatherAt(t, era) {
  const into = wrap(t - 60 - (era * 47) % 160, EVERY);
  if (into > LASTS || era === DRY) return 0;
  const level = Math.max(0, Math.min(1, into / FADE, (LASTS - into) / FADE));
  return level * level * (3 - 2 * level);
}

// Slanted streaks falling across the whole view, in one stroke.
function streaks(ctx, t, { count, color, alpha, speed, slant, length, width, seed }) {
  const rng = seeded(seed);
  ctx.strokeStyle = rgba(color, alpha); ctx.lineWidth = width;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const quick = 0.75 + rng() * 0.5, y = wrap(rng() * H + t * speed * quick, H + 20) - 10;
    const x = wrap(rng() * (W + 60) + y * slant, W + 60) - 30, l = length * quick;
    ctx.moveTo(x, y); ctx.lineTo(x + slant * l, y + l);
  }
  ctx.stroke();
}

// Specks drifting on their own time. `drift` gives the pull on each axis.
function specks(ctx, t, { count, colors, level, drift: [dx, dy], size, seed, sway = 5, light = false }) {
  const rng = seeded(seed);
  for (let i = 0; i < count; i++) {
    const quick = 0.6 + rng() * 0.8, s = size * (0.5 + rng());
    const x = wrap(rng() * W + t * dx * quick + Math.sin(t * 0.7 + i) * sway, W + 10) - 5;
    const y = wrap(rng() * H + t * dy * quick, H + 10) - 5;
    const color = colors[i % colors.length];
    if (light) glow(ctx, x, y, s * 3, color, level * (0.5 + 0.5 * Math.sin(t * 3 + i * 2)));
    else { ctx.fillStyle = rgba(color, level * 0.8); ctx.beginPath(); ctx.ellipse(x, y, s, s * (0.35 + 0.65 * Math.abs(Math.sin(t * 2 + i))), i, 0, TAU); ctx.fill(); }
  }
}

function shade(ctx, color, alpha) {
  ctx.fillStyle = rgba(color, alpha);
  ctx.fillRect(-10, -10, W + 20, H + 20);
}

const WEATHER = {
  // Rain, and rings where it lands on the old stone.
  1(ctx, t, level) {
    shade(ctx, '#141a30', 0.3 * level);
    streaks(ctx, t, { count: 90, color: '#c4d4f2', alpha: 0.42 * level, speed: 210, slant: -0.16, length: 11, width: 0.45, seed: 3 });
    const rng = seeded(8);
    ctx.lineWidth = 0.4;
    for (let i = 0; i < 22; i++) {
      const life = wrap(t * (1.1 + rng() * 0.6) + rng(), 1), a = rng() * TAU, r = Math.sqrt(rng());
      ctx.strokeStyle = rgba('#d6e4ff', level * 0.6 * (1 - life));
      ctx.beginPath(); ctx.ellipse(DAIS.x + Math.cos(a) * r * 100, DAIS.y + 5 + Math.sin(a) * r * 19, 0.6 + life * 4, 0.2 + life * 1.1, 0, 0, TAU); ctx.stroke();
    }
  },
  // The furnaces are tapped, and the wind brings the sparks over.
  2(ctx, t, level) {
    glow(ctx, W + 10, 120, 150, '#ff7a30', level * (0.3 + 0.06 * Math.sin(t * 6)), 0.7);
    specks(ctx, t, { count: 55, colors: ['#ffb25a', '#ff7a3a', '#ffe0a0'], level, drift: [-34, -11], size: 0.9, seed: 12, light: true });
  },
  // Lightning inside the network, with no thunder.
  3(ctx, t, level) {
    shade(ctx, '#02141a', 0.25 * level);
    const beat = Math.floor(t / 1.7), rng = seeded(beat + 40), age = (t / 1.7 - beat) * 1.7;
    if (age < 0.35 && rng() < 0.8) {
      const light = level * (1 - age / 0.35);
      let x = 20 + rng() * 240, y = -4;
      const bolt = [[x, y]];
      while (y < 118) { if (rng() < 0.5) x += (rng() < 0.5 ? -1 : 1) * (6 + rng() * 14); else y += 8 + rng() * 14; bolt.push([x, y]); }
      ctx.globalCompositeOperation = 'lighter';
      line(ctx, bolt, rgba('#37e0c0', light * 0.45), 3); line(ctx, bolt, rgba('#e4fffa', light), 0.8);
      glow(ctx, x, 120, 70, '#37e0c0', light * 0.7, 0.4);
    }
  },
  // The Earth crosses an old trail, and it burns.
  4(ctx, t, level) {
    const rng = seeded(61);
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const life = wrap(t * (0.22 + rng() * 0.2) + rng(), 1) * 3.2, x = rng() * (W + 60), y = rng() * 55 - 8, reach = 34 + rng() * 46;
      if (life > 1) continue;
      const head = [x - life * reach, y + life * reach * 0.45], tail = [head[0] + 15 * (1 - life * 0.5), head[1] - 6.8 * (1 - life * 0.5)];
      const g = ctx.createLinearGradient(...head, ...tail), a = level * Math.sin(life * Math.PI);
      g.addColorStop(0, rgba('#ffffff', a)); g.addColorStop(1, rgba('#8ec4ff', 0));
      line(ctx, [head, tail], g, 1.3); glow(ctx, ...head, 7, '#cfe6ff', a);
    }
  },
  // A wall of red dust, and the sun gone small behind it.
  5(ctx, t, level) {
    shade(ctx, '#a4532e', 0.2 * level);
    const rng = seeded(23);
    for (let i = 0; i < 12; i++) glow(ctx, wrap(rng() * 400 - t * (24 + rng() * 26), 400) - 60, 70 + rng() * 95, 45 + rng() * 45, i % 3 ? '#c4693c' : '#e2a070', 0.32 * level, 0.42);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(Math.PI / 2); ctx.translate(-W / 2, -H / 2 - 40); ctx.scale(1, 1.6);
    streaks(ctx, t, { count: 60, color: '#ffd0a4', alpha: 0.28 * level, speed: 130, slant: 0.06, length: 9, width: 0.5, seed: 6 });
    ctx.restore();
  },
  // Wind from the far side of the gate.
  6(ctx, t, level) {
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, W / 2, 75, 120, '#8f7bff', level * (0.32 + 0.08 * Math.sin(t * 1.3)));
    const rng = seeded(17);
    ctx.lineCap = 'round';
    for (let i = 0; i < 44; i++) {
      const a = rng() * TAU, life = wrap(t * (0.35 + rng() * 0.3) + rng(), 1) ** 1.7, r = 26 + life * 170, l = 3 + life * 16;
      line(ctx, [[W / 2 + Math.cos(a) * r, 75 + Math.sin(a) * r * 0.8], [W / 2 + Math.cos(a) * (r + l), 75 + Math.sin(a) * (r + l) * 0.8]], rgba(i % 3 ? '#b9adff' : '#8fe0ff', level * Math.sin(life * Math.PI) * 0.75), 0.4 + life * 0.5);
    }
  },
  // The star strains at its cage.
  7(ctx, t, level) {
    ctx.globalCompositeOperation = 'lighter';
    const beat = 0.5 + 0.5 * Math.sin(t * 1.9) * Math.sin(t * 0.7);
    glow(ctx, W / 2, 57, 170, '#ffc24a', level * (0.25 + 0.3 * beat));
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU + t * 0.06, r = 62 + 26 * Math.sin(t * 1.1 + i * 2.1) ** 2;
      ctx.strokeStyle = rgba('#ff9a3a', level * 0.55); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * 44, 57 + Math.sin(a) * 44);
      ctx.quadraticCurveTo(W / 2 + Math.cos(a + 0.2) * r * 1.25, 57 + Math.sin(a + 0.2) * r * 1.25, W / 2 + Math.cos(a + 0.42) * 44, 57 + Math.sin(a + 0.42) * 44); ctx.stroke();
    }
    specks(ctx, t, { count: 24, colors: ['#ffe09a', '#ffb45a'], level, drift: [4, 17], size: 0.55, seed: 44, light: true });
  },
  // Somewhere in the galleries a vote has passed.
  8(ctx, t, level) {
    specks(ctx, t, { count: 75, colors: ['#ff9ec8', '#8fc4ff', '#ffe08a', '#9fe8c0', '#d8b4ff'], level, drift: [3, 17], size: 1.15, seed: 71, sway: 9 });
  },
  // The dark between galaxies shows its colors.
  9(ctx, t, level) {
    ctx.globalCompositeOperation = 'lighter';
    for (let band = 0; band < 3; band++) {
      const color = ['#5affc4', '#8a7bff', '#ff8ad8'][band];
      for (let i = 0; i < 20; i++) {
        const u = i / 19, x = u * (W + 20) - 10;
        const y = 34 + band * 15 + Math.sin(u * 5 + t * 0.25 + band * 2) * 13 + Math.sin(u * 13 - t * 0.4) * 4;
        const a = level * 0.42 * (0.55 + 0.45 * Math.sin(u * 9 + t * 0.8 + band));
        glow(ctx, x, y, 17, color, a, 1.9);
      }
    }
  },
  // Embers, going up. Everything here was a fire once.
  10(ctx, t, level) {
    glow(ctx, W / 2, H + 20, 190, '#ff9a5a', 0.45 * level, 0.5);
    specks(ctx, t, { count: 60, colors: ['#ffc27a', '#ff8f5a', '#fff0c8'], level, drift: [3, -20], size: 0.95, seed: 90, light: true });
  },
};

export function drawWeather(ctx, t, era) {
  const level = weatherAt(t, era);
  if (!level) return;
  ctx.save();
  WEATHER[era](ctx, t, level);
  ctx.restore();
}
