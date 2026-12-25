// What the last cycle built, standing half buried beside the dais. Each is the
// building's own drawing, worn down to the color of the era's stone.
import { CHAPTERS } from '../../game/lore.js';
import { ART } from '../iconArt.js';
import { mix } from './kit.js';

// Center, ground line, size and lean, nearest first.
const PLACES = [[33, 158, 30, -0.16], [247, 160, 32, 0.13], [92, 131, 15, 0.2]];
const drawings = new Map();

// Drawings load on their own time; `isReady` turns true once all of them have.
function drawing(id, era) {
  const key = `${id}:${era}`;
  if (!drawings.has(key)) {
    const stone = mix(CHAPTERS[era].color, '#4b4750', 0.45);
    const tones = { m: stone, d: mix(stone, '#15131b', 0.6), l: mix(stone, '#fff3e0', 0.22), g: mix(stone, '#15131b', 0.35), n: '#15131b' };
    const fills = Object.entries(tones).map(([name, color]) => `.${name}{fill:${color}}.${name}s,.${name}s2{fill:none;stroke:${color};stroke-width:2;stroke-linecap:round}`).join('');
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 32 32"><style>${fills}.m2,.l2{fill:${tones.l};fill-opacity:.5}.s{fill:none}</style>${ART[id]}</svg>`)}`;
    drawings.set(key, image);
  }
  return drawings.get(key);
}

const loaded = image => image.complete && image.naturalWidth > 0;

export function remnantsReady(ids, era) {
  return ids.every(id => loaded(drawing(id, era)));
}

export function drawRemnants(ctx, ids, era) {
  const dust = mix(CHAPTERS[era].color, '#1b1720', 0.66);
  for (const [i, id] of ids.entries()) {
    const image = drawing(id, era);
    if (!loaded(image)) continue;
    const [x, ground, size, lean] = PLACES[i];
    ctx.save();
    // Everything below the ground line is still buried.
    ctx.beginPath(); ctx.rect(x - size, ground - size * 1.5, size * 2, size * 1.5); ctx.clip();
    ctx.translate(x, ground - size * 0.32); ctx.rotate(lean);
    ctx.globalAlpha = 0.92;
    ctx.drawImage(image, -size / 2, -size / 2, size, size);
    ctx.restore();
    ctx.fillStyle = dust;
    ctx.beginPath();
    ctx.moveTo(x - size * 0.72, ground + 1.5);
    ctx.quadraticCurveTo(x - size * 0.3, ground - size * 0.2, x + size * 0.05, ground - size * 0.05);
    ctx.quadraticCurveTo(x + size * 0.35, ground - size * 0.17, x + size * 0.75, ground + 1.5);
    ctx.quadraticCurveTo(x, ground + size * 0.12, x - size * 0.72, ground + 1.5);
    ctx.fill();
  }
}
