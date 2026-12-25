// Each scene is { cap, back, front, live }: two layers painted once whenever
// what they show changes, and the moving parts drawn over them every frame.
// They are given how many of the era's two buildings you own (a and b), up to
// the most the scene has room for.
import { BUILDINGS } from '../../game/data.js';
import { CHAPTERS } from '../../game/lore.js';
import { H, SKY_CUT, W } from './kit.js';
import { animalsAt, drawAnimal } from './animals.js';
import { crewAt, crewSize, drawCrew, lastCrewAt, visitorAt } from './crew.js';
import { galactic, intergalactic, multiverse } from './beyond.js';
import { digital, industry, planetfall } from './ground.js';
import { drawFireworks, drawMidwinter, drawParcel, isFeast, isMidwinter, isNewYear, midwinterOf, parcelAt } from './midwinter.js';
import { drawRemnants, remnantsReady } from './remnants.js';
import { drawRoadside } from './roadside.js';
import { drawShown, shownAt } from '../relicDig.js';
import { drawStones, stoneAt } from './stones.js';
import { FESTIVALS, festivalOf } from './seasons.js';
import { drawSight, sightAt } from './sights.js';
import { VEILS, drawVowed } from './vowed.js';
import { drawWeather } from './weather.js';
import { dyson, interstellar, orbit, solar } from './space.js';

const SCENES = { 1: planetfall, 2: industry, 3: digital, 4: orbit, 5: solar, 6: interstellar, 7: dyson, 8: galactic, 9: intergalactic, 10: multiverse };
// How long something just built glows for, in seconds.
const NEW_GLOW = 1.4;
// Layers are painted a little larger than the view so they can slide.
const BLEED = 1.035;
// The light each later cycle is lived in: the same place, on another kind of
// day. The first is always as the era was painted.
const LIGHTS = [null, '#ff7d6b', '#4a86ff', '#ffc53d', '#b45cff', '#2fe0b0'];
const lightOf = cycles => (cycles ? LIGHTS[1 + (cycles - 1) % (LIGHTS.length - 1)] : null);
// Nothing dug, nothing found: how the crew stands unless told otherwise.
const AT_REST = { digs: 0, hitAt: -Infinity, freedAt: -Infinity, glimmer: false };

// `era` is the one on show: the present, unless an older place is being visited.
export function sceneCounts(state, era = state.era) {
  const [first, second] = BUILDINGS.filter(b => b.era === era);
  const cap = SCENES[era].cap;
  // The newest things the last cycle built are the ones worth finding again,
  // for anyone who has not vowed to forget them.
  const past = state.vow === 'amnesia' ? [] : BUILDINGS.filter(b => state.last?.buildings[b.id]).slice(-3).reverse().map(b => b.id);
  const everyone = crewSize(Object.values(state.buildings).reduce((sum, n) => sum + n, 0));
  const crew = state.vow === 'scarcity' ? Math.min(2, everyone) : everyone;
  // Whoever is here at midwinter finds a parcel, and wears what was in it.
  const year = midwinterOf();
  return { past, era, crew, animals: everyone > 0, coat: state.cycles, before: state.strata.at(-1)?.era ?? 1, parcel: year && crew > 0 && state.parcel < year, scarves: year && state.parcel === year, crowns: isFeast(), light: lightOf(state.cycles), roads: state.roads, roadside: `${state.roads[era - 1]}${state.roads[era]}`, vow: state.vow, again: state.cycles > 0, whole: state.whole, shown: state.shown, visited: state.visitor >= era || state.highestEra > era, a: Math.min(cap[0], state.buildings[first.id] || 0), b: Math.min(cap[1], state.buildings[second.id] || 0) };
}

