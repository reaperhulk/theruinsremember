// Eras 1–3: on the ground, where the ruins were found.
import { H, W, columns, dais, disc, glow, ground, haze, line, mix, nebula, poly, puff, rgba, ridge, seeded, sky, stars, twinkle, wrap } from './kit.js';

// --- Era 1: Planetfall. Dusk over the crash site. ---------------------------

const TENTS = [[30, 134], [92, 126], [196, 126], [254, 135], [74, 123], [176, 122], [12, 126], [268, 126], [112, 121], [158, 120]];

function hull(ctx) {
  // The ship, nose down in the hillside, still smoking.
  ctx.save();
  ctx.translate(212, 112); ctx.rotate(-0.24);
  glow(ctx, 4, 6, 44, '#ff8a3c', 0.32, 0.5);
  const g = ctx.createLinearGradient(0, -14, 0, 12);
  g.addColorStop(0, '#c9c3bd'); g.addColorStop(0.45, '#7e7a80'); g.addColorStop(1, '#37333d');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-38, 10); ctx.quadraticCurveTo(-34, -12, 2, -14); ctx.lineTo(30, -12); ctx.lineTo(38, -4); ctx.lineTo(33, 1); ctx.lineTo(39, 10); ctx.closePath(); ctx.fill();
  poly(ctx, [[10, -13], [26, -32], [33, -32], [29, -12]], '#5d5963');
  poly(ctx, [[10, -13], [26, -32], [28, -32], [16, -13]], '#a59f9d');
  for (let i = 0; i < 5; i++) { disc(ctx, -20 + i * 8, -5, 1.7, '#26222b'); disc(ctx, -20.4 + i * 8, -5.3, 1.1, i === 2 ? '#ffcf7a' : '#4c4650'); }
  for (const x of [-10, 6, 20]) line(ctx, [[x, -13], [x + 2, 8]], 'rgba(30,26,34,0.45)', 0.5);
  poly(ctx, [[14, 0], [24, -4], [30, 3], [22, 9], [15, 7]], '#1c181f');
  line(ctx, [[15, 2], [22, 5], [28, 2]], '#ff9a4a', 0.5);
  ctx.restore();
}

