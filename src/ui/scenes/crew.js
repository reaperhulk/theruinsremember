// The people of the dig. A few of them stand around the ring in every era,
// dressed for it, more as the settlement grows. They swing when the player
// digs, look up at a glimmer or at whatever passes, and throw their arms up when a relic comes free.
import { DAIS, W, disc, glow, line, poly, wrap } from './kit.js';
import { sightAt } from './sights.js';

// How many buildings it takes for each of them to join.
const JOINS = [5, 15, 40, 90, 170, 300];
// Where they stand, nearest the dig first, and how tall the distance makes them.
const SPOTS = [[76, 160, 0.92], [205, 161, 0.95], [97, 169, 1.05], [186, 170, 1.08], [58, 168, 1.02], [224, 169, 1.04]];
// The last of them makes room for a relic on show.
const ASIDE = [243, 167, 1.02];
const spotOf = (i, shown) => (shown && i === SPOTS.length - 1 ? ASIDE : SPOTS[i]);
const SWING = 0.34;
const CHEER = 2;
// How much of a passer-by's crossing everyone watches, before most go back to work.
const LOOKED_AT = 0.35;
// How long each of them stays at the end, in seconds.
const GHOST_TIME = 40;

export const crewSize = buildings => JOINS.filter(n => buildings >= n).length;

const SKIN = ['#e2b28a', '#8a5a3c', '#c98e66', '#f0c9a4', '#a87048', '#6d4430'];
// cloth: one color per person, in turn. legs: null under a robe.
const DRESS = {
  1: { cloth: ['#b5673f', '#5f7a86', '#8d7a56', '#9a5563'], legs: '#2b2430', head: 'hair', tool: 'pick' },
  2: { cloth: ['#5a6b86', '#7c5a3c', '#4f5a4a', '#86503c'], legs: '#241a18', head: 'hardhat', tool: 'hammer' },
  3: { cloth: ['#cfe8e2', '#5aa79a', '#dfe6e8', '#3f7f86'], legs: '#12262c', head: 'visor', tool: 'probe' },
  4: { cloth: ['#e9edf2', '#d6dde6', '#f1ece0', '#ccd8e4'], legs: '#b4bdc9', head: 'helmet', glass: '#f0b84e', tool: 'drill' },
  5: { cloth: ['#e08a4e', '#e9d9b8', '#6fae86', '#d9734c'], legs: '#5a3a34', head: 'helmet', glass: '#8fe0c4', tool: 'pick' },
  6: { cloth: ['#4a4f94', '#74589e', '#3b6a96', '#8a5f8e'], legs: null, head: 'hood', tool: 'staff', light: '#c9c2ff' },
  7: { cloth: ['#d9a441', '#b8642f', '#e6c98a', '#8f4a2c'], legs: null, head: 'sunhat', tool: 'hammer' },
  8: { cloth: ['#d77aa8', '#5f8fd0', '#e2b45c', '#6fbfa0'], legs: null, head: 'delegate', tool: 'staff', light: '#ffd9ec' },
  9: { cloth: ['#8f86d8', '#a59be6', '#7f8ad2', '#b7a9e8'], legs: null, head: 'veil', tool: 'staff', light: '#fff0b8' },
};
const HANDLE = { pick: '#6e5a42', hammer: '#5a4632', probe: '#9fd8d0', drill: '#8a93a0', staff: '#d8cfe6' };
const DELEGATES = ['#8fc7e8', '#a8d88a', '#f0b0c8', '#c9a8ee', '#f2d08a', '#8fd8c8'];

