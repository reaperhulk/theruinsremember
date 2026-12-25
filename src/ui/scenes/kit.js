// Shared brushes for the era scenes. Everything works in the logical 280×180
// space: static parts are painted once into layers, moving parts every frame.
export const W = 280;
export const H = 180;
// In a view wider than the scene, most of what is cut is sky: people stand on the ground.
export const SKY_CUT = 0.92;
// Where the relic rests. Every era keeps the same carved ring around it.
export const DAIS = { x: 140, y: 150 };
export const TAU = Math.PI * 2;

export function seeded(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sky(ctx, stops, bottom = H) {
  const g = ctx.createLinearGradient(0, 0, 0, bottom);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  ctx.fillStyle = g;
  ctx.fillRect(-10, -10, W + 20, H + 20);
}

// Soft light is drawn from a small painted sprite per color: scaling one is far
// cheaper than building a gradient for every glow of every frame.
const sprites = new Map();
export const forgetGlows = () => sprites.clear();
function glowSprite(color) {
  let sprite = sprites.get(color);
  if (!sprite) {
    sprite = document.createElement('canvas');
    sprite.width = sprite.height = 96;
    const ctx = sprite.getContext('2d');
    const g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, rgba(color, 1)); g.addColorStop(0.35, rgba(color, 0.45)); g.addColorStop(0.7, rgba(color, 0.11)); g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, 96, 96);
    sprites.set(color, sprite);
  }
  return sprite;
}

export function glow(ctx, x, y, r, color, alpha = 1, squash = 1) {
  if (alpha <= 0.004) return;
  const before = ctx.globalAlpha;
  ctx.globalAlpha = before * Math.min(1, alpha);
  ctx.drawImage(glowSprite(color), x - r, y - r * squash, r * 2, r * 2 * squash);
  ctx.globalAlpha = before;
}

export function rgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${alpha})`;
}

export function mix(a, b, t) {
  const [x, y] = [a, b].map(c => parseInt(c.slice(1), 16));
  const ch = shift => Math.round(((x >> shift) & 255) * (1 - t) + ((y >> shift) & 255) * t);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`;
}

export function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.fill();
}

export function line(ctx, points, color, width = 1) {
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

// Fine, colored stars with a few bright ones, and none of them big.
export function stars(ctx, rng, count, { top = 0, bottom = H, tint = '#ffffff' } = {}) {
  for (let i = 0; i < count; i++) {
    const x = rng() * (W + 10) - 5, y = top + rng() * (bottom - top);
    const bright = rng() ** 5;
    const color = rng() < 0.25 ? '#ffd9b0' : rng() < 0.35 ? '#b8d4ff' : tint;
    disc(ctx, x, y, 0.16 + bright * 0.5, rgba(color, 0.3 + rng() * 0.6));
    if (bright > 0.75) glow(ctx, x, y, 1.2 + bright * 1.8, color, 0.5);
  }
}

// A handful of stars that twinkle, drawn live over the painted ones.
export function twinkle(ctx, t, seed, count, { bottom = H, color = '#ffffff' } = {}) {
  const rng = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rng() * W, y = rng() * bottom, phase = rng() * TAU, speed = 0.6 + rng() * 1.8;
    const a = Math.max(0, Math.sin(t * speed + phase)) ** 3;
    if (a < 0.05) continue;
    ctx.fillStyle = rgba(color, a * 0.9);
    ctx.fillRect(x - 0.2, y - 0.9 * a, 0.4, 1.8 * a);
    ctx.fillRect(x - 0.9 * a, y - 0.2, 1.8 * a, 0.4);
  }
}

// Soft clouds of light built from many faint blobs along a wandering path.
export function nebula(ctx, rng, x, y, spread, colors, count = 46, alpha = 0.075, squash = 0.7) {
  let px = x, py = y;
  for (let i = 0; i < count; i++) {
    px += (rng() - 0.5) * spread * 0.5; py += (rng() - 0.5) * spread * 0.32;
    if (Math.hypot(px - x, py - y) > spread) { px = x; py = y; }
    glow(ctx, px, py, spread * (0.16 + rng() * 0.42), colors[Math.floor(rng() * colors.length)], alpha * (0.5 + rng()), squash);
  }
}

// One-dimensional layered noise, for ridges and shorelines.
export function noise1(seed) {
  const rng = seeded(seed);
  const values = Array.from({ length: 256 }, () => rng());
  const smooth = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return values[i & 255] * (1 - u) + values[(i + 1) & 255] * u; };
  return x => smooth(x) * 0.55 + smooth(x * 2.1 + 31) * 0.27 + smooth(x * 4.7 + 77) * 0.13 + smooth(x * 9.3 + 11) * 0.05;
}

// A range of hills or crags from edge to edge. `sharp` folds the noise into peaks.
export function ridge(ctx, { seed, base, height, scale = 0.03, color, shade, sharp = false, lit }) {
  const noise = noise1(seed);
  const top = x => { const n = noise(x * scale + 20); return base - height * (sharp ? 1 - Math.abs(n * 2 - 1) * 1.6 : n); };
  const g = ctx.createLinearGradient(0, base - height, 0, base + 40);
  g.addColorStop(0, color); g.addColorStop(1, shade || color);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-10, H + 10);
  for (let x = -10; x <= W + 10; x += 1.5) ctx.lineTo(x, top(x));
  ctx.lineTo(W + 10, H + 10); ctx.closePath(); ctx.fill();
  if (lit) {
    ctx.strokeStyle = lit; ctx.lineWidth = 0.5;
    ctx.beginPath();
    for (let x = -10; x <= W + 10; x += 1.5) (x === -10 ? ctx.moveTo(x, top(x)) : ctx.lineTo(x, top(x)));
    ctx.stroke();
  }
  return top;
}

