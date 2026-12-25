// The other thing that passes behind each era, for those who have been here
// before: how long it takes, the path it keeps to, and how it is drawn there.
import { W, disc, glow, line, poly, rgba } from './kit.js';

const TAU = Math.PI * 2;
const across = (p, from, to) => from + (to - from) * p;

export const STRANGERS = {
  // A kite. Nobody can find who is holding the string.
  1: {
    lasts: 26,
    path: (t, p) => [across(p, 206, 168) + Math.sin(t * 0.7) * 9, 132 - Math.sin(Math.min(1, p * 2.4, (1 - p) * 2.4) * Math.PI / 2) * 92 + Math.sin(t * 1.1) * 4, 18],
    draw(ctx, t, x, y) {
      const string = [];
      for (let i = 0; i <= 14; i++) { const u = i / 14; string.push([across(u, x, 214), across(u, y + 2, 130) + Math.sin(u * Math.PI) * 13]); }
      line(ctx, string, 'rgba(255,236,205,0.4)', 0.4);
      const tail = [];
      for (let i = 0; i <= 12; i++) tail.push([x - i * 1.7 + Math.sin(t * 3 - i * 0.7) * i * 0.16, y + 8 + i * 1.5 + Math.sin(t * 3.4 - i * 0.8) * 1.8]);
      line(ctx, tail, '#d9a066', 0.7);
      for (const i of [3, 6, 9, 12]) poly(ctx, [[tail[i][0] - 1.9, tail[i][1] - 1.3], tail[i], [tail[i][0] + 1.9, tail[i][1] - 1.3], [tail[i][0] + 1.9, tail[i][1] + 1.3], tail[i], [tail[i][0] - 1.9, tail[i][1] + 1.3]], i % 2 ? '#e9c46a' : '#c8553d');
      ctx.save(); ctx.translate(x, y); ctx.rotate(0.35 + Math.sin(t * 1.3) * 0.14);
      poly(ctx, [[0, -10], [7, -2], [0, 9], [-7, -2]], '#c8553d');
      poly(ctx, [[0, -10], [7, -2], [0, -2]], '#e9c46a'); poly(ctx, [[-7, -2], [0, -2], [0, 9]], '#e08e45');
      line(ctx, [[0, -10], [0, 9]], '#4a2c25', 0.5); line(ctx, [[-7, -2], [7, -2]], '#4a2c25', 0.5);
      ctx.restore();
    },
  },
  // The night train, on a viaduct that was taken down.
  2: {
    lasts: 24,
    path: (t, p) => [across(p, -20, W + 130) - 30, 101, 30],
    draw(ctx, t, x, y, a) {
      for (let k = -20; k < W + 40; k += 24) { line(ctx, [[k, 104], [k, 128]], rgba('#ffcf9a', 0.1 * a), 2.4); line(ctx, [[k + 2, 111], [k + 7, 105.6], [k + 17, 105.6], [k + 22, 111]], rgba('#ffcf9a', 0.1 * a), 1.2); }
      line(ctx, [[-20, 104], [W + 20, 104]], rgba('#ffcf9a', 0.2 * a), 1.2);
      ctx.save(); ctx.translate(x + 30, 0);
      for (let i = 0; i < 11; i++) { const u = (i + t * 1.4 % 1) / 11; glow(ctx, 6 - u * 74, 92 - u * 17 - Math.sin(u * 7 + t) * 2, 3 + u * 9, '#d8c4bc', 0.32 * (1 - u) * a); }
      for (let car = 1; car <= 4; car++) {
        const at = -9 - car * 19;
        poly(ctx, [[at, 96], [at + 1, 94.6], [at + 16, 94.6], [at + 17, 96], [at + 17, 102], [at, 102]], '#2a1c22');
        for (let w = 0; w < 4; w++) { ctx.fillStyle = (w + car) % 5 ? '#ffd58a' : '#7a5a44'; ctx.fillRect(at + 2 + w * 3.7, 96.6, 2.3, 2.6); }
        for (const w of [3, 14]) disc(ctx, at + w, 102.4, 1.4, '#120c10');
        line(ctx, [[at + 17, 101], [at + 19, 101]], '#120c10', 0.7);
      }
      poly(ctx, [[-9, 93], [-1, 93], [-1, 96], [11, 96], [13, 98], [13, 102], [-9, 102]], '#1d1418'); poly(ctx, [[6, 96], [6.6, 91.4], [9.6, 91.4], [9, 96]], '#1d1418');
      ctx.fillStyle = '#ffd58a'; ctx.fillRect(-7, 94.4, 4, 2.6);
      for (const w of [-5, 1, 6, 10.5]) disc(ctx, w, 102.4, 1.7, '#0d080b');
      glow(ctx, 14, 98, 7, '#fff0c4', a); poly(ctx, [[14, 97.4], [52, 92], [52, 105], [14, 99]], rgba('#fff0c4', 0.12 * a));
      ctx.restore();
    },
  },
  // Lanterns with propellers, agreeing on what to be: a hand, waving.
  3: {
    lasts: 20,
    path: t => [180 + Math.sin(t * 0.3) * 6, 44, 26],
    draw(ctx, t, x, y, a, p) {
      const gather = Math.min(1, p * 3.5, (1 - p) * 3.5) ** 2;
      const wave = Math.sin(t * 2.4) * 0.24;
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 118; i++) {
        let hx, hy;
        if (i < 38) { const angle = i * 2.39996, out = Math.sqrt(i / 38) * 9; hx = Math.cos(angle) * out; hy = 7 + Math.sin(angle) * out; } else {
          // Four fingers and a thumb, in rows of two.
          const finger = Math.floor((i - 38) / 16), along = 11 + ((i - 38) % 16 >> 1) * [1.5, 2, 2.2, 2, 1.05][finger];
          const angle = -Math.PI / 2 + [-0.5, -0.17, 0.13, 0.43, 1.25][finger], side = (i % 2 - 0.5) * 2.4;
          hx = Math.cos(angle) * along - Math.sin(angle) * side; hy = 7 + Math.sin(angle) * along + Math.cos(angle) * side;
        }
        const turnedX = hx * Math.cos(wave) - (hy - 16) * Math.sin(wave), turnedY = 16 + hx * Math.sin(wave) + (hy - 16) * Math.cos(wave);
        const strayX = Math.sin(i * 12.99) * 118, strayY = Math.sin(i * 78.2) * 44;
        const px = x + across(gather, strayX, turnedX) + Math.sin(t * 2 + i) * 0.5, py = y + across(gather, strayY, turnedY) + Math.cos(t * 2.3 + i * 2) * 0.5;
        glow(ctx, px, py, 1.9, i % 7 ? '#5ff0d0' : '#eafff8', a * (0.5 + 0.35 * Math.sin(t * 3 + i * 1.3)));
        ctx.fillStyle = rgba('#c8fff0', a * 0.9); ctx.fillRect(px - 0.5, py - 0.5, 1, 1);
      }
    },
  },
  // A satellite from before, tumbling, still sending.
  4: {
    lasts: 22,
    path: (t, p) => [across(p, -26, W + 26), 74 - Math.sin(p * Math.PI) * 34, 18],
    draw(ctx, t, x, y, a) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.32); const tilt = 0.45 + 0.55 * Math.abs(Math.cos(t * 0.5));
      for (const s of [-1, 1]) {
        line(ctx, [[0, 0], [s * 7, 0]], '#9aa7ba', 0.8);
        poly(ctx, [[s * 6, -4 * tilt], [s * 19, -4 * tilt], [s * 19, 4 * tilt], [s * 6, 4 * tilt]], '#31508c');
        for (let k = 1; k < 4; k++) line(ctx, [[s * (6 + k * 3.25), -4 * tilt], [s * (6 + k * 3.25), 4 * tilt]], '#8fb4ea', 0.35);
        line(ctx, [[s * 6, 0], [s * 19, 0]], '#8fb4ea', 0.35);
      }
      // One panel has had a hole in it for a very long time.
      poly(ctx, [[12, -1.4 * tilt], [14.4, -2.2 * tilt], [15.4, 0.6 * tilt], [13, 1.8 * tilt]], '#0a1226');
      poly(ctx, [[-3.6, -4.6], [3.6, -4.6], [3.6, 4.6], [-3.6, 4.6]], '#c9a34e'); poly(ctx, [[0.4, -4.6], [3.6, -4.6], [3.6, 4.6], [0.4, 4.6]], '#8d6f30');
      line(ctx, [[0, -4.6], [0, -8]], '#dfe6f2', 0.7); ctx.beginPath(); ctx.arc(0, -10.6, 3.6, 0.35, Math.PI - 0.35); ctx.closePath(); ctx.fillStyle = '#dfe6f2'; ctx.fill();
      ctx.restore();
      ctx.globalCompositeOperation = 'lighter';
      const beat = t % 2.2;
      if (beat < 0.3) glow(ctx, x, y, 7, '#ff6a5c', a);
      for (const lag of [0, 0.35, 0.7]) { const age = beat - lag; if (age > 0 && age < 1.2) { ctx.beginPath(); ctx.arc(x, y, 6 + age * 26, 0, TAU); ctx.strokeStyle = rgba('#9fd4ff', 0.34 * a * (1 - age / 1.2)); ctx.lineWidth = 0.7; ctx.stroke(); } }
    },
  },
  // Three balloons, from a fair on another world.
  5: {
    lasts: 38,
    path: (t, p) => [across(p, -24, W + 60) - 14, 72 + Math.sin(t * 0.5) * 3, 24],
    draw(ctx, t, x, y) {
      const CLOTHS = [['#d9593d', '#f3d9a4'], ['#3f8f8a', '#f3e6c4'], ['#8c5aa8', '#f0b35a']];
      CLOTHS.forEach(([cloth, stripe], i) => {
        const s = [1, 0.68, 0.5][i], bx = x + [0, -31, 23][i], by = y + [0, -17, -25][i] + Math.sin(t * 0.7 + i * 2) * 2;
        ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(t * 0.6 + i) * 0.05); ctx.scale(s, s);
        ctx.beginPath(); ctx.moveTo(-3, 14); ctx.bezierCurveTo(-17, 1, -14, -16, 0, -16); ctx.bezierCurveTo(14, -16, 17, 1, 3, 14); ctx.closePath();
        ctx.fillStyle = cloth; ctx.fill(); ctx.save(); ctx.clip();
        for (const k of [-8, 0, 8]) { ctx.beginPath(); ctx.ellipse(k * 0.9, -1, k ? 2 : 2.8, 17, k * 0.012, 0, TAU); ctx.fillStyle = stripe; ctx.fill(); }
        ctx.fillStyle = 'rgba(40,14,30,0.28)'; ctx.beginPath(); ctx.ellipse(12, 0, 9, 20, 0, 0, TAU); ctx.fill();
        const fire = Math.max(0, Math.sin(t * 0.9 + i * 2.1) - 0.55) * 2;
        if (fire) glow(ctx, 0, 11, 16, '#ffd07a', fire * 0.85);
        ctx.restore();
        line(ctx, [[-3, 14], [-2.4, 19]], '#4a2a2c', 0.5); line(ctx, [[3, 14], [2.4, 19]], '#4a2a2c', 0.5);
        poly(ctx, [[-3, 19], [3, 19], [2.4, 23], [-2.4, 23]], '#6a4030'); disc(ctx, -0.8, 18, 1, '#2c1820'); disc(ctx, 1, 18.2, 0.9, '#2c1820');
        ctx.restore();
      });
    },
  },
  // A ship with a sail as thin as a promise, going the slow way.
  6: {
    lasts: 34,
    path: (t, p) => [across(p, W + 40, -40), 46 + Math.sin(t * 0.4) * 3, 28],
    draw(ctx, t, x, y, a) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08 + Math.sin(t * 0.4) * 0.03);
      const swell = 5 + Math.sin(t * 0.6) * 1.2;
      const sail = () => { ctx.beginPath(); ctx.moveTo(4, -23); ctx.quadraticCurveTo(-20 - swell, -13, -19, 0); ctx.quadraticCurveTo(-20 - swell, 13, 4, 23); ctx.quadraticCurveTo(-4 - swell, 0, 4, -23); };
      const sheen = ctx.createLinearGradient(-22, -20, 6, 20);
      sheen.addColorStop(0, rgba('#fff2cc', 0.85)); sheen.addColorStop(0.35 + Math.sin(t * 0.5) * 0.2, rgba('#c9b8ff', 0.6)); sheen.addColorStop(1, rgba('#7ad0ff', 0.55));
      sail(); ctx.fillStyle = sheen; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.4; ctx.stroke();
      for (const k of [-22, -11, 0, 11, 22]) line(ctx, [[Math.abs(k) > 20 ? 4 : -9 - swell / 2 + Math.abs(k) * 0.35, k], [23, 0]], 'rgba(220,220,255,0.35)', 0.3);
      poly(ctx, [[19, 0], [23, -2.4], [31, -1.6], [33, 0], [31, 1.6], [23, 2.4]], '#dcdcff'); poly(ctx, [[19, 0], [33, 0], [31, 1.6], [23, 2.4]], '#8884c8');
      for (const k of [24, 26.4, 28.8]) disc(ctx, k, -0.4, 0.5, '#ffd98a');
      ctx.globalCompositeOperation = 'lighter'; glow(ctx, -14, 0, 30, '#cfd0ff', 0.2 * a);
      ctx.restore();
    },
  },
  // A bird folded out of collectors that should be at work.
  7: {
    lasts: 21,
    path: (t, p) => [across(p, -34, W + 34), 66 - Math.sin(p * Math.PI) * 34, 24],
    draw(ctx, t, x, y, a) {
      const beat = Math.sin(t * 2.1), tilt = i => 0.5 + 0.5 * Math.sin(t * 2.1 - i * 0.7);
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.1);
      const tile = (px, py, w, h, lean, shine) => { ctx.save(); ctx.translate(px, py); ctx.rotate(lean); ctx.fillStyle = '#2a1606'; ctx.fillRect(-w / 2 - 0.5, -h / 2 - 0.5, w + 1, h + 1); ctx.fillStyle = rgba('#ffdf94', 0.35 + 0.65 * shine); ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore(); };
      for (const [side, dim] of [[1, 0.55], [-1, 1]]) for (let i = 5; i >= 0; i--) {
        const lift = beat * (i + 1) ** 1.25 * 1.75;
        tile(-1 - i * 1.7 + side * 1.6, -2 - i * 1.6 - lift + side * -1, 6.2 - i * 0.45, 3.6, -0.5 - beat * 0.3, tilt(i) * dim);
      }
      for (let i = 0; i < 5; i++) tile(-9 + i * 4.3, 1.2 - i * 0.5, 4, 3.6 - Math.abs(i - 2) * 0.4, -0.1, tilt(i));
      for (let i = 0; i < 3; i++) tile(-14 - i * 3.6, 2 + (i - 1) * 1.6, 3.4, 1.8, 0.2 - i * 0.2, tilt(i + 3));
      for (let i = 0; i < 3; i++) tile(12 + i * 3, -2.6 - i * 2.3, 2.9, 2.3, -0.6, tilt(i + 1));
      poly(ctx, [[19.4, -9.6], [25.4, -8.4], [19.8, -6.9]], '#fff2cc');
      ctx.globalCompositeOperation = 'lighter'; glow(ctx, 2, -2, 26, '#ffcf70', 0.22 * a);
      ctx.restore();
    },
  },
  // A city that never stops anywhere, with its lamps lit.
  8: {
    lasts: 44,
    path: (t, p) => [across(p, W + 60, -60), 78 + Math.sin(t * 0.35) * 2, 34],
    draw(ctx, t, x, y, a) {
      ctx.save(); ctx.translate(x, y);
      ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, 6, 52, '#b06cff', 0.3 * a, 0.5); ctx.globalCompositeOperation = 'source-over';
      const TOWERS = [[-30, 5, 6], [-25, 9, 7], [-18, 15, 7], [-11, 10, 6], [-5, 24, 8], [3, 17, 7], [10, 12, 6], [16, 18, 6], [22, 8, 7], [29, 5, 5]];
      TOWERS.forEach(([at, tall, wide], i) => {
        ctx.fillStyle = i % 2 ? '#4a2f63' : '#3a2450'; ctx.fillRect(at - wide / 2, -tall, wide, tall + 1);
        ctx.fillStyle = 'rgba(255,214,240,0.22)'; ctx.fillRect(at - wide / 2, -tall, 1, tall);
        if (i % 3 === 1) { ctx.beginPath(); ctx.arc(at, -tall, wide / 2, Math.PI, TAU); ctx.fillStyle = '#c98bd0'; ctx.fill(); } else if (tall > 11) { poly(ctx, [[at - wide / 2, -tall], [at, -tall - 6], [at + wide / 2, -tall]], '#7c5596'); }
        for (let row = 0; row * 3 + 4 < tall; row++) for (const k of [-1.7, 0.7]) if (Math.sin(i * 9.1 + row * 5.7 + k + Math.floor(t / 4 + i) * 1.3) > -0.35) { ctx.fillStyle = '#ffdf9a'; ctx.fillRect(at + k, -tall + 3 + row * 3, 1.1, 1.3); }
      });
      ctx.beginPath(); ctx.ellipse(0, 0, 37, 4.4, 0, 0, TAU); ctx.fillStyle = '#8d62a6'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-37, 0.4); ctx.quadraticCurveTo(-20, 6, 0, 6); ctx.quadraticCurveTo(20, 6, 37, 0.4); ctx.quadraticCurveTo(17, 19, 3, 25); ctx.quadraticCurveTo(-18, 18, -37, 0.4); ctx.fillStyle = '#33203f'; ctx.fill();
      for (let i = 0; i < 9; i++) disc(ctx, -28 + i * 7, 6.6 - Math.abs(i - 4) * 0.75, 0.7, (i + Math.floor(t * 1.5)) % 3 ? '#8a5f9c' : '#ffd0f0');
      glow(ctx, 3, 25, 12, '#d9a0ff', 0.75 + Math.sin(t * 2) * 0.15);
      ctx.restore();
    },
  },
  // A door, standing open, with a hall light on inside.
  9: {
    lasts: 30,
    path: (t, p) => [across(p, 34, W - 34), 52 + Math.sin(t * 0.5) * 5, 22],
    draw(ctx, t, x, y, a) {
      const open = 0.35 + 0.65 * Math.min(1, Math.max(0, a * 1.4 - 0.4));
      ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.4) * 0.07);
      ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, 2, 44, '#ffce86', 0.42 * open);
      poly(ctx, [[-7, 15], [7, 15], [25, 46], [-13, 46]], rgba('#ffdca0', 0.13 * open)); ctx.globalCompositeOperation = 'source-over';
      poly(ctx, [[-9.6, -18], [9.6, -18], [9.6, 16], [-9.6, 16]], '#5b4636'); poly(ctx, [[-7.4, -15.8], [7.4, -15.8], [7.4, 16], [-7.4, 16]], '#ffe6b0');
      const hall = ctx.createLinearGradient(0, -16, 0, 16); hall.addColorStop(0, '#fff4d2'); hall.addColorStop(1, '#eda55a'); ctx.fillStyle = hall; ctx.fillRect(-7.4, -15.8, 14.8, 31.8);
      // A coat on a hook, and a pair of boots.
      line(ctx, [[2.4, -8], [6, -8]], '#7a4e30', 0.6); poly(ctx, [[3.4, -8], [5.4, -8], [6.6, 3], [2.4, 3]], '#8a5238'); poly(ctx, [[-5, 11], [-3.4, 11], [-3.4, 13.4], [-1.8, 14.6], [-5, 14.6]], '#5a3626');
      const swing = 13 * open;
      poly(ctx, [[-7.4, -15.8], [-7.4 - swing, -18.6], [-7.4 - swing, 20], [-7.4, 16]], '#8c4a3c'); poly(ctx, [[-9.4, -12.4], [-5.6 - swing, -14.4], [-5.6 - swing, -1], [-9.4, 0]], '#6d352b'); poly(ctx, [[-9.4, 3], [-5.6 - swing, 2.6], [-5.6 - swing, 16], [-9.4, 13]], '#6d352b');
      disc(ctx, -5 - swing, 1.2, 0.9, '#f4c95d');
      ctx.restore();
    },
  },
  // Another ring of ruins, the other way up. Somebody there is digging.
  10: {
    lasts: 30,
    path: (t, p) => [across(p, 206, 82), 36 + Math.sin(t * 0.4) * 2, 34],
    draw(ctx, t, x, y, a) {
      ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.85 * a;
      ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, 0, 52, '#ffb0c8', 0.32, 0.7); ctx.globalCompositeOperation = 'source-over';
      ctx.scale(1, -1); ctx.rotate(Math.sin(t * 0.3) * 0.05);
      ctx.beginPath(); ctx.moveTo(-36, 3); ctx.quadraticCurveTo(-14, 9, 4, 24); ctx.quadraticCurveTo(14, 10, 36, 3); ctx.closePath(); ctx.fillStyle = '#4c3448'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 3, 36, 6.4, 0, 0, TAU); ctx.fillStyle = '#a07c92'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 2.6, 20, 3.4, 0, 0, TAU); ctx.fillStyle = '#d8b0b8'; ctx.fill(); ctx.strokeStyle = '#7d5a72'; ctx.lineWidth = 0.6; ctx.stroke();
      for (const [at, tall] of [[-30, 22], [-23, 11], [23, 17], [30, 8]]) { ctx.fillStyle = '#c9a3b0'; ctx.fillRect(at - 2.4, 3 - tall, 4.8, tall); ctx.fillStyle = '#7d5a72'; ctx.fillRect(at + 0.6, 3 - tall, 1.8, tall); if (tall > 20) { ctx.fillStyle = '#e0bcc4'; ctx.fillRect(at - 3.6, 1 - tall, 7.2, 2.4); } }
      const swing = Math.max(-0.3, Math.sin(t * 4)), wave = t % 7 > 5;
      disc(ctx, 3, -4, 5, '#6a5564'); poly(ctx, [[-2, -4], [3, -9], [8, -4], [3, 1]], '#8a7284');
      line(ctx, [[-9, 2], [-8, -4]], '#2c1c2c', 1.6); disc(ctx, -7.8, -6.2, 1.7, '#e8c0a0'); poly(ctx, [[-10.6, -7], [-7.6, -9.4], [-4.8, -7]], '#e9c46a');
      if (wave) line(ctx, [[-8, -4], [-10.6, -7.4], [-11.6 + Math.sin(t * 9) * 1.4, -11]], '#2c1c2c', 0.9);
      else { const tip = [-3.4 + swing * -1.5, -5.4 - swing * 5]; line(ctx, [[-8, -4], tip], '#6d4a34', 0.8); line(ctx, [[tip[0] - 1.6, tip[1] - 1.2], [tip[0] + 1.6, tip[1] + 1.4]], '#e8dce4', 1); }
      ctx.restore();
    },
  },
};