function head(ctx, dress, i, up) {
  const y = -12.2, look = 0.7 - up * 0.3;
  const skin = SKIN[i % SKIN.length];
  if (dress.head === 'helmet') {
    disc(ctx, 0.3, y, 2.7, '#eef2f7');
    ctx.fillStyle = dress.glass;
    ctx.beginPath(); ctx.ellipse(1.1, y - 0.1 - up * 0.6, 1.6, 1.8, 0, 0, Math.PI * 2); ctx.fill();
    disc(ctx, 1.6, y - 0.9 - up * 0.6, 0.45, '#fffdf2');
    return;
  }
  if (dress.head === 'delegate') {
    // They came from everywhere, and it shows.
    const color = DELEGATES[i % DELEGATES.length];
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(0.4, y - 0.2, i % 3 ? 1.9 : 1.6, i % 3 ? 1.9 : 2.7, 0, 0, Math.PI * 2); ctx.fill();
    if (i % 3 === 1) for (const x of [-0.7, 1.3]) { line(ctx, [[x, y - 1.6], [x * 1.7, y - 4]], color, 0.5); disc(ctx, x * 1.7, y - 4, 0.6, color); }
    if (i % 3 === 2) poly(ctx, [[-1.4, y - 0.6], [-4, y - 2.6], [-0.4, y - 1.8]], color);
    disc(ctx, 1.4, y - 0.4 - up * 0.7, 0.45, '#1b1522');
    return;
  }
  if (dress.head === 'veil') {
    ctx.fillStyle = '#ece6ff';
    ctx.beginPath(); ctx.ellipse(0.3, y - 0.6, 1.5, 2.3, 0, 0, Math.PI * 2); ctx.fill();
    return;
  }
  disc(ctx, look, y, 1.9, skin);
  if (dress.head === 'hair') {
    ctx.fillStyle = ['#3a2a24', '#6b4428', '#241d22', '#b08a56', '#7d7a78', '#4a2f24'][i % 6];
    ctx.beginPath(); ctx.arc(look - 0.35, y - 0.3, 2.05, Math.PI * 0.85, Math.PI * 1.9); ctx.fill();
  } else if (dress.head === 'hardhat') {
    ctx.fillStyle = i % 2 ? '#e0a63c' : '#4a4038';
    ctx.beginPath(); ctx.arc(look, y - 0.6, 2.1, Math.PI, 0); ctx.fill();
    ctx.fillRect(look - 2.2, y - 0.9, 5.2, 0.7);
  } else if (dress.head === 'visor') {
    ctx.fillStyle = '#1b3038';
    ctx.beginPath(); ctx.arc(look - 0.3, y - 0.4, 2, Math.PI * 0.8, Math.PI * 1.85); ctx.fill();
    ctx.fillStyle = '#7dffe4'; ctx.fillRect(look, y - 0.7 - up * 0.5, 2, 0.8);
  } else if (dress.head === 'hood') {
    ctx.fillStyle = dress.cloth[i % dress.cloth.length];
    ctx.beginPath(); ctx.arc(look - 0.6, y, 2.5, Math.PI * 0.45, Math.PI * 1.75); ctx.fill();
  } else if (dress.head === 'sunhat') {
    ctx.fillStyle = '#f0d9a0';
    ctx.beginPath(); ctx.ellipse(look, y - 1.1, 4.1, 0.9, -0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(look, y - 1.2, 1.7, Math.PI, 0); ctx.fill();
  }
}

// What is held, from the hand at (x, y), leaning by `angle`.
function tool(ctx, dress, x, y, angle) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  const color = HANDLE[dress.tool];
  if (dress.tool === 'staff') {
    line(ctx, [[0, 6], [0, -8]], color, 0.7);
    glow(ctx, 0, -9, 5, dress.light, 0.6); disc(ctx, 0, -9, 0.9, dress.light);
  } else if (dress.tool === 'probe') {
    line(ctx, [[0, 1], [0, -4]], color, 0.8); glow(ctx, 0, -4.6, 3, '#7dffe4', 0.7); disc(ctx, 0, -4.6, 0.6, '#d8fff6');
  } else if (dress.tool === 'drill') {
    line(ctx, [[0, 1.5], [0, -3.5]], color, 1.7); line(ctx, [[0, -3.5], [0, -6.5]], '#dfe6ee', 0.7);
  } else {
    line(ctx, [[0, 2], [0, -7]], color, 0.8);
    if (dress.tool === 'pick') line(ctx, [[-2.8, -6], [0, -7.4], [2.8, -6]], '#cfc8c0', 1);
    else { ctx.fillStyle = '#a9a4a4'; ctx.fillRect(-1.9, -8.3, 3.8, 2.2); }
  }
  ctx.restore();
}

// Knitted by somebody, one each.
const SCARVES = ['#d8473c', '#3f9a6b', '#e8b440', '#4f86d0', '#c65a94', '#e07a3a'];

