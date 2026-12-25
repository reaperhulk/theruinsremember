import { useState } from 'react';
import { DEPTH, MEMORY_UPGRADES, MEMORY_UPGRADE_BY_ID } from '../game/data.js';
import { getAvailableMemories, getDepthCost, isMemoryUpgradeAvailable } from '../game/engine.js';
import { formatAmount } from './format.js';

// The lessons as stars, on a 400×330 sky. Cheap ones sit low; lines join each
// to the one it grew from, and a few more finish the shapes.
const STARS = {
  patientRuins: [42, 284], ruinsWait: [30, 196], nothingIsLost: [58, 108],
  starterKit: [112, 304], headStart: [122, 232], inheritance: [104, 158],
  rememberedHands: [198, 296], deepMemory: [198, 214], deeperMemory: [196, 122],
  echoSense: [276, 304], lingeringEcho: [272, 224],
  ancestralDiscount: [360, 288], rememberedBlueprints: [340, 222], thePattern: [370, 152],
  resonance: [286, 128], unbrokenChain: [130, 58], depth: [262, 46],
};
const LINES = [
  ...MEMORY_UPGRADES.filter(u => u.requires).map(u => [u.requires, u.id]), [DEPTH.requires, 'depth'],
  ['starterKit', 'headStart'], ['rememberedHands', 'deepMemory'], ['ancestralDiscount', 'rememberedBlueprints'], ['rememberedBlueprints', 'thePattern'],
  ['deeperMemory', 'unbrokenChain'], ['unbrokenChain', 'depth'],
];
// Faint stars that mean nothing. Probably.
const DUST = Array.from({ length: 70 }, (_, i) => [(i * 137.5) % 400, (i * 73.7 + (i % 7) * 31) % 330, 0.4 + (i * 17 % 10) / 12]);

function describe(state, id) {
  const memories = getAvailableMemories(state);
  if (id === 'depth') {
    const cost = getDepthCost(state.depth);
    const known = !!state.memoryUpgrades[DEPTH.requires];
    return {
      name: `${DEPTH.name}${state.depth ? ` · level ${state.depth}` : ''}`, cost, known, needs: MEMORY_UPGRADE_BY_ID[DEPTH.requires].name,
      text: `All production +${Math.round((DEPTH.bonus - 1) * 100)}% for each level (now ×${(DEPTH.bonus ** state.depth).toFixed(2)}). It has no end.`,
      owned: false, begun: state.depth > 0, affordable: known && memories >= cost,
    };
  }
  const lesson = MEMORY_UPGRADE_BY_ID[id];
  const known = isMemoryUpgradeAvailable(state, id);
  const owned = !!state.memoryUpgrades[id];
  return {
    name: lesson.name, text: lesson.description, cost: lesson.cost, owned, begun: owned,
    known: owned || !lesson.requires || !!state.memoryUpgrades[lesson.requires], needs: MEMORY_UPGRADE_BY_ID[lesson.requires]?.name,
    affordable: !owned && known && memories >= lesson.cost,
  };
}

const ORDER = [...MEMORY_UPGRADES.map(u => u.id), 'depth'];

export function Lessons({ state, onBuy, onBuyDepth }) {
  const [picked, setPicked] = useState(null);
  const lessons = Object.fromEntries(ORDER.map(id => [id, describe(state, id)]));
  const learned = MEMORY_UPGRADES.filter(u => lessons[u.id].owned).length;
  // Until one is picked, point at the next lesson worth having.
  const shown = picked ?? ORDER.find(id => lessons[id].affordable) ?? ORDER.find(id => !lessons[id].owned && lessons[id].known) ?? 'depth';
  const lesson = lessons[shown];
  return (
    <>
      <h3>Lessons <small className="muted">{learned} of {MEMORY_UPGRADES.length} learned</small></h3>
      <div className="constellation">
        <svg viewBox="0 0 400 330" aria-hidden="true">
          {DUST.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} className="dust" />)}
          {LINES.map(([from, to]) => (
            <line key={`${from}-${to}`} x1={STARS[from][0]} y1={STARS[from][1]} x2={STARS[to][0]} y2={STARS[to][1]} className={lessons[from].begun && lessons[to].begun ? 'lit' : ''} />
          ))}
        </svg>
        {ORDER.map(id => {
          const { name, begun, affordable, known, cost, owned } = lessons[id];
          const [x, y] = STARS[id];
          return (
            <button key={id} type="button" className={`star${begun ? ' learned' : ''}${affordable ? ' affordable' : ''}${known ? '' : ' locked'}${shown === id ? ' selected' : ''}`}
              style={{ left: `${x / 4}%`, top: `${y / 3.3}%` }} aria-pressed={shown === id}
              aria-label={`${name}: ${owned ? 'learned' : `${formatAmount(cost)} memor${cost === 1 ? 'y' : 'ies'}`}`} onClick={() => setPicked(id)}>
              <svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0-11 2.200-2.200 11 0 2.200 2.200 0 11-2.200 2.200-11 0-2.200-2.200z" /></svg>
            </button>
          );
        })}
      </div>
      <div className="lesson-detail" aria-live="polite">
        <div><strong>{lesson.name}</strong><span>{lesson.text}</span></div>
        {lesson.owned ? <span className="tag">Learned</span> : !lesson.known ? <span className="muted">Learn {lesson.needs} first</span> : (
          <button type="button" className="primary" disabled={!lesson.affordable} onClick={() => { if (shown === 'depth') onBuyDepth(); else { onBuy(shown); setPicked(null); } }}>
            {formatAmount(lesson.cost)} {lesson.cost === 1 ? 'memory' : 'memories'}
          </button>
        )}
      </div>
    </>
  );
}
