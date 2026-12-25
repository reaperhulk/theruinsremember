// The thing being dug up: a relic in a crust of old stone at the heart of the
// scene. Every dig loosens the crust, pieces fall as it gives way, and the
// relic rises out of the last of it.
import { CHAPTERS } from '../game/lore.js';
import { RELIC_BY_ID, SEAM_SECONDS } from '../game/relics.js';
import { RELIC_ART } from './relicArt.js';
import { glow, seeded } from './scenes/kit.js';

const FREE_TIME = 1.3;
const FALL_TIME = 0.7;

const channels = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, t) => { const [x, y] = [channels(a), channels(b)]; return x.map((v, i) => Math.round(v + (y[i] - v) * t)); };
const rgb = (c, alpha = 1) => `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;

// Relics as images, colored for their era. The icon classes become fixed
// colors here because an image can't read the page's styles.
const images = new Map();
function relicImage(id) {
  if (images.has(id)) return images.get(id);
  const tone = CHAPTERS[RELIC_BY_ID[id].era].color;
  const [m, d, l, g, n] = [rgb(mix(tone, tone, 0)), rgb(mix(tone, '#14161f', 0.58)), rgb(mix(tone, '#fff7e6', 0.55)), '#ffe08a', '#10131f'];
  const line = 'fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.8;stroke:';
  const style = `.m{fill:${m}}.d{fill:${d}}.l{fill:${l}}.g{fill:${g}}.n{fill:${n}}.m2{fill:${m};fill-opacity:.55}.l2{fill:${l};fill-opacity:.55}`
    + `.ls{${line}${l}}.ls2{${line}${l};stroke-width:2.4}.ds{${line}${d}}.ds2{${line}${d};stroke-width:5}.ms{${line}${m}}.gs{${line}${g}}.s{${line}${m};stroke-opacity:.6}`;
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 32 32"><style>${style}</style>${RELIC_ART[id]}</svg>`)}`;
  images.set(id, image);
  return image;
}

// The one that stands by the ring, on a cut stone, where everyone can see it.
const SHOWN = { x: 227, y: 173 };
export const shownAt = () => ({ who: 'relic', x: SHOWN.x, y: SHOWN.y - 11, reach: 9 });
export function drawShown(ctx, t, id, calm) {
  const { x, y } = SHOWN, image = relicImage(id);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + 0.3, 8, 1.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6d6672'; ctx.fillRect(x - 5, y - 6.5, 10, 6.5);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 1.6, y - 6.5, 3.4, 6.5);
  ctx.fillStyle = '#8d8590'; ctx.fillRect(x - 6.2, y - 8, 12.4, 1.8);
  glow(ctx, x, y - 14, 14, CHAPTERS[RELIC_BY_ID[id].era].color, calm ? 0.3 : 0.28 + 0.08 * Math.sin(t * 1.3));
  if (image.complete && image.naturalWidth) ctx.drawImage(image, x - 6, y - 20, 12, 12);
}

// Crust pieces in unit space: an inner ring of wedges and an outer one, both
// roughened. Outer pieces give way first.
const crusts = new Map();
function crust(seed) {
  if (crusts.has(seed)) return crusts.get(seed);
  const rng = seeded(seed + 13);
  const ring = (count, radius, wobble) => Array.from({ length: count }, (_, i) => {
    const angle = (i + (rng() - 0.5) * 0.45) / count * Math.PI * 2;
    const r = radius + (rng() - 0.5) * wobble;
    return [Math.cos(angle) * r, Math.sin(angle) * r * 0.94];
  });
  const outer = ring(18, 1, 0.16);
  const middle = ring(9, 0.6, 0.12);
  const pieces = [];
  for (let i = 0; i < 9; i++) {
    const next = (i + 1) % 9;
    pieces.push({ points: [middle[i], outer[i * 2], outer[i * 2 + 1], outer[next * 2], middle[next]], depth: 0 });
  }
  for (let i = 0; i < 3; i++) pieces.push({ points: [[0, 0], middle[i * 3], middle[i * 3 + 1], middle[i * 3 + 2], middle[(i * 3 + 3) % 9]], depth: 1 });
  for (const piece of pieces) {
    piece.x = piece.points.reduce((s, p) => s + p[0], 0) / piece.points.length;
    piece.y = piece.points.reduce((s, p) => s + p[1], 0) / piece.points.length;
    piece.shade = 0.5 - (piece.x + piece.y * 1.3) * 0.32 + (rng() - 0.5) * 0.16;
    piece.speck = [piece.x + (rng() - 0.5) * 0.2, piece.y + (rng() - 0.5) * 0.2, 0.02 + rng() * 0.03];
    piece.order = piece.depth + rng() * 0.98;
  }
  pieces.sort((a, b) => a.order - b.order);
  if (crusts.size > 8) crusts.delete(crusts.keys().next().value);
  crusts.set(seed, pieces);
  return pieces;
}

function trace(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

// What the crust is made of in each era, drawn over the face of every piece.
const dot = (ctx, x, y, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
// The piece's own outline, drawn in toward its middle.
const inset = (piece, by) => piece.points.map(([x, y]) => [piece.x + (x - piece.x) * by, piece.y + (y - piece.y) * by]);
const stroke = (ctx, points, color, width) => {
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
};
const speck = (ctx, { speck: [x, y, r] }, tone) => dot(ctx, x, y, r, rgb(channels(tone.dark), 0.55));
const GRAIN = {
  // Packed earth, with something growing on it.
  1(ctx, piece, tone) {
    speck(ctx, piece, tone);
    const [x, y, r] = piece.speck;
    for (let i = 0; i < 4; i++) dot(ctx, piece.x + (piece.x - x) + (i - 1.5) * 0.05, piece.y + (piece.y - y) + i % 2 * 0.035, 0.025 + r * 0.6, 'rgba(116,146,78,0.75)');
  },
  // Iron plate, riveted at the corners.
  2(ctx, piece, tone) {
    for (const [x, y] of inset(piece, 0.72)) { dot(ctx, x, y + 0.008, 0.03, tone.dark); dot(ctx, x, y, 0.021, tone.light); }
  },
  // Circuitry, still carrying something.
  3(ctx, piece) {
    const [a, b] = inset(piece, 0.7);
    stroke(ctx, [a, [piece.x, a[1]], [piece.x, piece.y], [b[0], piece.y]], 'rgba(125,255,228,0.55)', 0.018);
    dot(ctx, a[0], a[1], 0.026, '#7dffe4'); dot(ctx, b[0], piece.y, 0.026, '#7dffe4');
  },
  // Moon rock, struck a few times.
  4(ctx, piece, tone) {
    const [x, y, r] = piece.speck;
    for (const [cx, cy, size] of [[x, y, r + 0.035], [piece.x * 2 - x, piece.y * 2 - y, r + 0.005]]) {
      dot(ctx, cx, cy, size, rgb(channels(tone.dark), 0.5));
      ctx.strokeStyle = rgb(channels(tone.light), 0.7); ctx.lineWidth = 0.013;
      ctx.beginPath(); ctx.arc(cx, cy, size, 0.2, Math.PI * 0.95); ctx.stroke();
    }
  },
  // Ice, with light held in it.
  5(ctx, piece) {
    trace(ctx, inset(piece, 0.66)); ctx.fillStyle = 'rgba(214,255,240,0.2)'; ctx.fill();
    const [a, b] = inset(piece, 0.5);
    stroke(ctx, [a, b], 'rgba(255,255,255,0.7)', 0.022);
  },
  // Crystal, cut to a point.
  6(ctx, piece) {
    const [x, y] = piece.speck;
    for (const [i, corner] of piece.points.entries()) {
      const next = piece.points[(i + 1) % piece.points.length];
      trace(ctx, [[x, y], corner, next]); ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.13)' : 'rgba(20,16,60,0.2)'; ctx.fill();
    }
    dot(ctx, x, y, 0.014, 'rgba(255,255,255,0.8)');
  },
  // Beaten gold, edged by hand.
  7(ctx, piece) {
    trace(ctx, inset(piece, 0.76)); ctx.strokeStyle = 'rgba(255,214,120,0.75)'; ctx.lineWidth = 0.02; ctx.stroke();
    trace(ctx, inset(piece, 0.3)); ctx.fillStyle = 'rgba(255,205,100,0.4)'; ctx.fill();
  },
  // Marble, veined.
  8(ctx, piece) {
    const [a, b, c] = inset(piece, 0.96), [x, y] = piece.speck;
    stroke(ctx, [a, [x, y], c], 'rgba(255,240,250,0.55)', 0.016); stroke(ctx, [[x, y], b], 'rgba(255,214,150,0.6)', 0.011);
  },
  // Dark matter: there are stars in it.
  9(ctx, piece) {
    trace(ctx, inset(piece, 0.9)); ctx.fillStyle = 'rgba(12,8,36,0.55)'; ctx.fill();
    inset(piece, 0.55).forEach(([x, y], i) => dot(ctx, x, y, 0.008 + i % 3 * 0.006, i % 2 ? '#d8d0ff' : '#fff6d8'));
  },
  // A geode, whichever era it is found in: amethyst, blue at one side and rose at the other.
  geode(ctx, piece) {
    const [x, y] = piece.speck, hue = 262 + (piece.x * 0.9 + piece.y * 0.6) * 50;
    for (const [i, corner] of piece.points.entries()) {
      const next = piece.points[(i + 1) % piece.points.length];
      trace(ctx, [[x, y], corner, next]); ctx.fillStyle = `hsla(${hue + (i % 3 - 1) * 14},62%,${[84, 60, 72, 50, 66][i % 5]}%,0.7)`; ctx.fill();
    }
    dot(ctx, x, y, 0.022, '#fff');
  },
  // A little of everything that came before.
  10(ctx, piece, tone) { GRAIN[1 + Math.floor(Math.abs(piece.speck[0] * 977 + piece.speck[1] * 613)) % 9](ctx, piece, tone); },
};

function drawPiece(ctx, piece, tone, alpha = 1) {
  const shade = Math.max(0, Math.min(1, piece.shade));
  ctx.globalAlpha = alpha;
  trace(ctx, piece.points);
  ctx.fillStyle = rgb(mix(tone.dark, tone.light, shade));
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 0.024;
  ctx.strokeStyle = tone.crack;
  ctx.stroke();
  (GRAIN[tone.era] ?? GRAIN[1])(ctx, piece, tone);
  ctx.globalAlpha = 1;
}

// The crust as it stands, painted once for every piece that goes.
const CRUST_REACH = 1.2;
function crustImage(site, pieces, gone, tone, radius) {
  const key = `${tone.era}:${site.finds}:${gone}:${Math.round(radius)}`;
  if (site.crustKey === key) return site.crust;
  const canvas = site.crust ??= document.createElement('canvas');
  canvas.width = canvas.height = Math.max(1, Math.ceil(radius * CRUST_REACH * 2));
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width / 2 / CRUST_REACH, canvas.width / 2 / CRUST_REACH); ctx.translate(CRUST_REACH, CRUST_REACH);
  for (let i = pieces.length - 1; i >= gone; i--) drawPiece(ctx, pieces[i], tone);
  site.crustKey = key;
  return canvas;
}

const hex = c => `#${c.map(v => v.toString(16).padStart(2, '0')).join('')}`;
const tones = new Map();
const GEODE = { era: 'geode', dark: '#5b4a92', light: '#e6dcff', crack: '#2c2350' };
function stoneTone(era, geode) {
  if (geode) return GEODE;
  if (!tones.has(era)) {
    const base = CHAPTERS[era].color;
    tones.set(era, { era, dark: hex(mix(base, '#1d1b20', 0.8)), light: hex(mix(base, '#b7ada0', 0.55)), crack: '#17141a' });
  }
  return tones.get(era);
}

