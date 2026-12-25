// The dog and the cat. The dog turns up with the first people and does its
// rounds in front of the ring, which it will not cross. The cat sleeps in it.
import { BOX, drawBox } from './midwinter.js';
import { DAIS, disc, glow, line, mix, poly } from './kit.js';

const TAU = Math.PI * 2;
// Where the dog stops on its rounds, for how long, and whether it lies down.
const ROUNDS = [[130, 173.5, 16], [34, 169, 21, true], [149, 175, 13], [243, 169, 24, true], [168, 173.5, 15]];
const TROT = 15;
const LEGS = ROUNDS.map(([x, y, rest, lies], i) => {
  const [fromX, fromY] = ROUNDS.at(i - 1);
  return { fromX, fromY, x, y, lies, walk: Math.hypot(x - fromX, y - fromY) / TROT, rest };
});
const ROUND = LEGS.reduce((sum, leg) => sum + leg.walk + leg.rest, 0);
// Once the midwinter parcel is open, there is a box.
const catAt = boxed => (boxed ? BOX : CAT);
const CAT = { x: DAIS.x - 16, y: DAIS.y + 11 };
// How long either of them goes on about having been petted.
const PLEASED = 2.4;
// When the dog joins in with a tune, and until when, in seconds after its end.
const HOWL = [0.5, 2.3];
// Another coat each cycle. It may still be the same animal.
const DOGS = [['#b5793f', '#f1dcbd'], ['#3d3635', '#c99a68'], ['#e3d6c2', '#8a5a3c'], ['#8c8f99', '#e6e8ec'], ['#c9652f', '#f8e8d2']];
const CATS = [['#d98a45', '#f4d3a4'], ['#35313a', '#55505c'], ['#a8a4a6', '#dcd8d6'], ['#efe6d8', '#c98f5a']];

// What it has found for itself, one thing on each round, or nothing.
const FINDS = [null, 'stick', null, 'boot', 'bone', null, 'spoon'];
const findNow = t => FINDS[Math.floor((t + 9) / ROUND) % FINDS.length];

// Held in the middle, at 0, 0.
function drawFind(ctx, find) {
  if (find === 'stick') { line(ctx, [[-3.4, 0.3], [3.6, -0.3]], '#a07848', 0.9); line(ctx, [[1.6, -0.1], [2.8, -1.4]], '#a07848', 0.6); }
  else if (find === 'bone') {
    line(ctx, [[-1.7, 0], [1.7, 0]], '#f0e8d6', 0.9);
    for (const x of [-1.9, 1.9]) { disc(ctx, x, -0.5, 0.65, '#f0e8d6'); disc(ctx, x, 0.5, 0.65, '#f0e8d6'); }
  } else if (find === 'boot') { poly(ctx, [[-1, -1.4], [0.8, -1.4], [0.8, 0.5], [2.6, 1], [2.6, 2], [-1, 2]], '#a5764f'); line(ctx, [[-1, 2], [2.6, 2]], '#2b1c16', 0.5); }
  else { line(ctx, [[-2.8, 0], [1.4, 0]], '#c9ced8', 0.6); ctx.fillStyle = '#e3e7ee'; ctx.beginPath(); ctx.ellipse(2.4, 0, 1.4, 0.85, 0, 0, TAU); ctx.fill(); }
}

function dogNow(t) {
  let into = (t + 9) % ROUND;
  for (const leg of LEGS) {
    if (into < leg.walk) {
      const p = into / leg.walk;
      return { x: leg.fromX + (leg.x - leg.fromX) * p, y: leg.fromY + (leg.y - leg.fromY) * p, facing: leg.x > leg.fromX ? 1 : -1, stride: into * 11 };
    }
    into -= leg.walk;
    // It sits first, and only then lies down.
    if (into < leg.rest) return { x: leg.x, y: leg.y, facing: leg.x < DAIS.x ? 1 : -1, lies: leg.lies && into > 4 && into < leg.rest - 1 };
    into -= leg.rest;
  }
  return { x: LEGS[0].x, y: LEGS[0].y, facing: 1 };
}

// Whoever is here to be petted, in scene units.
export function animalsAt(t, { animals, scarves }, calm) {
  if (!animals) return [];
  const dog = dogNow(calm ? 0 : t);
  return [{ who: 'dog', x: dog.x, y: dog.y - 4, reach: 7.5, find: calm ? null : findNow(t) }, { who: 'cat', x: catAt(scarves).x, y: catAt(scarves).y - 2, reach: 7, find: scarves ? 'box' : null }];
}

// A bowl of glass, where there is nothing to breathe.
function bowl(ctx, x, y, r) {
  disc(ctx, x, y, r, 'rgba(205,232,255,0.26)');
  ctx.strokeStyle = 'rgba(232,245,255,0.85)'; ctx.lineWidth = 0.35;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  line(ctx, [[x - r * 0.55, y - r * 0.3], [x - r * 0.2, y - r * 0.65]], '#ffffff', 0.4);
}

