// The last days of the year: lamps strung between the old columns of every
// era, and snow where there is weather. Nothing but the look of it changes.
import { H, W, disc, glow, line, seeded, wrap } from './kit.js';

export function isMidwinter(date = new Date()) {
  const month = date.getMonth(), day = date.getDate();
  return (month === 11 && day >= 18) || (month === 0 && day <= 3);
}

const LAMPS = ['#ffd27a', '#ff9a6a', '#fff0c8', '#9fd8c8'];
// Column tops, how far the string sags between them, and how many lamps it holds.
const STRINGS = [[47, 92, 66, 111, 7, 3], [47, 90, 216, 96, 26, 13], [216, 97, 236, 125, 5, 3]];
const SNOWY = { 1: 70, 2: 50, 10: 60 };
// The bridge between galaxies has no columns to hang anything on.
const BARE = 9;

const at = ([x1, y1, x2, y2, sag], u) => [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u + sag * 4 * u * (1 - u)];

export function drawMidwinter(ctx, t, era, calm) {
  if (era !== BARE) {
    let n = 0;
    for (const string of STRINGS) {
      const points = [];
      for (let i = 0; i <= 24; i++) points.push(at(string, i / 24));
      line(ctx, points, 'rgba(14,12,20,0.8)', 0.45);
      for (let i = 1; i <= string[5]; i++, n++) {
        const [x, y] = at(string, i / (string[5] + 1));
        const color = LAMPS[n % LAMPS.length];
        const lit = calm ? 0.85 : 0.72 + 0.28 * Math.sin(t * (0.7 + (n % 3) * 0.25) + n * 1.9);
        glow(ctx, x, y + 1.4, 7, color, 0.55 * lit);
        disc(ctx, x, y + 1.3, 1.05, color);
      }
    }
  }
  const flakes = SNOWY[era];
  if (!flakes) return;
  const rng = seeded(97), clock = calm ? 40 : t;
  ctx.fillStyle = '#f4f6ff';
  for (let i = 0; i < flakes; i++) {
    const size = 0.35 + rng() * 0.6, speed = 4 + size * 9, phase = rng() * 6.3;
    const x = wrap(rng() * W + clock * 1.6 + Math.sin(clock * 0.6 + phase) * 5, W + 8) - 4;
    const y = wrap(rng() * H + clock * speed, H + 6) - 3;
    ctx.globalAlpha = 0.35 + size * 0.5;
    ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