function tent(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(1, 0.5, 12, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  poly(ctx, [[-10, 0], [-1, -12], [4, 0]], '#c98f56');
  poly(ctx, [[-1, -12], [4, 0], [11, -1.5]], '#7d5433');
  poly(ctx, [[-4.5, 0], [-1, -8], [1, 0]], '#ffdf9a');
  line(ctx, [[-1, -12], [-1.6, -14.5]], '#4b3423', 0.7);
  ctx.restore();
}

export const planetfall = {
  cap: [10, 10],
  back(ctx) {
    const rng = seeded(11);
    sky(ctx, [[0, '#141a3a'], [0.28, '#2f3563'], [0.5, '#7a4f73'], [0.64, '#d97a5a'], [0.74, '#f7b26b'], [1, '#f7b26b']]);
    stars(ctx, rng, 90, { bottom: 60 });
    glow(ctx, 96, 108, 95, '#ffd28a', 0.75);
    disc(ctx, 96, 106, 13, '#fff1c9');
    // A second, unfamiliar moon.
    disc(ctx, 226, 30, 9, '#d8cfe0'); disc(ctx, 223, 28, 8.6, '#453f68');
    for (let i = 0; i < 7; i++) haze(ctx, 58 + i * 7, 2 + rng() * 2.5, i % 2 ? '#ffb98a' : '#c9789a', 0.16);
    ridge(ctx, { seed: 4, base: 118, height: 52, scale: 0.021, color: '#7d5a7c', shade: '#c47a68', sharp: true });
    haze(ctx, 112, 16, '#ffb77c', 0.4);
    ridge(ctx, { seed: 9, base: 124, height: 34, scale: 0.03, color: '#4d4263', shade: '#7a5561', sharp: true });
    haze(ctx, 120, 10, '#ff9f70', 0.28);
  },
  front(ctx, { b }) {
    const rng = seeded(21);
    ridge(ctx, { seed: 15, base: 125, height: 15, scale: 0.024, color: '#32403f', shade: '#26332e' });
    hull(ctx);
    ground(ctx, rng, 124, '#1e2a22', '#3d4b36', { speck: 260 });
    // The furrow it cut on the way in, and old paving showing through.
    for (let i = 0; i < 26; i++) { const x = 60 + rng() * 170, y = 128 + rng() * 44; poly(ctx, [[x, y], [x + 7 + rng() * 6, y - 0.6], [x + 9 + rng() * 6, y + 2.4], [x + 1.5, y + 3]], `rgba(176,160,132,${0.08 + rng() * 0.12})`); }
    columns(ctx, { stone: '#8d7d6b', dark: '#4a4048', light: '#e3b98c' });
    dais(ctx, { stone: '#85765f', dark: '#3c3430', light: '#d2a878', rune: 'rgba(255,214,140,0.55)' });
    for (let i = 0; i < b; i++) tent(ctx, TENTS[i][0], TENTS[i][1], 0.55 + (TENTS[i][1] - 118) * 0.024);
    // Grass along the front edge.
    for (let i = 0; i < 260; i++) { const x = rng() * W, y = 158 + rng() * 26, h = 3 + rng() * 6; line(ctx, [[x, y], [x + (rng() - 0.5) * 3, y - h]], rgba(rng() < 0.4 ? '#6d7f4a' : '#2f4029', 0.75), 0.5); }
  },
  live(ctx, t, { a, b }) {
    // Smoke from the wreck.
    for (let i = 0; i < 9; i++) { const age = wrap(t * 0.09 + i / 9, 1); puff(ctx, 226 + age * 26 + Math.sin(t * 0.4 + i) * 3, 98 - age * 78, 5 + age * 17, '#3a3040', 0.34 * (1 - age)); }
    // Fires beside the tents.
    for (let i = 0; i < b; i++) {
      const [x, y] = TENTS[i], f = 0.75 + 0.25 * Math.sin(t * 9 + i * 2.1) * Math.sin(t * 5.3 + i);
      glow(ctx, x + 12, y, 13 * f, '#ff9d45', 0.5); poly(ctx, [[x + 10.8, y + 0.5], [x + 12, y - 4 * f], [x + 13.2, y + 0.5]], '#ffdf8a');
    }
    // Scavengers, working back and forth.
    for (let i = 0; i < a; i++) {
      const lane = 130 + (i * 7) % 26, path = t * (2.2 + (i % 4) * 0.5) + i * 47, span = 90 + (i % 3) * 40;
      const swing = wrap(path, span * 2), right = swing < span, x = 24 + (i * 61) % 150 + (right ? swing : span * 2 - swing) * 0.6;
      const s = 0.55 + (lane - 124) * 0.02, step = Math.sin(t * 6 + i);
      ctx.save(); ctx.translate(x, lane); ctx.scale(right ? s : -s, s);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 0.3, 3.4, 0.9, 0, 0, Math.PI * 2); ctx.fill();
      line(ctx, [[-step * 1.8, 0], [0, -4.5], [step * 1.8, 0]], '#2b2430', 1.3);
      line(ctx, [[0, -4], [0.4, -9.5]], ['#b5673f', '#8d7a56', '#5f7a86', '#9a5563'][i % 4], 3);
      disc(ctx, 0.7, -12, 1.9, '#e2b28a'); line(ctx, [[0.6, -8.5], [4, -7 + step * 0.6]], '#2b2430', 1);
      if (i % 2) { disc(ctx, -2.4, -8.6, 2.3, '#6e5a42'); } else { line(ctx, [[3.6, -5], [5.4, -13]], '#6e5a42', 0.8); line(ctx, [[3.6, -13.6], [7, -12.2]], '#cfc8c0', 1); }
      ctx.restore();
    }
    const rng = seeded(31);
    for (let i = 0; i < 16; i++) {
      const x = rng() * W + Math.sin(t * 0.5 + i) * 7, y = 118 + rng() * 52 + Math.cos(t * 0.6 + i * 2) * 4, on = Math.max(0, Math.sin(t * (0.8 + rng()) + i * 1.7));
      if (on > 0.2) glow(ctx, x, y, 3, '#ffe98a', on * 0.8);
    }
  },
};

// --- Era 2: Industrialization. The same valley, under smoke. ----------------

const STACKS = [[22, 88], [44, 74], [70, 92], [202, 82], [228, 70], [254, 90], [96, 98], [180, 97], [10, 98], [268, 96]];

