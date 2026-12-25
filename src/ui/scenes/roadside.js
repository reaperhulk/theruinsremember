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
    // A signal and a line that bends away from what is left of a wall.
    ctx => {
      poly(ctx, [[2, 0], [2, -9], [4, -9], [4, -12], [7, -12], [7, -8], [9.5, -8], [9.5, 0]], '#8f7a66'); line(ctx, [[2, -4], [9.5, -4]], DARK, 0.5); line(ctx, [[5.5, -4], [5.5, -8]], DARK, 0.5);
      ctx.strokeStyle = STEEL; ctx.lineWidth = 0.9; for (const d of [0, 1.7]) { ctx.beginPath(); ctx.moveTo(-10.5, -d); ctx.quadraticCurveTo(-1 + d, -d, 1.5 + d * 1.7, 3); ctx.stroke(); }
      line(ctx, [[-6, 0], [-6, -19]], IRON, 1.2); box(ctx, -6, -18.6, 7, 2, '#c4574a'); box(ctx, -1.4, -18.6, 1, 2, PALE); lamp(ctx, -7.6, -16.4, 7);
    },
    // The wall with a hole in it, the size of a train.
    ctx => {
      box(ctx, -10, -16, 20, 16, '#8f7a66'); for (const y of [-4, -8, -12]) line(ctx, [[-10, y], [10, y]], '#6d5a4b', 0.5);
      for (const [x, y] of [[-7, -16], [-8.5, -12], [8, -16], [7.4, -12], [-3, -16], [3, -16]]) line(ctx, [[x, y], [x, y + 4]], '#6d5a4b', 0.5);
      ctx.fillStyle = '#17110f'; ctx.beginPath(); ctx.moveTo(-5.4, 0); ctx.lineTo(-5.4, -6); ctx.arc(0, -6, 5.4, Math.PI, 0); ctx.lineTo(5.4, 0); ctx.fill();
      line(ctx, [[-3.4, 0], [-1, -5]], STEEL, 0.8); line(ctx, [[3.4, 0], [1, -5]], STEEL, 0.8); lamp(ctx, 0, -7.4, 7);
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
    // The machine, dark, with flowers.
    ctx => {
      box(ctx, -6, -18, 12, 18, '#39464d'); box(ctx, -4.4, -16, 8.8, 6, '#101a1e'); line(ctx, [[-4.4, -7.6], [4.4, -7.6]], '#56666e', 0.7); line(ctx, [[-4.4, -5.6], [4.4, -5.6]], '#56666e', 0.7);
      for (const [x, y, c] of [[7, -6.4, '#ffd3e2'], [9, -7.6, '#fff0b8'], [10.6, -5.8, '#ffd3e2']]) { line(ctx, [[8.8, -1], [x, y]], '#6fa86a', 0.7); disc(ctx, x, y, 1.3, c); } box(ctx, 7.6, -3, 2.6, 3, PALE);
    },
    // The machine, awake, with a chessboard in front of it.
    ctx => {
      box(ctx, -9, -18, 11, 18, '#46565e'); box(ctx, -7.6, -16, 8.2, 6, '#0f2a28'); glow(ctx, -3.5, -13, 10, '#5ff0d0', 0.55); disc(ctx, -5.6, -13.6, 0.8, '#9dffe8'); disc(ctx, -1.4, -13.6, 0.8, '#9dffe8'); line(ctx, [[-5, -11.6], [-3.5, -11], [-2, -11.6]], '#9dffe8', 0.6);
      box(ctx, 3.6, -6, 7, 1.2, PALE); line(ctx, [[7, -5], [7, 0]], WOOD, 1.4); for (const [x, c] of [[4.6, '#fff'], [6.4, DARK], [8.4, '#fff'], [9.8, DARK]]) { box(ctx, x - 0.5, -8.2, 1, 2.2, c); disc(ctx, x, -8.6, 0.8, c); }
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
    // A microphone, and the words on a stand.
    ctx => {
      line(ctx, [[-5, 0], [-5, -16]], IRON, 1); line(ctx, [[-7.4, 0], [-2.6, 0]], IRON, 1.2); disc(ctx, -5, -17.6, 2.2, STEEL); glow(ctx, -5, -17.6, 6, '#cfe8ff', 0.5);
      line(ctx, [[5, 0], [5, -9]], WOOD, 1); poly(ctx, [[0.6, -9.4], [9, -9.4], [10, -15.4], [1.6, -15.4]], PALE); for (const y of [-11, -12.6, -14.2]) line(ctx, [[2.4, y], [8.2, y]], '#7a6a58', 0.5);
      disc(ctx, 3.6, -11.4, 0.7, DARK); disc(ctx, 6, -13, 0.7, DARK);
    },
    // A dish, and a chair pulled up to it.
    ctx => {
      line(ctx, [[-3, 0], [-3, -9]], IRON, 1.6); ctx.save(); ctx.translate(-3, -12.6); ctx.rotate(0.6); ctx.fillStyle = STEEL; ctx.beginPath(); ctx.arc(0, 0, 7.4, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#e6ebf2'; ctx.beginPath(); ctx.ellipse(0, 0, 7.4, 1.8, 0, 0, Math.PI * 2); ctx.fill(); line(ctx, [[0, 0], [0, -6]], IRON, 0.8); lamp(ctx, 0, -6.4, 5); ctx.restore();
      box(ctx, 5, -4, 4.6, 1, WOOD); box(ctx, 8.8, -9, 1, 9, WOOD); box(ctx, 5, -3, 1, 3, WOOD);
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
    // Crates, open, and spoons.
    ctx => {
      box(ctx, -10, -8, 10, 8, WOOD); box(ctx, 1, -6, 9, 6, '#8d6243'); line(ctx, [[-10, -4], [0, -4]], DARK, 0.6); line(ctx, [[1, -3], [10, -3]], DARK, 0.6);
      for (const [x, y, r] of [[-8, -8, -0.4], [-5.4, -8, 0], [-2.4, -8, 0.4], [3.4, -6, -0.2], [7, -6, 0.3]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); box(ctx, -0.4, -4.6, 0.8, 5, STEEL); ctx.fillStyle = '#eef2f8'; ctx.beginPath(); ctx.ellipse(0, -6, 1.3, 1.9, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      glow(ctx, -4, -12, 10, '#ffffff', 0.25);
    },
    // A kettle on a small stove, and two cups.
    ctx => {
      box(ctx, -8, -6, 8, 6, IRON); glow(ctx, -4, -2.6, 6, FIRE, 0.7); box(ctx, -6, -4, 4, 2.4, '#ff9a3c'); poly(ctx, [[-7, -6], [-6.2, -10.6], [-1.8, -10.6], [-1, -6]], '#c4574a'); disc(ctx, -4, -11.2, 0.8, DARK); line(ctx, [[-1.6, -8], [0.8, -10]], '#c4574a', 1.1);
      ctx.strokeStyle = DARK; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(-4, -10.6, 3, Math.PI, 0); ctx.stroke(); line(ctx, [[1.4, -11.6], [2.4, -13.6], [1.4, -15.6]], 'rgba(255,244,225,0.6)', 0.8);
      box(ctx, 2.6, -5, 8, 1.2, WOOD); box(ctx, 6, -4, 1.2, 4, WOOD); box(ctx, 3.6, -7.2, 2, 2.2, PALE); box(ctx, 7.6, -7.2, 2, 2.2, '#fff');
    },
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
    // Somebody asleep behind glass.
    ctx => {
      poly(ctx, [[-10, 0], [-8, -3], [8, -3], [10, 0]], IRON); ctx.fillStyle = '#5b5aa0'; ctx.beginPath(); ctx.ellipse(0, -6.4, 10, 4.4, 0, 0, Math.PI * 2); ctx.fill(); glow(ctx, 0, -6.8, 13, '#a9c8ff', 0.55);
      ctx.fillStyle = 'rgba(200,226,255,0.85)'; ctx.beginPath(); ctx.ellipse(0, -7.2, 8.4, 3, 0, 0, Math.PI * 2); ctx.fill(); disc(ctx, -5, -7, 1.5, '#d8a27c'); box(ctx, -3.4, -8, 9, 2, '#e9e4ff');
      line(ctx, [[2, -13], [4, -13], [2, -15.4], [4, -15.4]], '#e9e4ff', 0.7); line(ctx, [[5.4, -17], [8.2, -17], [5.4, -20], [8.2, -20]], '#e9e4ff', 0.8);
    },
    // A blackboard with rain on it, and a stool.
    ctx => {
      line(ctx, [[-8, 0], [-6, -18]], WOOD, 1.1); line(ctx, [[5, 0], [3, -18]], WOOD, 1.1); box(ctx, -9, -17, 15, 10.4, WOOD); box(ctx, -8.2, -16.2, 13.4, 8.8, '#24473f');
      for (const [x, y, r] of [[-3.8, -13.4, 1.4], [-1.8, -14.2, 1.7], [0.4, -13.4, 1.4]]) disc(ctx, x, y, r, '#e8f2ea'); for (const x of [-4, -1.8, 0.4]) line(ctx, [[x, -11.4], [x - 0.8, -9]], '#e8f2ea', 0.6);
      box(ctx, 7.4, -4.6, 4, 1, WOOD); line(ctx, [[8, -4], [7.6, 0]], WOOD, 0.8); line(ctx, [[10.8, -4], [11.2, 0]], WOOD, 0.8);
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
    // The panel, up on a pole, working.
    ctx => {
      line(ctx, [[0, 0], [0, -10]], IRON, 1.6); poly(ctx, [[-9, -9], [6, -7], [9, -19], [-6, -21]], '#2f4a8a'); poly(ctx, [[-9, -9], [6, -7], [9, -19], [-6, -21]], 'rgba(120,170,255,0.25)');
      line(ctx, [[-4, -8.3], [-1, -20.3]], '#ffd98a', 0.5); line(ctx, [[1, -7.7], [4, -19.7]], '#ffd98a', 0.5); line(ctx, [[-7.5, -15], [7.5, -13]], '#ffd98a', 0.5); glow(ctx, 5, -18, 9, '#ffe08a', 0.6);
    },
    // The panel, hung up for a mirror, with a comb on a string.
    ctx => {
      line(ctx, [[-8, 0], [-8, -20]], WOOD, 1.2); line(ctx, [[8, 0], [8, -20]], WOOD, 1.2); line(ctx, [[-9, -20], [9, -20]], WOOD, 1.3); line(ctx, [[-4, -20], [-4, -17.6]], PALE, 0.5); line(ctx, [[4, -20], [4, -17.6]], PALE, 0.5);
      box(ctx, -5.6, -17.6, 11.2, 14, '#a8742c'); const shine = ctx.createLinearGradient(-5, -17, 5, -4); shine.addColorStop(0, '#fff6dc'); shine.addColorStop(0.5, '#c9a45e'); shine.addColorStop(1, '#ffe9b0'); ctx.fillStyle = shine; ctx.fillRect(-4.8, -16.8, 9.6, 12.4);
      disc(ctx, 0.4, -12, 1.8, 'rgba(70,40,20,0.55)'); poly(ctx, [[-2.6, -4.4], [-1.6, -9.6], [2.4, -9.6], [3.4, -4.4]], 'rgba(70,40,20,0.55)'); line(ctx, [[8, -13], [10, -9]], PALE, 0.4); box(ctx, 9.2, -9, 1.8, 2.6, '#c4574a');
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
    // Boxes that came out of boxes.
    ctx => {
      const nest = (x, s, c, lid) => { box(ctx, x, -s, s, s, c); box(ctx, x + s * 0.42, -s, s * 0.16, s, '#f2c46a'); poly(ctx, [[x - 0.6, -s], [x + s * 0.3, -s - lid], [x + s * 0.45, -s - lid + 1], [x + s * 0.2, -s]], c); };
      nest(-11, 9.4, '#8a5aa8', 4.4); nest(-0.8, 6.4, '#5f8fc0', 3.2); nest(6.4, 4.2, '#c4574a', 2.2); glow(ctx, 8.4, -6, 8, LAMP, 0.7); box(ctx, 9.4, -7.6, 1.8, 1.2, '#fff6dc');
    },
    // The box, shut, on the best cushion.
    ctx => {
      poly(ctx, [[-9, 0], [-7, -5], [7, -5], [9, 0]], '#d9cdea'); ctx.fillStyle = '#c4574a'; ctx.beginPath(); ctx.ellipse(0, -5.8, 7.6, 1.8, 0, 0, Math.PI * 2); ctx.fill(); box(ctx, -5, -16, 10, 9.6, '#8a5aa8'); box(ctx, -1, -16, 2, 9.6, '#f2c46a'); box(ctx, -5, -12, 10, 1.6, '#f2c46a');
      poly(ctx, [[0, -16], [-4, -19], [-4, -15.8]], '#f2c46a'); poly(ctx, [[0, -16], [4, -19], [4, -15.8]], '#f2c46a'); line(ctx, [[5, -14], [8, -12]], PALE, 0.4); poly(ctx, [[7.4, -12.6], [10.4, -11.4], [9.4, -8.8], [6.4, -10]], PALE); glow(ctx, 0, -12, 13, '#e6ccff', 0.35);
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
    // A tuning fork as tall as a person, and a spanner.
    ctx => {
      box(ctx, -5, -2.6, 10, 2.6, WOOD); line(ctx, [[0, -2.6], [0, -8]], STEEL, 1.7); ctx.strokeStyle = STEEL; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(-3, -20); ctx.lineTo(-3, -11); ctx.arc(0, -11, 3, Math.PI, 0, true); ctx.lineTo(3, -20); ctx.stroke();
      ctx.strokeStyle = 'rgba(200,220,255,0.6)'; ctx.lineWidth = 0.6; for (const r of [4, 6.4]) for (const s of [0, Math.PI]) { ctx.beginPath(); ctx.arc(s ? -3 : 3, -17, r, s - 0.7, s + 0.7); ctx.stroke(); }
      line(ctx, [[6.4, 0], [9.4, -8]], IRON, 1.3); disc(ctx, 9.6, -8.8, 1.6, IRON); glow(ctx, 0, -16, 12, '#c9d4ff', 0.4);
    },
    // A hammock, slung where the hum is best.
    ctx => {
      line(ctx, [[-10, 0], [-9, -16]], IRON, 1.4); line(ctx, [[10, 0], [9, -16]], IRON, 1.4); ctx.fillStyle = '#c98aa8'; ctx.beginPath(); ctx.moveTo(-9, -13); ctx.quadraticCurveTo(0, -1, 9, -13); ctx.quadraticCurveTo(0, -6, -9, -13); ctx.fill();
      disc(ctx, -4.6, -10, 1.5, '#d8a27c'); poly(ctx, [[-3.4, -9.4], [4.6, -9.6], [3, -7], [-2.6, -6.8]], '#8fa8f0'); lamp(ctx, 9, -17.4, 8); ctx.strokeStyle = 'rgba(200,220,255,0.55)'; ctx.lineWidth = 0.6; for (const y of [-15, -17.6]) { ctx.beginPath(); ctx.moveTo(-5, y); ctx.quadraticCurveTo(-2.5, y - 2, 0, y); ctx.quadraticCurveTo(2.5, y + 2, 5, y); ctx.stroke(); }
    },
  ],
};

// `roads` is { era: which }, by place in the list of an era's four roads.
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
