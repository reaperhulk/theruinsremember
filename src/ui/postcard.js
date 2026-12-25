// A picture of the ruins to keep: the scene as it stands, on a card, with a
// line of the story under it.
import { ERA_NAMES } from '../game/data.js';
import { CHAPTERS } from '../game/lore.js';
import { formatAmount } from './format.js';
import { createSceneRenderer, sceneCounts } from './scenes/index.js';

const CARD = { width: 1600, height: 1200, edge: 56, picture: 930 };
const PAPER = '#f3ead8';
const INK = '#3a3230';
const SERIF = "Georgia, 'Times New Roman', serif";

export function paintPostcard(state, era, t = performance.now() / 1000) {
  const { width, height, edge, picture } = CARD;
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, width, height);

  const scene = document.createElement('canvas');
  scene.width = width - edge * 2; scene.height = picture;
  createSceneRenderer()(scene.getContext('2d'), scene.width, scene.height, t, sceneCounts(state, era), { x: 0, y: 0 });
  ctx.drawImage(scene, edge, edge);
  ctx.strokeStyle = 'rgba(58,50,48,0.35)'; ctx.lineWidth = 2;
  ctx.strokeRect(edge, edge, scene.width, picture);

  const chapter = CHAPTERS[era];
  const top = edge + picture;
  ctx.fillStyle = INK; ctx.textBaseline = 'alphabetic';
  ctx.font = `52px ${SERIF}`; ctx.fillText(chapter.title, edge, top + 84, 960);
  ctx.font = `italic 30px ${SERIF}`; ctx.fillStyle = 'rgba(58,50,48,0.8)'; ctx.fillText(chapter.discovery, edge, top + 140, 1040);
  ctx.textAlign = 'right'; ctx.font = `28px ${SERIF}`;
  ctx.fillText(`Era ${era} · ${ERA_NAMES[era]}`, width - edge, top + 76, 400);
  ctx.fillText(`Cycle ${state.cycles + 1} · ${formatAmount(state.totalEarned)} salvage`, width - edge, top + 114, 400);
  ctx.fillText('The Ruins Remember', width - edge, top + 152, 400);
  return canvas;
}

// Phones hand it to the share sheet, which can also save it; elsewhere it downloads.
export function savePostcard(state, era) {
  paintPostcard(state, era).toBlob(async blob => {
    if (!blob) return;
    const name = `the-ruins-remember-${ERA_NAMES[era].toLowerCase().replace(/\s+/g, '-')}.png`;
    const files = [new File([blob], name, { type: 'image/png' })];
    if (window.matchMedia('(hover: none)').matches && navigator.canShare?.({ files })) {
      try { await navigator.share({ files }); return; } catch (error) { if (error.name === 'AbortError') return; /* otherwise download it */ }
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }, 'image/png');
}
