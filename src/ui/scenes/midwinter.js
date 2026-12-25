// The last days of the year: lamps strung between the old columns of every
// era, and snow where there is weather. Nothing but the look of it changes.
import { H, W, disc, glow, line, poly, rgba, seeded, wrap } from './kit.js';

export function isMidwinter(date = new Date()) {
  const month = date.getMonth(), day = date.getDate();
  return (month === 11 && day >= 18) || (month === 0 && day <= 3);
}

// The year this midwinter began in, or null at any other time.
export const midwinterOf = (date = new Date()) => (isMidwinter(date) ? date.getFullYear() - (date.getMonth() === 0 ? 1 : 0) : null);

// Two days of feasting, when everyone by the ring wears a paper crown.
export function isFeast(date = new Date()) {
  return date.getMonth() === 11 && (date.getDate() === 25 || date.getDate() === 26);
}

// The night the year turns, and the night after.
export function isNewYear(date = new Date()) {
  return (date.getMonth() === 11 && date.getDate() === 31) || (date.getMonth() === 0 && date.getDate() === 1);
}

const FIRE = ['#ffd27a', '#ff8f9e', '#8fe0ff', '#b8f0a0', '#d9b0ff'];
const ROCKET = 1.1, BURST = 2.2, BETWEEN = 1.2;

// Fireworks over the horizon. Each one climbs, opens, and falls away.
export function drawFireworks(ctx, t) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let n = Math.floor(t / BETWEEN) - 2; n <= t / BETWEEN; n++) {
    const rng = seeded(n * 7 + 3), age = t - n * BETWEEN;
    const x = 24 + rng() * (W - 48), y = 18 + rng() * 42, color = FIRE[Math.floor(rng() * FIRE.length)], sparks = 18 + Math.floor(rng() * 14), reach = 22 + rng() * 20;
    if (age < ROCKET) {
      const p = age / ROCKET, up = H * 0.62 + (y - H * 0.62) * (1 - (1 - p) ** 2);
      glow(ctx, x + (1 - p) * 4, up, 2.6, '#ffe9c0', 0.9);
      continue;
    }
    const p = (age - ROCKET) / BURST;
    if (p >= 1) continue;
    const open = 1 - (1 - p) ** 3, fade = 1 - p * p;
    glow(ctx, x, y, reach * 1.5, color, 0.5 * (1 - p) ** 3);
    for (let i = 0; i < sparks; i++) {
      const angle = i / sparks * Math.PI * 2, far = reach * (i % 2 ? 1 : 0.62) * open;
      const sx = x + Math.cos(angle) * far, sy = y + Math.sin(angle) * far + p * p * 13;
      line(ctx, [[x + (sx - x) * (0.55 + p * 0.4), y + (sy - y) * (0.55 + p * 0.4)], [sx, sy]], rgba(color, fade * 0.6), 0.5);
      glow(ctx, sx, sy, 2.7, i % 2 ? color : '#fff4d8', fade * (p > 0.6 ? 0.5 + 0.5 * Math.sin(t * 30 + i * 2) : 1));
    }
  }
  ctx.restore();
}

const LAMPS = ['#ffd27a', '#ff9a6a', '#fff0c8', '#9fd8c8'];
// Column tops, how far the string sags between them, and how many lamps it holds.
export const STRINGS = [[47, 92, 66, 111, 7, 3], [47, 90, 216, 96, 26, 13], [216, 97, 236, 125, 5, 3]];
const SNOWY = { 1: 70, 2: 50, 10: 60 };

// Something wrapped, left by the ring until somebody opens it.
const PARCEL = { x: 113, y: 174 };
export const parcelAt = () => ({ x: PARCEL.x, y: PARCEL.y - 4, reach: 8 });

// What is left of it once opened, in front of and behind whoever has moved in.
export const BOX = { x: PARCEL.x, y: PARCEL.y - 2.2 };
export function drawBox(ctx, front) {
  const { x, y } = PARCEL;
  if (!front) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x - 1, y + 0.3, 9, 1.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6e2a2a'; ctx.fillRect(x - 5.4, y - 5.6, 10.8, 5);
    // The lid, where it was dropped.
    ctx.save(); ctx.translate(x - 8.4, y - 0.6); ctx.rotate(-1.15); ctx.fillStyle = '#c4574a'; ctx.fillRect(-1, -1, 10.6, 1.9); ctx.fillStyle = '#f0d9a0'; ctx.fillRect(3.6, -1, 1.6, 1.9); ctx.restore();
    return;
  }
  ctx.fillStyle = '#a8433c'; ctx.fillRect(x - 5.4, y - 4.2, 10.8, 4.2);
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x + 1.8, y - 4.2, 3.6, 4.2);
  ctx.fillStyle = '#f0d9a0'; ctx.fillRect(x - 0.8, y - 4.2, 1.6, 4.2);
}

export function drawParcel(ctx, t, calm) {
  const { x, y } = PARCEL;
  const hop = calm ? 0 : Math.max(0, Math.sin(t * 1.4) - 0.93) * 14;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y + 0.3, 6.5, 1.3, 0, 0, Math.PI * 2); ctx.fill();
  glow(ctx, x, y - 4, 15, '#ffdf9a', calm ? 0.35 : 0.32 + 0.14 * Math.sin(t * 2));
  ctx.save(); ctx.translate(x, y - hop);
  ctx.fillStyle = '#a8433c'; ctx.fillRect(-4.6, -6.4, 9.2, 6.4);
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(1.4, -6.4, 3.2, 6.4);
  ctx.fillStyle = '#c4574a'; ctx.fillRect(-5.1, -7.8, 10.2, 1.9);
  ctx.fillStyle = '#f0d9a0'; ctx.fillRect(-0.8, -7.8, 1.6, 7.8);
  poly(ctx, [[0, -7.8], [-3.4, -10.8], [-3.7, -8.3]], '#f0d9a0'); poly(ctx, [[0, -7.8], [3.4, -10.8], [3.7, -8.3]], '#d9bd7c');
  ctx.restore();
}

// The place a fraction `u` of the way along a string.
export const onString = ([x1, y1, x2, y2, sag], u) => [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u + sag * 4 * u * (1 - u)];

export function drawMidwinter(ctx, t, era, calm) {
  let n = 0;
  for (const string of STRINGS) {
    const points = [];
    for (let i = 0; i <= 24; i++) points.push(onString(string, i / 24));
    line(ctx, points, 'rgba(14,12,20,0.8)', 0.45);
    for (let i = 1; i <= string[5]; i++, n++) {
      const [x, y] = onString(string, i / (string[5] + 1));
      const color = LAMPS[n % LAMPS.length];
      const lit = calm ? 0.85 : 0.72 + 0.28 * Math.sin(t * (0.7 + (n % 3) * 0.25) + n * 1.9);
      glow(ctx, x, y + 1.4, 7, color, 0.55 * lit);
      disc(ctx, x, y + 1.3, 1.05, color);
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