export function createDigSite() {
  return { relic: null, geode: false, finds: 0, progress: 0, hitAt: -10, hitX: 0, bornAt: -10, freed: null, falling: [], seam: null, struck: [] };
}

// Tell the dig site what the game now says. Returns nothing; the drawing
// catches up over the next frames.
export function updateDigSite(site, { relic, geode = false, finds, progress, seam }, now) {
  if (site.relic !== null && finds !== site.finds) {
    site.freed = { id: site.relic, at: now };
    site.falling.push(...crust(site.finds + 1).slice(Math.floor(site.progress * PIECES)).map(piece => ({ piece, at: now, burst: true, geode: site.geode })));
    site.bornAt = now + 0.55;
  } else if (progress > site.progress) {
    const pieces = crust(finds + 1);
    for (let i = Math.floor(site.progress * PIECES); i < Math.floor(progress * PIECES); i++) if (pieces[i]) site.falling.push({ piece: pieces[i], at: now, geode });
  }
  // The game ages the seam in steps; the drawing keeps its own smoother clock.
  if (!seam) site.seam = null;
  else if (site.seam?.x !== seam.x || site.seam.y !== seam.y) site.seam = { x: seam.x, y: seam.y, at: now - seam.age };
  Object.assign(site, { relic, geode, finds, progress });
}
const PIECES = 12;

