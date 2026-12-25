// How a place looks to people living under a vow. The crew keep their part of
// it too: under Simplicity they carry no tools, under Stillness they don't
// swing, and under Restraint there are fewer of them (see `crew.js`).
import { DAIS, H, W, glow, rgba } from './kit.js';

const TAU = Math.PI * 2;

const VOWED = {
  // Night, and a lantern beside everyone.
  darkness(ctx, t, people) {
    ctx.fillStyle = 'rgba(5,6,18,0.56)'; ctx.fillRect(-20, -20, W + 40, H + 40);
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, DAIS.x, DAIS.y - 12, 74, '#ffb866', 0.3, 0.7);
    for (const { i, x, y } of people) {
      const flicker = 1 + 0.12 * Math.sin(t * 7 + i * 2.1) * Math.sin(t * 3.1 + i);
      glow(ctx, x, y + 4, 24 * flicker, '#ffb866', 0.5, 0.75);
      glow(ctx, x + (x < DAIS.x ? -4 : 4), y + 5, 3.4, '#ffe9b8', 1);
    }
  },
  // A mist that nobody can quite see through.
  amnesia(ctx, t) {
    for (let i = 0; i < 9; i++) {
      const drift = t * (1.6 + i % 3) + i * 47;
      glow(ctx, drift % (W + 140) - 70, 116 + i % 4 * 15, 62 + i % 3 * 14, '#d5d8e4', 0.5, 0.34);
    }
  },
  // The time that is left, burning down around the ring.
  haste(ctx, t, people, left) {
    const end = -Math.PI / 2 + TAU * left;
    ctx.lineCap = 'round';
    for (const [width, color] of [[4.5, rgba('#ff9d4a', 0.28)], [1.4, '#ffd9a0']]) {
      ctx.strokeStyle = color; ctx.lineWidth = width;
      ctx.beginPath(); ctx.ellipse(DAIS.x, DAIS.y, 70, 14.5, 0, -Math.PI / 2, end); ctx.stroke();
    }
    glow(ctx, DAIS.x + Math.cos(end) * 70, DAIS.y + Math.sin(end) * 14.5, 8 + Math.sin(t * 11), '#ffc27a', 0.9);
  },
  // One way in, and it is lit.
  onePath(ctx, t) {
    const light = ctx.createLinearGradient(0, H, 0, DAIS.y + 14);
    light.addColorStop(0, 'rgba(255,240,205,0.34)'); light.addColorStop(1, 'rgba(255,240,205,0.05)');
    ctx.fillStyle = light;
    ctx.beginPath(); ctx.moveTo(DAIS.x - 15, H + 4); ctx.lineTo(DAIS.x - 6, DAIS.y + 15); ctx.lineTo(DAIS.x + 6, DAIS.y + 15); ctx.lineTo(DAIS.x + 15, H + 4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(DAIS.x - 1.5, 118); ctx.lineTo(DAIS.x - 5, DAIS.y - 14); ctx.lineTo(DAIS.x + 5, DAIS.y - 14); ctx.lineTo(DAIS.x + 1.5, 118);
    ctx.fillStyle = 'rgba(255,240,205,0.3)'; ctx.fill();
    for (let i = 0; i < 4; i++) {
      const p = (t * 0.12 + i / 4) % 1;
      glow(ctx, DAIS.x, H + (DAIS.y + 15 - H) * p, 3.4 - p * 1.6, '#fff1cc', 0.8 * Math.sin(p * Math.PI));
    }
  },
  // What was built before is on its way elsewhere.
  passingOn(ctx, t) {
    for (let i = 0; i < 22; i++) {
      const p = (t * (0.035 + i % 5 * 0.008) + i * 0.618) % 1;
      glow(ctx, i * 73 % W + p * 26, 150 - i * 37 % 34 - p * 96, 2.2 + i % 3 * 0.9, '#ffe6b0', Math.sin(p * Math.PI) * 0.9);
    }
  },
};

// These cover everyone; the rest is laid on the ground.
export const VEILS = new Set(['darkness', 'amnesia']);

// left: how much of the time allowed remains, for a vow against the clock.
export function drawVowed(ctx, t, vow, people, left = 1, calm = false) {
  if (!VOWED[vow]) return;
  ctx.save();
  VOWED[vow](ctx, calm ? 3 : t, people, left);
  ctx.restore();
}