// Paper crowns, for the two days of the feast. They go on over anything.
const CROWNS = ['#e8b440', '#d8473c', '#3f9a6b', '#c65a94', '#4f86d0', '#e07a3a'];
const TOPS = { helmet: -14.4, veil: -14.2, sunhat: -14.6, hood: -14.1, hardhat: -14.3 };
function crownOn(ctx, dress, i) {
  const y = TOPS[dress.head] ?? -13.6, x = dress.head === 'helmet' || dress.head === 'veil' ? 0.3 : 0.5;
  poly(ctx, [[x - 2, y + 0.9], [x - 2.3, y - 1.9], [x - 1.1, y - 0.7], [x, y - 2.3], [x + 1.1, y - 0.7], [x + 2.3, y - 1.9], [x + 2, y + 0.9]], CROWNS[i % CROWNS.length]);
}

// pose: swing and cheer run from 0 to 1 and back; up is how far they look up.
function person(ctx, dress, i, x, y, size, t, { swing, cheer, up, empty, scarf, crown, point = 0, facing = x < DAIS.x ? 1 : -1, stride = 0, load }) {
  const lift = cheer * Math.abs(Math.sin(t * 9 + i * 1.7)) * 3 + (stride ? Math.abs(Math.sin(stride)) * 0.5 : 0);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y + 0.3, 3.8 * size, 1 * size, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(x, y - lift * size); ctx.scale(facing * size, size);
  ctx.lineCap = 'round';
  const cloth = dress.cloth[i % dress.cloth.length], staff = dress.tool === 'staff';
  const bend = staff ? 0 : swing * 1.3, breath = Math.sin(t * 1.5 + i * 2) * 0.12;
  if (dress.legs) {
    const step = stride ? Math.sin(stride) * 2.1 : 1.4;
    line(ctx, [[-step, 0], [0, -4.6]], dress.legs, 1.5); line(ctx, [[step, 0], [0.2, -4.6]], dress.legs, 1.5);
    if (dress.head === 'helmet') { ctx.fillStyle = '#8f98a5'; ctx.fillRect(-3.3, -10, 2.2, 5); }
    line(ctx, [[0, -4.6], [bend * 0.6, -9.2 + breath]], cloth, 3.6);
  } else {
    poly(ctx, [[-1.5 + bend * 0.4, -10.4 + breath], [1.6 + bend * 0.4, -10.4 + breath], [3, 0], [-2.8, 0]], cloth);
    poly(ctx, [[0.4 + bend * 0.4, -10.2 + breath], [1.6 + bend * 0.4, -10.4 + breath], [3, 0], [1.2, 0]], 'rgba(255,255,255,0.16)');
  }
  ctx.save(); ctx.translate(bend * 0.8, bend * 0.3 + breath); head(ctx, dress, i, up);
  if (crown) crownOn(ctx, dress, i);
  if (scarf) {
    const color = SCARVES[i % SCARVES.length], blown = Math.sin(t * 2.1 + i * 1.3) * 0.6;
    line(ctx, [[-0.8, -10], [-2.6, -8.4 + blown * 0.4], [-4.2, -7.6 + blown]], color, 1.2);
    line(ctx, [[-1.5, -10], [1.6, -9.8]], color, 1.7);
  }
  ctx.restore();
  // The far arm rises with the near one only to cheer.
  // A staff is lifted; everything else comes down on the stone.
  const reach = staff ? [3.8, -6.4 - swing * 2.6 + breath] : [3.1 + swing * 0.9, -5.9 + swing * 0.5 + breath];
  if (load) {
    // Full to the top, and shining a little.
    glow(ctx, 4.5, -10.4 + breath, 6, '#ffdf9a', 0.6);
    poly(ctx, [[2.2, -9.6 + breath], [4, -11.4 + breath], [5.4, -10.2 + breath], [6.4, -11 + breath], [7.2, -9.6 + breath]], '#ffe2a0');
    ctx.fillStyle = load; ctx.fillRect(1.6, -9.7 + breath, 6, 4.8);
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(1.6, -7.6 + breath, 6, 0.6);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(1.6, -9.7 + breath, 6, 0.8);
  }
  const raised = [reach[0] + (2 - reach[0]) * cheer, reach[1] + (-15 - reach[1]) * cheer];
  // Whoever points puts nothing down to do it, but holds it out of the way.
  const hand = [raised[0] + (5.2 - raised[0]) * point, raised[1] + (-13.4 - raised[1]) * point];
  if (cheer > 0.02) line(ctx, [[-0.8, -9], [-0.8 - 1.8 * cheer, -9 - 5.5 * cheer]], cloth, 1.3);
  if (!empty && point < 0.1) tool(ctx, dress, hand[0], hand[1], (staff ? 0.04 : 0.42 + swing * 1.1) * (1 - cheer));
  line(ctx, [[0.4 + bend * 0.5, -9 + breath], hand], cloth, 1.4);
  ctx.restore();
}