export function haze(ctx, y, height, color, alpha) {
  const g = ctx.createLinearGradient(0, y - height, 0, y + height);
  g.addColorStop(0, rgba(color, 0)); g.addColorStop(0.5, rgba(color, alpha)); g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(-10, y - height, W + 20, height * 2);
}

// Flat ground from `y` down, speckled, with a lit front edge along the horizon.
export function ground(ctx, rng, y, near, far, { speck = 180, edge } = {}) {
  const g = ctx.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, far); g.addColorStop(1, near);
  ctx.fillStyle = g;
  ctx.fillRect(-10, y, W + 20, H - y + 10);
  if (edge) { ctx.fillStyle = edge; ctx.fillRect(-10, y, W + 20, 0.5); }
  for (let i = 0; i < speck; i++) {
    const d = rng() ** 0.7, py = y + 1 + d * (H - y), size = 0.3 + d * 1.6 * rng();
    ctx.fillStyle = rng() < 0.5 ? `rgba(0,0,0,${0.1 + rng() * 0.16})` : `rgba(255,240,215,${0.03 + rng() * 0.07})`;
    ctx.beginPath(); ctx.ellipse(rng() * W, py, size * 1.8, size * 0.55, 0, 0, TAU); ctx.fill();
  }
}

// The carved ring the relic rests in: the one structure every era digs up.
export function dais(ctx, { stone, dark, light, rune, wear = 1, seed = 5 }) {
  const { x, y } = DAIS;
  const rng = seeded(seed);
  const ellipse = (rx, ry, dy, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y + dy, rx, ry, 0, 0, TAU); ctx.fill(); };
  ellipse(76, 15.5, 5, 'rgba(0,0,0,0.3)');
  ellipse(71, 14, 3.4, dark); ellipse(71, 14, 0.6, stone);
  ellipse(62, 11.8, -0.6, dark); ellipse(62, 11.8, -2, mix(stone, light, 0.35));
  ctx.strokeStyle = rgba(dark, 0.8); ctx.lineWidth = 0.5;
  for (const [rx, ry] of [[54, 10], [38, 7]]) { ctx.beginPath(); ctx.ellipse(x, y - 2, rx, ry, 0, 0, TAU); ctx.stroke(); }
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * TAU;
    line(ctx, [[x + Math.cos(a) * 63, y - 1.4 + Math.sin(a) * 12], [x + Math.cos(a) * 70, y + 0.8 + Math.sin(a) * 13.8]], rgba(dark, 0.55), 0.5);
  }
  // Runes between the inner rings.
  ctx.strokeStyle = rune; ctx.lineWidth = 0.7; ctx.lineCap = 'round';
  for (let i = 0; i < 20; i++) {
    const a = (i + 0.5) / 20 * TAU;
    const px = x + Math.cos(a) * 46, py = y - 2 + Math.sin(a) * 8.5;
    const s = 1.7;
    ctx.beginPath();
    for (let j = 0; j < 3; j++) { ctx.moveTo(px + (rng() - 0.5) * s * 2.4, py + (rng() - 0.5) * s); ctx.lineTo(px + (rng() - 0.5) * s * 2.4, py + (rng() - 0.5) * s); }
    ctx.stroke();
  }
  // Chips and moss along the rim.
  for (let i = 0; i < 9 * wear; i++) {
    const a = rng() * Math.PI, r = 66 + rng() * 8;
    ctx.fillStyle = rgba(dark, 0.7);
    ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r, y + 2 + Math.sin(a) * 14.5, 1 + rng() * 2.4, 0.6 + rng() * 0.8, 0, 0, TAU); ctx.fill();
  }
}

// Broken columns, always in the same places around the ring: where each one
// stands, how tall it is, and how far it leans.
export const COLUMNS = [[47, 141, 52, 0], [66, 133, 25, 0], [216, 133, 40, 0], [236, 141, 18, 0.05]];
export function columns(ctx, { stone, dark, light, cap = true, scale = 1 }) {
  for (const [x, base, height, lean] of COLUMNS) {
    ctx.save();
    ctx.translate(x, base); ctx.rotate(lean); ctx.scale(scale, scale);
    const w = 6;
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(1, 1.6, w * 1.7, 2.4, 0, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(-w, 0, w, 0);
    g.addColorStop(0, light); g.addColorStop(0.35, stone); g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(-w * 0.92, -height + 3); ctx.lineTo(-w * 0.4, -height); ctx.lineTo(w * 0.1, -height + 4.5); ctx.lineTo(w * 0.92, -height + 1.5); ctx.lineTo(w, 0); ctx.closePath(); ctx.fill();
    ctx.fillRect(-w * 1.4, -3, w * 2.8, 3.6);
    for (let i = -1; i <= 1; i++) line(ctx, [[i * 3, -4], [i * 2.8, -height + 6]], rgba(dark, 0.45), 0.5);
    for (let yy = -14; yy > -height + 5; yy -= 12) line(ctx, [[-w * 0.95, yy], [w * 0.95, yy + 0.6]], rgba(dark, 0.4), 0.4);
    if (cap && height > 45) { ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w * 1.5, -height - 3); ctx.lineTo(w * 1.3, -height - 5); ctx.lineTo(w * 1.1, -height + 1); ctx.lineTo(-w * 1.2, -height + 1.5); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
}

// A soft puff used by every smoke, steam and exhaust plume.
export function puff(ctx, x, y, r, color, alpha) {
  glow(ctx, x, y, r, color, alpha);
}

export const wrap = (value, span) => ((value % span) + span) % span;
