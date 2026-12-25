// What came of the crossroads, standing at the edges of the scene: this era's
// answer on the left and the one before it on the right. Each is drawn on the
// ground at the origin, about twenty units wide.
import { disc, glow, line, poly } from './kit.js';

const WOOD = '#7a5338', DARK = '#33241f', PALE = '#d9c3a0', IRON = '#5c5f6b', STEEL = '#aab0bb', FIRE = '#ffb454', LAMP = '#ffe2a0';
const box = (ctx, x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };

const flame = (ctx, x, y, s) => {
  glow(ctx, x, y - 3 * s, 13 * s, FIRE, 0.7);
  poly(ctx, [[x - 2.4 * s, y], [x - 2 * s, y - 3 * s], [x - 0.6 * s, y - 7 * s], [x + 0.6 * s, y - 4 * s], [x + 1.7 * s, y - 5.4 * s], [x + 2.5 * s, y]], '#ff9a3c');
  poly(ctx, [[x - 1.2 * s, y], [x - 0.2 * s, y - 3.6 * s], [x + 1.3 * s, y]], '#ffe9a8');
};
const lamp = (ctx, x, y, r = 8) => { glow(ctx, x, y, r, LAMP, 0.85); disc(ctx, x, y, 1.2, '#fff6dc'); };
const house = (ctx, x, w, h, wall, roof) => {
  box(ctx, x, -h, w, h, wall);
  poly(ctx, [[x - 1.2, -h], [x + w / 2, -h - w * 0.55], [x + w + 1.2, -h]], roof);
  box(ctx, x + w * 0.2, -h * 0.72, w * 0.24, h * 0.32, LAMP); box(ctx, x + w * 0.58, -h * 0.62, w * 0.24, h * 0.62, DARK);
  glow(ctx, x + w * 0.32, -h * 0.55, 5, LAMP, 0.6);
};