export function createSceneRenderer() {
  const layers = { back: null, front: null, key: '' };
  const midwinter = isMidwinter(), newYear = isNewYear(), drawFestival = FESTIVALS[festivalOf()];
  // What the last repaint added, as light: the two paintings' difference.
  const fresh = { canvas: null, at: -Infinity };
  let shape = null;
  const paint = (canvas, width, height, scale, light, draw) => {
    canvas ??= document.createElement('canvas');
    canvas.width = Math.ceil(width * BLEED); canvas.height = Math.ceil(height * BLEED);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) * SKY_CUT);
    draw(ctx);
    if (light) {
      // Colors turn, light and dark stay, and what was empty stays empty.
      shape ??= document.createElement('canvas');
      shape.width = canvas.width; shape.height = canvas.height;
      shape.getContext('2d').drawImage(canvas, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const wash = (mode, alpha) => { ctx.globalCompositeOperation = mode; ctx.globalAlpha = alpha; ctx.fillStyle = light; ctx.fillRect(0, 0, canvas.width, canvas.height); };
      wash('color', 0.28); wash('soft-light', 0.28);
      ctx.globalCompositeOperation = 'destination-in'; ctx.globalAlpha = 1;
      ctx.drawImage(shape, 0, 0);
    }
    return canvas;
  };
  return function drawScene(ctx, width, height, t, counts, pointer, calm = false, doing = AT_REST) {
    const scene = SCENES[counts.era];
    // Cover the view: scale the logical space to fill it and crop the rest.
    const scale = Math.max(width / W, height / H) * BLEED;
    const key = `${width}x${height}:${counts.era}:${counts.light}`;
    const frontKey = `${key}:${counts.a}:${counts.b}:${counts.past}:${counts.roadside}:${remnantsReady(counts.past, counts.era)}`;
    if (layers.key !== key) layers.back = paint(layers.back, width, height, scale, counts.light, c => scene.back(c));
    if (layers.frontKey !== frontKey) {
      const grown = !calm && layers.key === key && counts.a + counts.b > layers.built;
      if (grown) {
        fresh.canvas ??= document.createElement('canvas');
        fresh.canvas.width = layers.front.width; fresh.canvas.height = layers.front.height;
        fresh.canvas.getContext('2d').drawImage(layers.front, 0, 0);
      }
      layers.front = paint(layers.front, width, height, scale, counts.light, c => { scene.front(c, counts); drawRemnants(c, counts.past, counts.era); drawRoadside(c, counts.roads, counts.era); });
      if (grown) {
        const c = fresh.canvas.getContext('2d');
        c.globalCompositeOperation = 'difference';
        c.drawImage(layers.front, 0, 0);
      }
      fresh.at = grown ? t : -Infinity;
      layers.built = counts.a + counts.b;
    }
    layers.key = key; layers.frontKey = frontKey;
    const place = depth => [
      (width - layers.back.width) / 2 - pointer.x * width * (BLEED - 1) * depth,
      (height - layers.back.height) / 2 - pointer.y * height * (BLEED - 1) * depth,
    ];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(layers.back, ...place(0.25));
    live(ctx, width, height, scale, place(0.25), layers.back);
    scene.liveBack?.(ctx, t, counts);
    if (newYear && !calm) drawFireworks(ctx, t);
    drawSight(ctx, t, counts.era, counts.again, calm);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(layers.front, ...place(0.9));
    const age = (t - fresh.at) / NEW_GLOW;
    if (age >= 0 && age < 1) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - age) ** 2;
      ctx.drawImage(fresh.canvas, ...place(0.9));
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    live(ctx, width, height, scale, place(0.9), layers.front);
    scene.live(ctx, t, counts);
    drawStones(ctx, t, doing.ringing ?? {}, doing.tuned ?? -Infinity, CHAPTERS[counts.era].color, calm);
    const vowed = () => drawVowed(ctx, t, counts.vow, crewAt(t, counts, calm), doing.left, calm);
    // What lies on the ground goes under people's feet.
    if (counts.vow && !VEILS.has(counts.vow)) vowed();
    drawFestival?.(ctx, t, counts.era, calm);
    // In the ring it lies under people's feet, and in a box before them.
    if (!counts.scarves) drawAnimal(ctx, 'cat', t, counts, doing, calm);
    drawCrew(ctx, t, counts, doing, calm);
    if (counts.scarves) drawAnimal(ctx, 'cat', t, counts, doing, calm);
    if (counts.parcel) drawParcel(ctx, t, calm);
    if (counts.shown) drawShown(ctx, t, counts.shown, calm);
    drawAnimal(ctx, 'dog', t, counts, doing, calm);
    if (VEILS.has(counts.vow)) vowed();
    if (!calm) drawWeather(ctx, t, counts.era);
    if (midwinter) drawMidwinter(ctx, t, counts.era, calm);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  };
}

// Where the passer-by or the visitor appears in a view of this size, and how near counts.
export const sightInView = (width, height, t, era, again, calm) => inView(width, height, sightAt(t, era, again, calm));
export const visitorInView = (width, height, t, cameAt, calm, stays) => inView(width, height, visitorAt(t, cameAt, calm, stays));
export const animalsInView = (width, height, t, counts, calm) => animalsAt(t, counts, calm).map(animal => inView(width, height, animal));
// Which of the standing stones is under a point in the view, if any.
export function stoneInView(width, height, x, y) {
  const scale = Math.max(width / W, height / H) * BLEED;
  return stoneAt((x - width / 2) / scale + W / 2, (y - height / 2 - (height * BLEED - H * scale) * (SKY_CUT - 0.5)) / scale + H / 2);
}
export const shownInView = (width, height) => inView(width, height, shownAt());
export const parcelInView = (width, height) => inView(width, height, parcelAt());
// `back`: the last civilization's people are here as well.
export const crewInView = (width, height, t, counts, calm, back) => [...crewAt(t, counts, calm), ...(back ? lastCrewAt(t, counts.before) : [])].map(someone => inView(width, height, someone));

// Nothing asks for a steadier hand than this, in CSS pixels.
const FINGER = 22;
function inView(width, height, sight) {
  if (!sight) return null;
  const scale = Math.max(width / W, height / H) * BLEED;
  return { ...sight, x: width / 2 + (sight.x - W / 2) * scale, y: height / 2 + (sight.y - H / 2) * scale + (height * BLEED - H * scale) * (SKY_CUT - 0.5), reach: Math.max(FINGER, sight.reach * scale) };
}

function live(ctx, width, height, scale, [x, y], layer) {
  ctx.setTransform(scale, 0, 0, scale, x + (layer.width - W * scale) / 2, y + (layer.height - H * scale) * SKY_CUT);
}