// She comes by every few minutes, once she has been seen here, and mostly watches. When everything has been found, she stays.
// Point at her and she says what she would do next.
const VISITOR = { cloth: ['#928b9c'], legs: null, head: 'hood', tool: 'staff', light: '#ffd98a' };
const VISIT_EVERY = 230, VISIT = 50, VISITOR_AT = [82, 144];

// Which visit this is and how clearly she can be seen, from 0 to 1. The moment
// she is first noticed in an era is a visit of its own.
function visitAt(t, cameAt, calm, stays) {
  const first = t - cameAt < VISIT;
  const into = first ? t - cameAt : wrap(t - 25, VISIT_EVERY);
  return { id: first ? `first ${cameAt}` : Math.floor((t - 25) / VISIT_EVERY), here: calm || stays ? 1 : Math.min(1, into / 3, (VISIT - into) / 3) };
}

// Where she stands in scene units while she is there to be spoken to.
export function visitorAt(t, cameAt, calm, stays) {
  const { id, here } = visitAt(t, cameAt, calm, stays);
  return here > 0.4 ? { id, x: VISITOR_AT[0], y: VISITOR_AT[1] - 7, reach: 9 } : null;
}

function drawVisitor(ctx, t, doing, calm, stays, scarf) {
  const { here } = visitAt(t, doing.cameAt, calm, stays);
  if (here <= 0) return;
  ctx.globalAlpha = here;
  person(ctx, VISITOR, 0, ...VISITOR_AT, 0.8, calm ? 0 : t, { swing: 0, cheer: 0, up: doing.glimmer ? 1 : 0, scarf });
  ctx.globalAlpha = 1;
}

// Those who carry off what is dug up: out past the edge with a full crate, and
// back for another. Nobody walks off the side of the bridge between galaxies.
const CRATES = { 1: '#9a7248', 2: '#96643f', 3: '#3f8f8a', 4: '#a3adbb', 5: '#c58058', 6: '#7f7ad0', 7: '#c88c38', 8: '#b57cc6', 10: '#a08fa8' };
const PACE = 11;

function drawPorters(ctx, t, { era, crew, scarves, crowns }) {
  if (!CRATES[era]) return;
  for (let j = 0; j < crew >> 1; j++) {
    const side = j % 2 ? 1 : -1, from = DAIS.x + side * 44, to = side > 0 ? W + 10 : -10;
    // Out, a while out of sight, back, and a moment to fill the crate.
    const walk = Math.abs(to - from) / PACE, away = 5 + j * 4, round = walk * 2 + away + 3;
    const into = wrap(t + j * 17, round);
    const out = into < walk, back = into - walk - away;
    if (!out && (back < 0 || back > walk)) continue;
    const x = out ? from + (to - from) * into / walk : to + (from - to) * back / walk;
    const near = Math.min(1, Math.abs(x - from) / 5);
    ctx.globalAlpha = era === 10 ? near * 0.6 : near;
    person(ctx, DRESS[ageOf(era, j + 1, t)], j + 2, x, 148 + j, 0.82, t, { swing: 0, cheer: 0, up: 0, empty: true, scarf: scarves, crown: crowns, facing: out ? side : -side, stride: t * 7 + j, load: out ? CRATES[era] : null });
    ctx.globalAlpha = 1;
  }
}

// Who each of them is at this moment: at the end they keep changing.
const ageOf = (era, i, clock) => (era === 10 ? 1 + (i * 2 + Math.floor((clock + i * 11) / GHOST_TIME)) % 9 : era);

// Everyone who can be pointed at, in scene units.
export function crewAt(t, { era, crew, shown }, calm) {
  return SPOTS.slice(0, crew).map((_, i) => {
    const [x, y, size] = spotOf(i, shown);
    return { i, era: ageOf(era, i, calm ? 0 : t), x, y: y - 7 * size, reach: 8 };
  });
}