export function hitDigSite(site, now, direction) {
  site.hitAt = now;
  site.hitX = direction;
}

// Where the crust sits in a view of this size.
const shape = (w, h) => ({ x: w / 2, y: h * 0.635, radius: Math.min(h * 0.175, w * 0.155) });

// The open seam's place in the view, or null.
export function seamAt(site, w, h) {
  if (!site.seam) return null;
  const { x, y, radius } = shape(w, h);
  return { x: x + site.seam.x * radius, y: y + site.seam.y * radius };
}

// A seam gave way: light bursts from where it was.
export function strikeDigSite(site, now) {
  if (!site.seam) return;
  site.struck.push({ x: site.seam.x, y: site.seam.y, at: now });
  site.seam = null;
}

// A bright, branching crack with a ring that closes as its time runs out.
function drawSeam(ctx, seam, t, calm) {
  const age = t - seam.at;
  const left = Math.max(0, 1 - age / SEAM_SECONDS);
  const open = Math.min(1, age / 0.12);
  ctx.save();
  ctx.translate(seam.x, seam.y);
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.42);
  light.addColorStop(0, 'rgba(255,240,190,0.85)'); light.addColorStop(0.35, 'rgba(255,205,110,0.4)'); light.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = light;
  ctx.fillRect(-0.42, -0.42, 0.84, 0.84);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#fffbe8';
  for (let i = 0; i < 5; i++) {
    const angle = seam.x * 9 + i / 5 * Math.PI * 2;
    const reach = (0.16 + 0.07 * Math.sin(i * 2.4 + seam.y * 9)) * open;
    ctx.lineWidth = 0.035;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * reach * 0.55, Math.sin(angle) * reach * 0.55);
    ctx.lineTo(Math.cos(angle + 0.35) * reach, Math.sin(angle + 0.35) * reach);
    ctx.stroke();
  }
  ctx.strokeStyle = `rgba(255,232,160,${0.5 + left * 0.5})`;
  ctx.lineWidth = 0.03;
  ctx.beginPath(); ctx.arc(0, 0, calm ? 0.3 : 0.2 + left * 0.3, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2); ctx.stroke();
  ctx.restore();
}

