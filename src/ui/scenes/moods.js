// What a glimmer's gift looks like while it lasts, drawn over any era.
import { drawLastCrew } from './crew.js';
import { DAIS, H, SKY_CUT, W, glow, line, rgba, seeded } from './kit.js';

const TAU = Math.PI * 2;
const CRUST = { x: DAIS.x, y: H * 0.635 };

const MOODS = {
  // Everything remembers how it worked: gold light, and motes rising from the ring.
  remembrance(ctx, t, level) {
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, W / 2, -20, 190, '#ffc860', 0.34 * level, 0.8);
    for (let i = 0; i < 7; i++) {
      const lean = Math.sin(t * 0.13 + i * 1.7) * 26 + (i - 3) * 40;
      const width = 9 + 5 * Math.sin(i * 2.3);
      const g = ctx.createLinearGradient(0, -5, 0, H);
      g.addColorStop(0, rgba('#ffd684', level * (0.13 + 0.07 * Math.sin(t * 0.7 + i * 2)))); g.addColorStop(1, rgba('#ffd684', 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(W / 2 + lean * 0.35 - 2, -5); ctx.lineTo(W / 2 + lean * 0.35 + 2, -5);
      ctx.lineTo(W / 2 + lean * 1.7 + width, H); ctx.lineTo(W / 2 + lean * 1.7 - width, H); ctx.closePath(); ctx.fill();
    }
    const rng = seeded(77);
    for (let i = 0; i < 26; i++) {
      const life = (t * (0.1 + rng() * 0.12) + rng()) % 1;
      const x = DAIS.x + (rng() - 0.5) * 190 + Math.sin(t + i) * 4;
      glow(ctx, x, DAIS.y + 14 - life * 130, 1.6 + rng() * 2, '#ffe2a0', level * Math.sin(life * Math.PI));
    }
  },
  // Every hand that ever dug here, digging again.
  ancientHands(ctx, t, level) {
    for (let i = 0; i < 8; i++) {
      const side = i % 2 ? 1 : -1;
      const row = Math.floor(i / 2);
      const beat = (t * 2.4 + i * 0.37) % 1;
      const swing = beat < 0.3 ? beat / 0.3 : 1 - (beat - 0.3) / 0.7;
      ctx.save();
      ctx.translate(CRUST.x + side * (43 + row * 9), CRUST.y + 24 - row * 15);
      ctx.scale(-side, 1);
      ctx.rotate(-0.9 + swing * swing * 1.05);
      ctx.globalAlpha = level * (0.62 - row * 0.09);
      ctx.lineCap = 'round';
      // A forearm fading into nothing, a fist, and the pick it holds.
      const arm = ctx.createLinearGradient(-26, 14, 0, 0);
      arm.addColorStop(0, 'rgba(190,225,255,0)'); arm.addColorStop(1, 'rgba(215,238,255,0.95)');
      ctx.strokeStyle = arm; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-26, 14); ctx.quadraticCurveTo(-12, 9, 0, 0); ctx.stroke();
      line(ctx, [[-5, 6], [13, -15]], 'rgba(200,228,255,0.9)', 1.5);
      ctx.strokeStyle = '#eaf6ff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(5, -19); ctx.quadraticCurveTo(14, -18, 20, -8); ctx.stroke();
      ctx.fillStyle = '#e2f2ff';
      ctx.beginPath(); ctx.ellipse(1, -1, 3.8, 3.2, -0.6, 0, TAU); ctx.fill();
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, CRUST.x, CRUST.y, 78, '#8fc4ff', level * (0.28 + 0.1 * Math.sin(t * 15)));
  },
  // A cool light from the ground, and the last civilization standing in it.
  lastCrew(ctx, t, level, before) {
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, DAIS.x, DAIS.y + 8, 130, '#9cc4ff', level * 0.3, 0.35);
    ctx.globalCompositeOperation = 'source-over';
    drawLastCrew(ctx, t, level, before);
  },
  // The ground will not lie still.
  looseEarth(ctx, t, level) {
    const rng = seeded(31);
    for (let i = 0; i < 12; i++) {
      const life = (t * (0.5 + rng() * 0.4) + rng()) % 1, angle = rng() * TAU;
      glow(ctx, DAIS.x + Math.cos(angle) * (50 + life * 30), DAIS.y - 2 + Math.sin(angle) * 13 - life * 12, 7 + life * 13, '#c9a57c', level * 0.6 * (1 - life));
    }
    for (let i = 0; i < 26; i++) {
      const life = (t * (0.9 + rng() * 0.7) + rng()) % 1, angle = rng() * TAU, reach = 28 + rng() * 44, size = 1 + rng() * 2;
      ctx.fillStyle = rgba(rng() < 0.5 ? '#8a6f56' : '#d8b98e', level);
      ctx.beginPath();
      ctx.arc(DAIS.x + Math.cos(angle) * reach, DAIS.y - 1 + Math.sin(angle) * reach * 0.2 - Math.sin(life * Math.PI) * (6 + rng() * 16), size, 0, TAU);
      ctx.fill();
    }
  },
  // The plans were here first: a faint survey laid over the ground.
  familiarGround(ctx, t, level) {
    ctx.globalCompositeOperation = 'lighter';
    const top = 118;
    const g = ctx.createLinearGradient(0, top, 0, H);
    g.addColorStop(0, 'rgba(110,215,255,0)'); g.addColorStop(1, rgba('#6ed7ff', 0.55 * level));
    ctx.strokeStyle = g; ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let i = -9; i <= 9; i++) { ctx.moveTo(W / 2 + i * 13, top); ctx.lineTo(W / 2 + i * 38, H + 4); }
    for (let i = 0; i < 8; i++) { const y = top + ((i + t * 0.25) % 8 / 8) ** 1.8 * (H - top + 4); ctx.moveTo(-5, y); ctx.lineTo(W + 5, y); }
    ctx.stroke();
    ctx.setLineDash([5, 4]);
    ctx.lineDashOffset = -t * 6;
    for (const [rx, ry, alpha] of [[82, 17, 0.8], [98, 21, 0.45]]) {
      ctx.strokeStyle = rgba('#a8e8ff', alpha * level); ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.ellipse(DAIS.x, DAIS.y, rx, ry, 0, 0, TAU); ctx.stroke();
    }
    ctx.setLineDash([]);
  },
  // Lights gather in a ring and beat together, and the ground answers.
  goodCompany(ctx, t, level) {
    ctx.globalCompositeOperation = 'lighter';
    const beat = (t * 0.8) % 1, swell = Math.exp(-beat * 4);
    for (const lag of [0, 0.5]) {
      const out = (beat + lag) % 1;
      ctx.strokeStyle = rgba('#ffcf8a', level * 0.6 * (1 - out)); ctx.lineWidth = 1.6 * (1 - out) + 0.3;
      ctx.beginPath(); ctx.ellipse(DAIS.x, DAIS.y, 80 + out * 90, 17 + out * 24, 0, 0, TAU); ctx.stroke();
    }
    const lights = Array.from({ length: 14 }, (_, i) => {
      const angle = i / 14 * TAU + t * 0.12;
      return [DAIS.x + Math.cos(angle) * 88, DAIS.y - 16 + Math.sin(angle) * 19 - swell * 4];
    });
    line(ctx, [...lights, lights[0]], rgba('#ffdca0', level * (0.18 + 0.3 * swell)), 0.6);
    for (const [x, y] of lights) glow(ctx, x, y, 5 + swell * 4, '#ffd08a', level * (0.6 + 0.4 * swell));
  },
};

export function createMoods() {
  const levels = {};
  let last = null;
  return function drawMoods(ctx, width, height, t, active, calm, before) {
    const step = last === null ? 0 : Math.min(0.1, t - last) * 2.5;
    last = t;
    const scale = Math.max(width / W, height / H);
    for (const id of Object.keys(MOODS)) {
      levels[id] = Math.max(0, Math.min(1, (levels[id] || 0) + (active.includes(id) ? step : -step)));
      if (!levels[id]) continue;
      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, (width - W * scale) / 2, (height - H * scale) * SKY_CUT);
      MOODS[id](ctx, calm ? 0.6 : t, levels[id], before);
      ctx.restore();
    }
  };
}