const SIGNS = {
  2: [
    // A furnace, lit.
    ctx => {
      poly(ctx, [[-8, 0], [-6.5, -11], [6.5, -11], [8, 0]], '#54403c'); box(ctx, -7, -12.5, 14, 2, IRON); box(ctx, 1.5, -21, 4, 9, IRON);
      poly(ctx, [[-4, 0], [-4, -5], [-2, -7.5], [2, -7.5], [4, -5], [4, 0]], '#1d1213'); flame(ctx, 0, -0.4, 0.95);
    },
    // Supper: a long table, a pot, and bowls.
    ctx => {
      line(ctx, [[-8, 0], [-7, -6]], DARK, 1.2); line(ctx, [[8, 0], [7, -6]], DARK, 1.2); box(ctx, -10, -7.4, 20, 1.8, WOOD);
      box(ctx, -3.2, -12.4, 6.4, 5, IRON); box(ctx, -4, -13, 8, 1.1, STEEL);
      for (const x of [-7.4, 6.6]) poly(ctx, [[x - 1.8, -9.2], [x + 1.8, -9.2], [x + 1, -7.4], [x - 1, -7.4]], PALE);
      glow(ctx, 0, -17, 7, '#fff0d8', 0.4); line(ctx, [[-1, -14.5], [-1.8, -16.5], [-0.4, -18.5]], 'rgba(255,244,225,0.6)', 0.7); line(ctx, [[1.4, -14.5], [2.2, -16.5], [1, -19]], 'rgba(255,244,225,0.5)', 0.7);
    },
  ],
  3: [
    // A desk of screens and an empty mug.
    ctx => {
      box(ctx, -9, -7, 18, 1.6, IRON); box(ctx, -8, -5.4, 1.4, 5.4, DARK); box(ctx, 6.6, -5.4, 1.4, 5.4, DARK);
      for (const [x, c] of [[-8, '#5ff0d0'], [0.5, '#8fd8ff']]) { box(ctx, x, -14, 7.4, 6, '#14232a'); box(ctx, x + 0.8, -13.2, 5.8, 4.4, c); glow(ctx, x + 3.7, -11, 8, c, 0.4); }
      box(ctx, 5.5, -8.8, 1.6, 1.8, PALE);
    },
    // A spyglass on three legs.
    ctx => {
      for (const x of [-5, 0.5, 6]) line(ctx, [[x, 0], [0.4, -10]], WOOD, 1.1);
      line(ctx, [[-6, -8], [7.4, -14.4]], IRON, 3); line(ctx, [[4, -12.8], [8.6, -15]], STEEL, 4); glow(ctx, 9, -15.2, 5, '#cfe8ff', 0.8);
    },
  ],
  4: [
    // A drill rig with its mast up.
    ctx => {
      line(ctx, [[-6, 0], [-1, -21]], IRON, 1.1); line(ctx, [[6, 0], [1, -21]], IRON, 1.1);
      for (const y of [-5, -10, -15]) line(ctx, [[-6 - y * 0.24, y], [6 + y * 0.24, y]], IRON, 0.8);
      line(ctx, [[0, -21], [0, -3]], STEEL, 1.5); poly(ctx, [[-1.8, -4], [1.8, -4], [0, 1]], STEEL); box(ctx, -2.4, -13, 4.8, 3.6, '#e0a63c'); lamp(ctx, 0, -22, 5);
    },
    // Shovels stood in the ground, one of them wearing a hat.
    ctx => {
      for (const [x, lean] of [[-6, -1.4], [0, 0.4], [6, 1.8]]) {
        line(ctx, [[x, -2], [x + lean, -15]], WOOD, 1.2); line(ctx, [[x + lean - 1.6, -15.4], [x + lean + 1.6, -15.4]], WOOD, 1.3);
        poly(ctx, [[x - 2, -4], [x + 2, -4], [x + 1.4, 0], [x - 1.4, 0]], STEEL);
      }
      ctx.fillStyle = '#c99a5a'; ctx.beginPath(); ctx.ellipse(7.8, -16.4, 4, 1, 0, 0, Math.PI * 2); ctx.fill(); box(ctx, 5.9, -19, 3.8, 2.6, '#c99a5a');
    },
  ],
  5: [
    // A bench with a vice, and tools on a rail.
    ctx => {
      box(ctx, -10, -7.6, 20, 2, WOOD); box(ctx, -8.6, -5.6, 1.8, 5.6, DARK); box(ctx, 6.8, -5.6, 1.8, 5.6, DARK);
      box(ctx, 3, -11, 4.6, 3.4, IRON); line(ctx, [[7, -9.6], [10.4, -9.6]], STEEL, 0.9);
      line(ctx, [[-9, -17], [2, -17]], DARK, 1); line(ctx, [[-7.4, -17], [-7.4, -12]], WOOD, 0.9); box(ctx, -9, -12.6, 3.2, 1.8, STEEL); line(ctx, [[-3, -17], [-3, -11.5]], STEEL, 1.1); line(ctx, [[0.6, -17], [0.6, -13]], '#c4574a', 1.3);
      line(ctx, [[-9, -17], [-9, -7]], DARK, 0.9); lamp(ctx, 2, -16, 8);
    },
    // Two small houses with the lights on.
    ctx => { house(ctx, -11, 9, 8, '#b57a58', '#5a3230'); house(ctx, 1, 10, 9.5, '#c99368', '#6a3b34'); },
  ],
  6: [
    // The beacon.
    ctx => {
      poly(ctx, [[-4, 0], [-2, -16], [2, -16], [4, 0]], '#6d6aa8'); poly(ctx, [[-3.1, -7], [-2.5, -11.5], [2.5, -11.5], [3.1, -7]], '#d9d4ff'); box(ctx, -3.4, -17, 6.8, 1.3, IRON);
      box(ctx, -1.8, -20.4, 3.6, 3.4, '#fff3c8'); poly(ctx, [[-2.8, -20.4], [0, -23], [2.8, -20.4]], IRON); glow(ctx, 0, -18.7, 14, '#fff0b8', 0.85);
    },
    // A chart pinned to a box, and a pennant.
    ctx => {
      box(ctx, -8, -7, 12, 7, WOOD); poly(ctx, [[-9, -7.4], [4.4, -8.6], [5.6, -5.2], [-8, -4]], PALE); line(ctx, [[-6, -6.4], [-2, -7], [0, -5.4], [3.4, -6.6]], '#b4524a', 0.7);
      line(ctx, [[8, 0], [8, -20]], IRON, 1); poly(ctx, [[8, -20], [-1, -17.2], [8, -14.4]], '#e8a24a');
    },
  ],
  7: [
    // A mirror on a stand, throwing light at the ground.
    ctx => {
      line(ctx, [[-4, 0], [0, -10]], DARK, 1.3); line(ctx, [[4, 0], [0, -10]], DARK, 1.3);
      ctx.save(); ctx.translate(0, -14); ctx.rotate(-0.5); ctx.fillStyle = '#a8742c'; ctx.beginPath(); ctx.ellipse(0, 0, 8.6, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff2c4'; ctx.beginPath(); ctx.ellipse(0, 0, 7.4, 3.9, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      glow(ctx, 0, -14, 15, '#ffe08a', 0.7);
    },
    // A lens over a bit of crust.
    ctx => {
      box(ctx, -7, -4, 14, 4, WOOD); poly(ctx, [[-3.4, -4], [-2.4, -7], [1.8, -7.6], [3.6, -4]], '#8a7a60'); line(ctx, [[-1.6, -6.8], [0.4, -5], [2, -5.8]], '#ffe9a0', 0.7);
      line(ctx, [[7, -4], [7, -15], [2.5, -15]], IRON, 1.1); disc(ctx, -0.8, -15, 4.6, IRON); disc(ctx, -0.8, -15, 3.7, 'rgba(214,240,255,0.85)'); poly(ctx, [[-3.4, -11.2], [1.8, -11.2], [0.6, -7], [-1.6, -7]], 'rgba(255,240,190,0.35)');
    },
  ],
  8: [
    // Bunting, and a drum nobody has put away.
    ctx => {
      line(ctx, [[-10, 0], [-10, -17]], WOOD, 1.1); line(ctx, [[10, 0], [10, -17]], WOOD, 1.1); line(ctx, [[-10, -17], [-5, -14.3], [0, -13.4], [5, -14.3], [10, -17]], PALE, 0.6);
      ['#e06a8a', '#f2c46a', '#6fc8b0', '#8fa8f0', '#e06a8a'].forEach((c, i) => { const x = -7.4 + i * 3.7, y = -13.6 - Math.abs(i - 2) * 0.9; poly(ctx, [[x - 1.5, y], [x + 1.5, y], [x, y + 3.8]], c); });
      box(ctx, -3.6, -5.6, 7.2, 5.6, '#c4574a'); box(ctx, -4, -6.2, 8, 1.2, PALE); box(ctx, -4, -1, 8, 1, PALE);
    },
    // Scaffolding, with windows already in.
    ctx => {
      box(ctx, -7, -17, 14, 17, '#8a6a98'); for (const y of [-14.5, -9.5, -4.5]) for (const x of [-5.2, -1.2, 2.8]) box(ctx, x, y, 2.4, 2.8, LAMP);
      for (const x of [-9.5, 9.5]) line(ctx, [[x, 0], [x, -20]], WOOD, 0.9); for (const y of [-6.3, -11.3, -17.8]) line(ctx, [[-10.5, y], [10.5, y]], WOOD, 0.9); line(ctx, [[-9.5, -6.3], [9.5, -17.8]], WOOD, 0.6);
    },
  ],
  9: [
    // The bench, a lamp, and a plate of sandwiches.
    ctx => {
      box(ctx, -9, -5.6, 15, 1.5, WOOD); box(ctx, -9, -11, 15, 1.4, WOOD); box(ctx, -9, -8.6, 15, 1.2, WOOD); for (const x of [-8, 4]) box(ctx, x, -11, 1.3, 11, DARK);
      line(ctx, [[10, 0], [10, -18]], IRON, 1); lamp(ctx, 10, -19, 12); poly(ctx, [[-4, -5.6], [-2.2, -7.8], [-0.4, -5.6]], PALE); poly(ctx, [[-1.6, -5.6], [0.2, -7.8], [2, -5.6]], '#f0e0c0');
    },
    // A cairn where everybody added a stone.
    ctx => {
      const stones = [[-5, -1.8, 4.2], [0.5, -2, 4.6], [5.6, -1.7, 3.8], [-2.6, -6, 3.9], [3, -6, 3.7], [0.2, -9.8, 3.4], [0.4, -13, 2.5], [0.3, -15.6, 1.7]];
      stones.forEach(([x, y, r], i) => { ctx.fillStyle = i % 2 ? '#8d86c2' : '#6f68a4'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI * 2); ctx.fill(); }); lamp(ctx, 0.3, -18, 7);
    },
  ],
};

// `roads` is { era: which }.
export function drawRoadside(ctx, roads, era) {
  for (const [at, x, y] of [[era - 1, 247, 171.5], [era, 31, 171.5]]) {
    const sign = SIGNS[at]?.[roads[at]];
    if (!sign) continue;
    ctx.save(); ctx.translate(x, y); ctx.scale(0.88, 0.88); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 0.4, 12, 1.9, 0, 0, Math.PI * 2); ctx.fill();
    sign(ctx);
    ctx.restore();
  }
}
