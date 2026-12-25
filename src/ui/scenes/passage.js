// The moment between two ages. A new era opens outward from the ring where the
// relic rests; when the cycle turns, the old world is drawn back into it.
import { DAIS, H } from './kit.js';

const TIME = 2.1, HURRIED = 1.15;

export function createPassage() {
  let old = null;
  let start = 0;
  let closing = false;
  let time = TIME;
  return {
    // Keep the last picture of the world being left.
    begin(canvas, now, turned, hurried) {
      // Ages that follow at once share the passage already under way.
      if (old && !turned) return;
      old = document.createElement('canvas');
      old.width = canvas.width; old.height = canvas.height;
      old.getContext('2d').drawImage(canvas, 0, 0);
      start = now; closing = turned; time = hurried && !turned ? HURRIED : TIME;
    },
    draw(ctx, w, h, now, tint) {
      if (!old) return;
      const age = (now - start) / time;
      if (age >= 1 || old.width !== w || old.height !== h) { old = null; return; }
      const x = w / 2, y = h * DAIS.y / H;
      const full = Math.hypot(w / 2, y) * 1.12;
      const e = closing ? 1 - age ** 2.4 : age ** 2.2;
      const r = Math.max(1, full * e);
      ctx.save();
      ctx.beginPath();
      if (!closing) ctx.rect(0, 0, w, h);
      ctx.ellipse(x, y, r, r * 0.86, 0, 0, Math.PI * 2);
      ctx.clip('evenodd');
      if (closing) {
        // The old world shrinks and spins a little as it goes under.
        const s = 0.62 + 0.38 * e;
        ctx.translate(x, y); ctx.rotate((1 - e) * 0.3); ctx.scale(s, s); ctx.translate(-x, -y);
      }
      ctx.drawImage(old, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [width, alpha] of [[0.1, 0.14], [0.045, 0.3], [0.012, 0.9]]) {
        ctx.strokeStyle = tint; ctx.globalAlpha = alpha * (closing ? Math.min(1, age * 4) : 1 - age ** 3); ctx.lineWidth = h * width;
        ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.86, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    },
  };
}