export const industry = {
  cap: [10, 8],
  back(ctx) {
    const rng = seeded(41);
    sky(ctx, [[0, '#2a2029'], [0.3, '#5a3a38'], [0.55, '#a85f43'], [0.72, '#e39a5c'], [1, '#e39a5c']]);
    glow(ctx, 178, 92, 80, '#ffcf8a', 0.55); disc(ctx, 178, 92, 11, '#ffe6b8');
    nebula(ctx, rng, 80, 28, 90, ['#2b2027', '#4a2f33', '#6b4338'], 60, 0.16, 0.4);
    nebula(ctx, rng, 220, 36, 80, ['#2b2027', '#5a3a38'], 50, 0.16, 0.4);
    // Far skyline.
    for (let i = 0; i < 46; i++) { const x = i * 6.4 - 6, h = 12 + rng() * 26; ctx.fillStyle = '#8a5548'; ctx.fillRect(x, 122 - h, 5 + rng() * 5, h); if (rng() < 0.35) ctx.fillRect(x + 1, 122 - h - 14 * rng(), 1.6, 16); }
    haze(ctx, 112, 22, '#eda468', 0.5);
  },
  front(ctx, { a, b }) {
    const rng = seeded(42);
    for (let i = 0; i < a; i++) {
      const [x, top] = STACKS[i], w = 26, y = 128;
      const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      g.addColorStop(0, '#6e4743'); g.addColorStop(1, '#2f2229');
      ctx.fillStyle = g;
      ctx.fillRect(x - w / 2, top + 14, w, y - top - 14);
      for (let s = 0; s < 3; s++) poly(ctx, [[x - w / 2 + s * w / 3, top + 14], [x - w / 2 + s * w / 3, top + 7], [x - w / 2 + (s + 1) * w / 3, top + 14]], s % 2 ? '#4a3135' : '#7d514a');
      ctx.fillStyle = '#4a3135'; ctx.fillRect(x + 3, top - 14, 5.5, 30); ctx.fillStyle = '#8d5c50'; ctx.fillRect(x + 3, top - 14, 1.6, 30); ctx.fillStyle = '#2b1f25'; ctx.fillRect(x + 2.2, top - 15, 7, 2.2);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if (rng() < 0.75) { ctx.fillStyle = rng() < 0.75 ? '#ffc56b' : '#5a3d3b'; ctx.fillRect(x - w / 2 + 3 + c * 5.6, top + 19 + r * 7, 3, 3.6); }
    }
    ground(ctx, rng, 127, '#241d22', '#5b4038', { speck: 260, edge: 'rgba(255,196,130,0.4)' });
    if (b > 0) {
      // Tracks laid along the old ones.
      for (let x = -8; x < W + 8; x += 5) { ctx.fillStyle = '#33262a'; ctx.fillRect(x, 131.2, 3, 2.4); }
      line(ctx, [[-10, 131.4], [W + 10, 131.4]], '#b98a70', 0.7); line(ctx, [[-10, 133], [W + 10, 133]], '#d8a684', 0.8);
    }
    columns(ctx, { stone: '#7a5f56', dark: '#33262c', light: '#d99a72' });
    dais(ctx, { stone: '#6f564e', dark: '#2a2024', light: '#cf946c', rune: 'rgba(255,170,90,0.75)' });
    for (let i = 0; i < 24; i++) { const x = rng() * W, y = 160 + rng() * 18; poly(ctx, [[x, y], [x + 4, y - 3 * rng() - 1], [x + 9, y + 1]], rng() < 0.5 ? '#1c161b' : '#45322f'); }
  },
  live(ctx, t, { a, b }) {
    for (let i = 0; i < a; i++) {
      const [x, top] = STACKS[i];
      for (let p = 0; p < 6; p++) { const age = wrap(t * 0.11 + p / 6 + i * 0.37, 1); puff(ctx, x + 5.8 + age * 24 + Math.sin(t * 0.5 + p + i) * 2, top - 16 - age * 46, 3 + age * 14, i % 3 ? '#3a2c33' : '#9a7a6c', 0.42 * (1 - age)); }
      const pulse = 0.5 + 0.5 * Math.sin(t * 1.7 + i * 2);
      glow(ctx, x, 124, 18, '#ff7a2c', 0.2 + 0.2 * pulse, 0.6);
    }
    if (b > 0) {
      const cars = 1 + b, length = cars * 15, x = wrap(t * 15, W + length + 60) - length - 10;
      for (let i = 0; i < cars; i++) {
        const cx = x + i * 15, engine = i === cars - 1;
        ctx.fillStyle = engine ? '#3a2a30' : ['#7a4a3f', '#5d4a4a', '#83603f'][i % 3];
        ctx.fillRect(cx, engine ? 120.5 : 123.5, 13.4, engine ? 9.5 : 6.5);
        if (engine) { ctx.fillRect(cx + 9, 117, 2.4, 4); ctx.fillStyle = '#ffd98a'; ctx.fillRect(cx + 2, 122.5, 3, 3); glow(ctx, cx + 14, 127, 16, '#ffe2a0', 0.5); } else poly(ctx, [[cx + 1, 123.5], [cx + 4, 121], [cx + 9, 121.6], [cx + 12, 123.5]], '#c08a52');
        disc(ctx, cx + 3, 130.6, 1.6, '#1d161b'); disc(ctx, cx + 10.4, 130.6, 1.6, '#1d161b');
      }
      const hx = x + length - 5;
      for (let p = 0; p < 7; p++) { const age = wrap(t * 0.5 + p / 7, 1); puff(ctx, hx - age * 34, 115 - age * 15, 2 + age * 8, '#e7cdbb', 0.45 * (1 - age)); }
    }
    const rng = seeded(43);
    for (let i = 0; i < 22; i++) { const s = rng(), x = rng() * W, y = 170 - wrap(t * (6 + s * 10) + rng() * 120, 120); glow(ctx, x + Math.sin(t + i) * 5, y, 1.4, '#ffae5a', 0.8 * Math.max(0, Math.sin(t * 2 + i))); }
  },
};