// Points of light that come and go over a geode's corners.
function drawSparkle(ctx, pieces, gone, t, calm) {
  ctx.fillStyle = '#fff';
  for (let i = gone; i < pieces.length; i++) {
    const [x, y] = pieces[i].points[i % 4], size = 0.16 * (calm ? 0.5 : Math.max(0, Math.sin(t * 1.9 + i * 2.4)) ** 4);
    if (size < 0.01) continue;
    trace(ctx, [[x, y - size], [x + size * 0.14, y - size * 0.14], [x + size, y], [x + size * 0.14, y + size * 0.14], [x, y + size], [x - size * 0.14, y + size * 0.14], [x - size, y], [x - size * 0.14, y - size * 0.14]]);
    ctx.fill();
  }
}

export function drawDigSite(ctx, w, h, t, site, era, { calm = false } = {}) {
  if (!site.relic) return;
  const { x, y, radius } = shape(w, h);
  const chapter = CHAPTERS[era].color;
  const tone = stoneTone(era, site.geode);
  const hit = calm ? 0 : Math.max(0, 1 - (t - site.hitAt) / 0.16);
  const bob = calm ? 0 : Math.sin(t * 1.3) * radius * 0.03;

  // Resting shadow, and a glow that strengthens as the relic nears the surface.
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath(); ctx.ellipse(x, y + radius * 1.12, radius * 1.05, radius * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  const strength = 0.16 + site.progress * 0.5;
  const halo = ctx.createRadialGradient(x, y, radius * 0.3, x, y, radius * 2.1);
  halo.addColorStop(0, rgb(mix(chapter, '#fff0c0', 0.4), strength));
  halo.addColorStop(1, rgb(channels(chapter), 0));
  ctx.fillStyle = halo;
  ctx.fillRect(x - radius * 2.1, y - radius * 2.1, radius * 4.2, radius * 4.2);

  const born = Math.max(0, Math.min(1, (t - site.bornAt) / 0.35));
  if (born > 0) {
    const ease = 1 - (1 - born) ** 3;
    ctx.save();
    ctx.translate(x + site.hitX * hit * radius * 0.05, y + bob + (1 - ease) * radius * 0.6 + hit * radius * 0.03);
    ctx.scale(radius * ease * (1 + hit * 0.035), radius * ease * (1 - hit * 0.055));
    const image = relicImage(site.relic);
    if (image.complete && image.naturalWidth) ctx.drawImage(image, -0.66, -0.66, 1.32, 1.32);
    const pieces = crust(site.finds + 1);
    const glow = Math.max(0, site.progress - 0.25) / 0.75;
    const gone = Math.floor(site.progress * PIECES);
    ctx.drawImage(crustImage(site, pieces, gone, tone, radius), -CRUST_REACH, -CRUST_REACH, CRUST_REACH * 2, CRUST_REACH * 2);
    // The cracks light up as the relic nears the surface.
    if (glow > 0) {
      const heat = glow * (0.75 + 0.25 * Math.sin(t * 5));
      ctx.lineJoin = 'round'; ctx.lineWidth = 0.024; ctx.strokeStyle = rgb(mix(tone.crack, '#fff0c0', heat), 0.6 + heat * 0.4);
      for (let i = gone; i < pieces.length; i++) { trace(ctx, pieces[i].points); ctx.stroke(); }
    }
    if (site.geode) drawSparkle(ctx, pieces, gone, t, calm);
    if (site.seam) drawSeam(ctx, site.seam, t, calm);
    ctx.restore();
  }

  for (let i = site.struck.length - 1; i >= 0; i--) {
    const { x: sx, y: sy, at } = site.struck[i];
    const age = (t - at) / 0.45;
    if (age >= 1) { site.struck.splice(i, 1); continue; }
    ctx.save();
    ctx.translate(x + sx * radius, y + sy * radius);
    ctx.strokeStyle = `rgba(255,244,205,${1 - age})`;
    ctx.lineWidth = radius * 0.05 * (1 - age) + 1;
    ctx.beginPath(); ctx.arc(0, 0, radius * (0.2 + age * 0.75), 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 9; k++) {
      const angle = sx * 5 + k / 9 * Math.PI * 2;
      const near = radius * (0.25 + age * 0.7), far = near + radius * 0.35 * (1 - age);
      ctx.beginPath(); ctx.moveTo(Math.cos(angle) * near, Math.sin(angle) * near); ctx.lineTo(Math.cos(angle) * far, Math.sin(angle) * far); ctx.stroke();
    }
    ctx.restore();
  }

  // Pieces that have broken off.
  for (let i = site.falling.length - 1; i >= 0; i--) {
    const { piece, at, burst, geode } = site.falling[i];
    const age = (t - at) / FALL_TIME;
    if (age >= 1) { site.falling.splice(i, 1); continue; }
    if (age < 0) continue;
    const push = burst ? 1.5 : 0.7;
    ctx.save();
    ctx.translate(x + piece.x * radius * push * age, y + radius * ((burst ? piece.y * 1.1 - 0.5 : -0.3) * age + 2.4 * age * age));
    ctx.scale(radius, radius);
    ctx.translate(piece.x, piece.y); ctx.rotate(piece.x * age * 4); ctx.translate(-piece.x, -piece.y);
    drawPiece(ctx, piece, stoneTone(era, geode), 1 - age * age);
    ctx.restore();
  }

  // A freed relic turns in its own light and rises toward the counter.
  if (site.freed) {
    const age = (t - site.freed.at) / FREE_TIME;
    if (age >= 1) site.freed = null;
    else if (age >= 0) {
      const alpha = age < 0.7 ? 1 : 1 - (age - 0.7) / 0.3;
      const lift = Math.max(0, age - 0.35) ** 2 * radius * 7;
      const size = radius * (1 + Math.sin(Math.min(1, age * 2.2) * Math.PI / 2) * 0.35);
      ctx.save();
      ctx.translate(x, y - radius * 0.25 * Math.min(1, age * 3) - lift);
      ctx.globalAlpha = alpha * 0.55;
      const warm = mix(chapter, '#fff3c8', 0.6);
      const spin = calm ? 0 : t * 0.5;
      const reach = size * 2.6;
      const rays = ctx.createRadialGradient(0, 0, size * 0.2, 0, 0, reach);
      rays.addColorStop(0, rgb(warm, 0.85)); rays.addColorStop(1, rgb(warm, 0));
      ctx.fillStyle = rays;
      for (let i = 0; i < 10; i++) {
        const a = spin + i / 10 * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - 0.12) * reach, Math.sin(a - 0.12) * reach);
        ctx.lineTo(Math.cos(a + 0.12) * reach, Math.sin(a + 0.12) * reach);
        ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = alpha;
      const image = relicImage(site.freed.id);
      if (image.complete && image.naturalWidth) ctx.drawImage(image, -size * 0.75, -size * 0.75, size * 1.5, size * 1.5);
      ctx.restore();
    }
  }
}
