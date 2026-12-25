// The four old stones around the ring, which ring when they are struck. After
// a pause the place plays its tune (`game/tunes.js`), one stone at a time, for
// whoever would like to play it back.
import { TUNES, pitch } from '../../game/tunes.js';
import { COLUMNS, DAIS, TAU, glow, rgba } from './kit.js';

// How long a stone goes on glowing, in seconds.
const RINGS = 1.1;
// How long the ring waits before it answers, and between its notes, in milliseconds.
const PAUSE = 1300, BEAT = 430;
// How far to either side of a stone still counts as striking it.
const HALF_WIDTH = 11;

// `onNote(stone, answer)` sounds one; `onTune()` is called when all of it has
// been played back.
export function createStones({ onNote, onTune }) {
  let played = [], struck = 0, timers = [];
  const hush = () => { timers.forEach(clearTimeout); timers = []; };
  const later = (run, wait) => timers.push(setTimeout(run, wait));
  const play = era => TUNES[era].notes.forEach((note, i) => later(() => onNote(note, true), i * BEAT));
  return {
    // Hummed by themselves, unless somebody is in the middle of striking them.
    recall(era) { if (!struck) { hush(); play(era); } },
    strike(stone, era, known) {
      const { notes } = TUNES[era];
      hush();
      onNote(stone, false);
      struck++;
      played = [...played, stone].slice(-notes.length);
      if (played.join() === notes.join()) {
        played = []; struck = 0;
        later(onTune, 500);
        return;
      }
      later(() => {
        // Somebody hammering away at one spot is digging, not asking.
        const asked = struck <= notes.length * 2;
        played = []; struck = 0;
        if (asked && !known) play(era);
      }, PAUSE);
    },
    hush() { hush(); played = []; struck = 0; },
  };
}

// Which stone is at a place in scene units, if any.
export function stoneAt(x, y) {
  const near = COLUMNS.map(([at, base, height], i) => ({ i, off: Math.abs(x - at), inside: Math.abs(x - at) <= HALF_WIDTH && y <= base + 3 && y >= base - height - 6 }));
  return near.filter(stone => stone.inside).sort((a, b) => a.off - b.off)[0]?.i ?? null;
}

// `ringing` holds when each stone was last struck; `tuned`, when the tune was played.
export function drawStones(ctx, t, ringing, tuned, color, calm) {
  COLUMNS.forEach(([x, base, height, lean], i) => {
    const age = t - Math.max(ringing[i] ?? -Infinity, tuned + (i % 4) * 0.12);
    if (!(age >= 0 && age < RINGS)) return;
    const strength = (1 - age / RINGS) ** 1.6;
    ctx.save();
    ctx.translate(x, base); ctx.rotate(lean);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rgba(color, 0.5 * strength);
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-5.5, -height + 3); ctx.lineTo(-2.4, -height); ctx.lineTo(0.6, -height + 4.5); ctx.lineTo(5.5, -height + 1.5); ctx.lineTo(6, 0); ctx.closePath(); ctx.fill();
    glow(ctx, 0, -height * 0.55, 13 + height * 0.35, color, 0.6 * strength);
    if (!calm) {
      ctx.strokeStyle = rgba('#fff4d8', 0.55 * strength); ctx.lineWidth = 0.6;
      for (const lag of [0, 0.22]) {
        const reach = (age - lag) * (26 - pitch(i) * 3);
        if (reach <= 0) continue;
        ctx.beginPath(); ctx.ellipse(0, -height * 0.7, 7 + reach, (7 + reach) * 0.6, 0, 0, TAU); ctx.stroke();
      }
    }
    ctx.restore();
  });
  // The ring itself joins in once it has heard all of it.
  const age = t - tuned;
  if (age >= 0 && age < 2.4) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const strength = Math.min(1, age * 4) * (1 - age / 2.4);
    glow(ctx, DAIS.x, DAIS.y, 78, color, 0.55 * strength, 0.24);
    ctx.strokeStyle = rgba('#fff4d8', 0.7 * strength); ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.ellipse(DAIS.x, DAIS.y - 2, 46, 8.5, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }
}