function heart(ctx, x, y, size, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ff8fa3';
  ctx.beginPath(); ctx.moveTo(x, y + size);
  ctx.bezierCurveTo(x - size * 1.7, y - size * 0.2, x - size * 0.8, y - size * 1.2, x, y - size * 0.35);
  ctx.bezierCurveTo(x + size * 0.8, y - size * 1.2, x + size * 1.7, y - size * 0.2, x, y + size);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawDog(ctx, t, { coat, airless, scarf, pleased, sinceDig, sinceTune }) {
  const { x, y, facing, stride, lies } = dogNow(t);
  const howls = sinceTune > HOWL[0] && sinceTune < HOWL[1];
  const [fur, pale] = DOGS[coat % DOGS.length];
  const happy = pleased >= 0 && pleased < PLEASED, down = lies && !happy && !howls;
  const wag = Math.sin(t * (happy ? 26 : stride ? 12 : 5)) * (happy ? 1.5 : down ? 0.2 : 0.8);
  // It does not know what everybody is digging for, but it can dig.
  const digs = !lies && !stride && !happy && !howls && sinceDig < 0.7;
  const hop = happy ? Math.abs(Math.sin(pleased * 8)) * 1.6 * Math.max(0, 1 - pleased / 1.4) : 0;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 0.2, 5, 1, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(x, y - hop); ctx.scale(facing, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  let headX = 4.4, headY = -7;
  if (digs) for (let i = 0; i < 5; i++) {
    const life = (t * 2.6 + i / 5) % 1;
    disc(ctx, -3 - life * 5 - i % 3, -0.6 - Math.sin(life * Math.PI) * (2.4 + i % 2 * 1.6), 0.5 + (i % 2) * 0.25, '#a98a66');
  }
  if (down) {
    const breath = Math.sin(t * 1.4) * 0.18;
    line(ctx, [[-4.4, -1.2], [-6.4, -0.7], [-7, -1.4 + wag]], fur, 1.1);
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(-0.8, -2, 4.6, 2.1 + breath, 0, 0, TAU); ctx.fill();
    line(ctx, [[2, -0.6], [5.6, -0.5]], pale, 1.2);
    headX = 4.6; headY = -2.3 + breath * 0.5;
  } else if (digs) {
    // Tail up, nose down, both paws going.
    line(ctx, [[-2.6, -3.8], [-2.8, 0]], pale, 1.2); line(ctx, [[-1.8, -3.8], [-1.6, 0]], fur, 1.2);
    line(ctx, [[-3.6, -6], [-5, -8.4 + wag], [-4.6, -9.8 + wag]], fur, 1.1);
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(-0.2, -4.4, 4.3, 1.9, 0.32, 0, TAU); ctx.fill();
    for (const [phase, color] of [[0, fur], [Math.PI, pale]]) { const paw = Math.sin(t * 24 + phase); line(ctx, [[2.6, -2.9], [3.6 + paw * 1.3, -0.3 - Math.max(0, paw) * 0.8]], color, 1.1); }
    headX = 4.6; headY = -3.6 + Math.sin(t * 12) * 0.25;
  } else if (stride) {
    for (const [at, phase] of [[-2.9, 0], [2.3, Math.PI], [-2.1, Math.PI], [3, 0]]) line(ctx, [[at, -3.4], [at + Math.sin(stride + phase) * 1.4, 0]], phase ? fur : pale, 1.1);
    line(ctx, [[-3.6, -5], [-5.4, -6.8], [-6 + wag * 0.4, -8.2]], fur, 1.1);
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(0, -4.5 + Math.sin(stride * 2) * 0.15, 4.3, 1.9, -0.05, 0, TAU); ctx.fill();
    line(ctx, [[2.8, -5.2], [4, -6.6]], fur, 2.2);
  } else {
    // Sitting, back straight, on best behaviour.
    line(ctx, [[-3, -0.9], [-5.2, -1.2], [-6.2, -2.4 + wag]], fur, 1.1);
    poly(ctx, [[-3.8, 0], [-3.6, -2.6], [0.4, -6.9], [2.9, -6.8], [2.8, 0]], fur);
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(-1.9, -1.8, 2.6, 1.9, 0, 0, TAU); ctx.fill();
    line(ctx, [[2, -4], [2.3, -0.4]], pale, 1.3); poly(ctx, [[1.8, -6.4], [3.4, -6], [2.9, -3], [1.9, -3.4]], pale);
    headX = 3; headY = -8.3;
  }
  // Nose to the sky, and holding the note.
  if (howls) { const lift = Math.min(1, (sinceTune - HOWL[0]) * 5, (HOWL[1] - sinceTune) * 5); ctx.translate(headX, headY); ctx.rotate(-0.95 * lift + Math.sin(t * 9) * 0.03); ctx.translate(-headX, -headY); }
  // Ears down, nose forward.
  ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(headX, headY, 2, 1.8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = pale; ctx.beginPath(); ctx.ellipse(headX + 1.9, headY + 0.6, 1.5, 0.95, 0.1, 0, TAU); ctx.fill();
  disc(ctx, headX + 3.2, headY + 0.3, 0.5, '#1c1518');
  if (down && Math.sin(t * 0.7) < 0.8) line(ctx, [[headX + 0.5, headY - 0.3], [headX + 1.2, headY - 0.2]], '#1c1518', 0.35);
  else disc(ctx, headX + 0.9, headY - 0.4, 0.4, '#1c1518');
  if (howls) line(ctx, [[headX + 1.6, headY + 1.7], [headX + 2.9, headY + 1.9]], fur, 0.9);
  if (happy) line(ctx, [[headX + 2, headY + 1.3], [headX + 2.2, headY + 2.6]], '#ef8a94', 0.9);
  poly(ctx, [[headX - 1.7, headY - 1.4], [headX - 0.1, headY - 1.7], [headX - 0.7, headY + 1.6], [headX - 2, headY + 1.2]], coat % DOGS.length === 2 ? pale : mix(fur, '#20130c', 0.28));
  if (scarf) line(ctx, [[headX - 1.4, headY + 1.9], [headX + 0.8, headY + 2.1]], '#d8473c', 1.2);
  if (airless) bowl(ctx, headX + 0.5, headY, 4);
  // It trots with what it found, and puts it down to sit by it.
  const find = findNow(t);
  if (find) {
    ctx.save();
    if (stride) ctx.translate(headX + 2.3, headY + 1.6 + Math.sin(stride * 2) * 0.15);
    else ctx.translate(8, find === 'boot' ? -1.7 : -0.5);
    drawFind(ctx, find); ctx.restore();
  }
  ctx.restore();
  if (happy) heart(ctx, x + facing * 3 + Math.sin(pleased * 3), y - 13 - pleased * 4, 1.5, Math.min(1, pleased * 5, (PLEASED - pleased) * 2));
}

function drawCat(ctx, t, { coat, airless, pleased, glimmer, scarf }) {
  const at = catAt(scarf);
  const [fur, pale] = CATS[coat % CATS.length];
  const petted = pleased >= 0 && pleased < PLEASED;
  // It would not get up for much, but it will watch a light.
  const awake = petted || glimmer;
  const breath = Math.sin(t * 1.1) * 0.16;
  if (scarf) drawBox(ctx, false);
  ctx.save(); ctx.translate(at.x, at.y); ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(0, 0.3, 4.6, 1, 0, 0, TAU); ctx.fill();
  // A loaf, and a tail around it that has thoughts of its own.
  ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(0, -1.8, 4, 2 + breath, 0, 0, TAU); ctx.fill();
  for (const at of [-1.6, -0.2, 1.2]) line(ctx, [[at, -3.6 - breath], [at + 0.3, -2.7]], pale, 0.45);
  const flick = awake ? Math.sin(t * 7) * 0.9 : Math.max(0, Math.sin(t * 0.9) - 0.86) * 7;
  line(ctx, [[3.4, -0.8], [1.4, 0.1], [-1.2, 0.1], [-2.6, -0.3 - flick]], pale, 0.95);
  const y = awake ? -4.4 : -2.4;
  disc(ctx, -3.2, y, 1.6, fur);
  poly(ctx, [[-4.6, y - 0.8], [-4.4, y - 2.5], [-3.3, y - 1.4]], fur); poly(ctx, [[-3.1, y - 1.4], [-2, y - 2.5], [-1.8, y - 0.8]], fur);
  // One eye is enough for most things.
  line(ctx, [[-4.2, y], [-3.6, y + 0.1]], '#1c1518', 0.35);
  if (awake) disc(ctx, -2.5, y, 0.42, '#d7f08a'); else line(ctx, [[-2.8, y + 0.1], [-2.2, y]], '#1c1518', 0.35);
  if (airless) bowl(ctx, -3.1, y - 0.2, 3.1);
  ctx.restore();
  if (scarf) drawBox(ctx, true);
  if (petted && pleased > 0.7) heart(ctx, at.x - 2, at.y - 9 - pleased * 1.5, 0.95, Math.min(1, (pleased - 0.7) * 3, (PLEASED - pleased) * 2));
}

const isAirless = era => era === 4 || era === 5;

// The cat lies in the ring, so it goes under people's feet; the dog goes before them.
export function drawAnimal(ctx, who, t, { era, animals, coat, scarves }, doing, calm) {
  if (!animals) return;
  const how = { coat, airless: isAirless(era), scarf: scarves, glimmer: doing.glimmer, sinceDig: calm ? Infinity : t - doing.hitAt, sinceTune: calm ? Infinity : t - (doing.tuned ?? -Infinity), pleased: !calm && doing.petted?.who === who ? t - doing.petted.at : -1 };
  if (era === 10) glow(ctx, who === 'cat' ? catAt(scarves).x : dogNow(calm ? 0 : t).x, who === 'cat' ? catAt(scarves).y : dogNow(calm ? 0 : t).y - 3, 9, '#fff0d0', 0.2);
  (who === 'cat' ? drawCat : drawDog)(ctx, calm ? 0 : t, how);
}