// Whoever dug here last time, back for a minute between the others and dressed
// as they were, each a little out of step.
const PLACES = [[112, 147, 0.82], [170, 147, 0.82], [40, 160, 0.95], [241, 160, 0.95], [119, 175, 1.12], [163, 175, 1.12], [141, 178, 1.18]];

// They can be pointed at too, and count on from where the present crew ends.
export const lastCrewAt = (t, before) => PLACES.map(([x, y, size], i) => ({ i: SPOTS.length + i, back: true, era: ageOf(before, i, t), x, y: y - 7 * size, reach: 8 }));

export function drawLastCrew(ctx, t, level, before) {
  PLACES.forEach(([x, y, size], i) => {
    const here = Math.max(0, Math.min(1, level * 2 - i / PLACES.length));
    if (!here) return;
    const beat = wrap(t * 0.9 + i * 0.37, 1), swing = beat < 0.45 ? Math.sin(beat / 0.45 * Math.PI) : 0;
    ctx.globalAlpha = here * (0.6 + 0.12 * Math.sin(t * 1.1 + i * 1.9));
    person(ctx, DRESS[ageOf(before, i, t)], i + 1, x, y, size, t, { swing, cheer: 0, up: 0 });
    glow(ctx, x, y - 7, 13, '#cfe4ff', 0.4);
  });
  ctx.globalAlpha = 1;
}

// doing: { digs, hitAt, freedAt, glimmer, cameAt, spoke: { i, at } }
export function drawCrew(ctx, t, { era, crew, visited, whole, vow, scarves, crowns, again, shown }, doing, calm) {
  if (visited) drawVisitor(ctx, t, doing, calm, whole, scarves);
  if (!calm) drawPorters(ctx, t, { era, crew, scarves, crowns });
  const freed = t - doing.freedAt;
  const sight = calm ? null : sightAt(t, era, again);
  for (let i = crew - 1; i >= 0; i--) {
    const [x, y, size] = spotOf(i, shown);
    // They take the digs in turn, two at a time.
    const mine = doing.digs % Math.ceil(crew / 2) === i >> 1;
    const beat = (t - doing.hitAt - (i % 2) * 0.05) / SWING;
    const swing = !calm && vow !== 'silence' && mine && beat > 0 && beat < 1 ? Math.sin(Math.min(1, beat * 1.6) * Math.PI) : 0;
    const cheer = freed >= 0 && freed < CHEER ? Math.min(1, freed * 5, (CHEER - freed) * 3) : 0;
    // Whoever is spoken to raises a hand.
    const greeted = doing.spoke?.i === i ? t - doing.spoke.at : -1;
    const wave = greeted >= 0 && greeted < 1.2 ? Math.min(1, greeted * 6, (1.2 - greeted) * 3) * 0.8 : 0;
    const pose = { swing: cheer || wave ? 0 : swing, cheer: Math.max(cheer, wave), up: doing.glimmer ? 1 : 0, empty: vow === 'bareHands', scarf: scarves, crown: crowns };
    // Something passing turns every head at first, and a few for as long as it
    // lasts. Somebody always points it out to the rest.
    if (sight && !swing && !pose.cheer && (sight.p < LOOKED_AT || i % 3 === 0)) {
      pose.up = 1; pose.facing = sight.x < x ? -1 : 1;
      if (i === 0) pose.point = Math.max(0, Math.min(1, (sight.p - 0.08) * 20, (0.5 - sight.p) * 20));
    }
    const clock = calm ? 0 : t;
    if (era === 10) {
      // At the end they come back from every age, not quite all here, each
      // fading out now and then to return as someone else.
      const left = (clock + i * 11) % GHOST_TIME;
      ctx.globalAlpha = (calm ? 0.7 : 0.62 + 0.14 * Math.sin(t * 0.9 + i * 1.3)) * (calm ? 1 : Math.min(1, left / 1.5, (GHOST_TIME - left) / 1.5));
      person(ctx, DRESS[ageOf(era, i, clock)], i, x, y, size, clock, pose);
      glow(ctx, x, y - 7, 11, '#fff0d0', 0.22);
      ctx.globalAlpha = 1;
    } else person(ctx, DRESS[era], i, x, y, size, clock, pose);
  }
}