// --- Era 3: Digital Age. Night, and the buried network waking up. -----------

const RACKS = [[34, 34], [62, 24], [208, 28], [236, 40], [18, 24], [258, 26], [84, 17], [188, 18], [48, 46], [222, 50], [6, 38], [270, 40]];

export const digital = {
  cap: [12, 8],
  back(ctx) {
    const rng = seeded(61);
    sky(ctx, [[0, '#04070f'], [0.45, '#0a1c2a'], [0.7, '#12414a'], [1, '#1c6a66']]);
    stars(ctx, rng, 160, { bottom: 100, tint: '#c8fff4' });
    nebula(ctx, rng, 150, 60, 110, ['#0f4a52', '#155a66', '#0c3340'], 50, 0.14, 0.5);
    for (let i = 0; i < 60; i++) {
      const x = i * 5 - 8, h = 8 + rng() ** 2 * 46;
      ctx.fillStyle = mix('#0a2229', '#123b43', rng()); ctx.fillRect(x, 124 - h, 4.6, h);
      for (let y = 126 - h; y < 121; y += 2.6) if (rng() < 0.35) { ctx.fillStyle = rgba(rng() < 0.8 ? '#6fe3cf' : '#ffd98a', 0.45); ctx.fillRect(x + 0.8 + (rng() < 0.5 ? 1.8 : 0), y, 0.9, 0.9); }
    }
    haze(ctx, 120, 20, '#2fa79a', 0.35);
  },
  front(ctx, { a, b }) {
    const rng = seeded(62);
    ground(ctx, rng, 124, '#050d13', '#0d2b30', { speck: 60, edge: 'rgba(122,240,220,0.7)' });
    // A circuit floor running to the horizon.
    ctx.save();
    ctx.beginPath(); ctx.rect(-10, 124, W + 20, 70); ctx.clip();
    for (let i = -16; i <= 16; i++) line(ctx, [[140 + i * 7, 124], [140 + i * 46, H + 6]], 'rgba(80,220,196,0.2)', 0.4);
    for (let i = 0; i < 9; i++) { const y = 124 + 58 * (i / 9) ** 2; line(ctx, [[-10, y], [W + 10, y]], `rgba(80,220,196,${0.1 + i * 0.022})`, 0.4); }
    ctx.restore();
    // Server monoliths.
    for (let i = 0; i < a; i++) {
      const [x, h] = RACKS[i], y = 124 + (i % 4) * 3.5, s = 0.8 + (i % 4) * 0.1, w = 14 * s;
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x - w / 2 - 1, y - 0.6, w + 8, 1.8);
      const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#1d4b50'); g.addColorStop(1, '#0b2329');
      ctx.fillStyle = g; ctx.fillRect(x - w / 2, y - h, w, h);
      poly(ctx, [[x + w / 2, y - h], [x + w / 2 + 4, y - h - 2.4], [x + w / 2 + 4, y - 2], [x + w / 2, y]], '#071a1f'); poly(ctx, [[x - w / 2, y - h], [x - w / 2 + 4, y - h - 2.4], [x + w / 2 + 4, y - h - 2.4], [x + w / 2, y - h]], '#3a8580');
      for (let r = y - h + 3; r < y - 3; r += 4) { ctx.fillStyle = '#0a2026'; ctx.fillRect(x - w / 2 + 1.5, r, w - 3, 2.6); }
    }
    // The listening dish.
    if (b > 0) {
      const n = Math.min(3, Math.ceil(b / 3));
      for (let i = 0; i < n; i++) {
        const [x, y, s] = [[104, 124, 1], [172, 123, 0.8], [124, 122, 0.55]][i];
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
        poly(ctx, [[-3, 0], [0, -15], [3, 0]], '#1f5257'); ctx.rotate(-0.5); ctx.fillStyle = '#2f7d7b'; ctx.beginPath(); ctx.ellipse(0, -19, 13, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#0d3036'; ctx.beginPath(); ctx.ellipse(0, -20.5, 11.5, 4.4, 0, 0, Math.PI * 2); ctx.fill(); line(ctx, [[0, -20], [0, -31]], '#8fe9da', 0.7); disc(ctx, 0, -31, 1.2, '#fff3c0');
        ctx.restore();
      }
    }
    columns(ctx, { stone: '#1c4a50', dark: '#08191f', light: '#5cc4b6' });
    dais(ctx, { stone: '#17424a', dark: '#07181d', light: '#4fb5a8', rune: 'rgba(130,255,230,0.95)' });
  },
  live(ctx, t, { a, b }) {
    twinkle(ctx, t, 63, 22, { bottom: 80, color: '#c8fff4' });
    // Blinking racks.
    for (let i = 0; i < a; i++) {
      const [x, h] = RACKS[i], y = 124 + (i % 4) * 3.5, s = 0.8 + (i % 4) * 0.1, w = 14 * s;
      let n = 0;
      for (let r = y - h + 3.7; r < y - 3; r += 4, n++) for (let c = 0; c < 4; c++) if (Math.sin(t * (2 + ((i * 7 + n * 3 + c) % 5)) + i * 3.1 + n * 1.7 + c * 2.3) > 0.2) { ctx.fillStyle = (i + n + c) % 6 === 0 ? '#ffd98a' : '#7ff5df'; ctx.fillRect(x - w / 2 + 2.4 + c * 2.3, r, 1.2, 1.2); }
    }
    // Packets crossing the floor.
    for (let i = 0; i < 14; i++) {
      const k = ((i * 5) % 17) - 8, age = wrap(t * 0.22 + i * 0.173, 1), e = age * age, x = 140 + k * (7 + 39 * e), y = 124 + 58 * e;
      line(ctx, [[x, y], [140 + k * (7 + 39 * Math.max(0, age - 0.05) ** 2), 124 + 58 * Math.max(0, age - 0.05) ** 2]], '#9ffff0', 0.5 + e); glow(ctx, x, y, 2 + e * 4, '#6ff5df', 0.7);
    }
    // Rings from the dish: someone is listening.
    if (b > 0) for (let i = 0; i < 4; i++) { const age = wrap(t * 0.16 + i / 4, 1); ctx.strokeStyle = `rgba(143,255,232,${0.5 * (1 - age)})`; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(89, 97, 4 + age * 74, -2.5, -1.25); ctx.stroke(); }
    // Falling code.
    ctx.font = '4px ui-monospace, monospace';
    for (let i = 0; i < 26; i++) { const x = (i * 53) % W, y = wrap(t * (7 + (i % 5) * 3) + i * 31, 118), fade = 0.32 * Math.sin(y / 118 * Math.PI); ctx.fillStyle = `rgba(120,240,215,${fade})`; for (let c = 0; c < 4; c++) ctx.fillText((i * 3 + c + Math.floor(t * 2 + i)) % 2 ? '1' : '0', x, y - c * 4.4); }
  },
};

