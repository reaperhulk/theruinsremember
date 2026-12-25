import { useState } from 'react';
import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID, DEPTH, ECHO_EFFECTS, ERA_COUNT, ERA_NAMES, ERA_THRESHOLDS, MEMORY_UPGRADES, UPGRADE_BY_ID } from '../game/data.js';
import {
  areVowsKnown, getAvailableMemories, getDepthCost, getNextMemoryAt,
  canLeaveMessage, getMemoryMultiplier, getPendingMemories, getTotalMemories, isMemoryUpgradeAvailable,
} from '../game/engine.js';
import { CHAPTERS, MESSAGES } from '../game/lore.js';
import { VOWS, VOW_BY_ID } from '../game/vows.js';
import { RELICS, RELIC_BY_ID } from '../game/relics.js';
import { Achievements } from './Achievements.jsx';
import { Options } from './Options.jsx';
import { Relics } from './Relics.jsx';
import { Stats } from './Stats.jsx';
import { formatAmount, formatNumber } from './format.js';

const TABS = [
  ['chronicle', 'Chronicle'],
  ['cycle', 'The Cycle'],
  ['relics', 'Relics'],
  ['achievements', 'Achievements'],
  ['stats', 'Stats'],
  ['options', 'Options'],
];

const eraTitle = era => `the ${ERA_NAMES[era].replace(/ Era$/, '')} era`;

function logText(entry) {
  switch (entry.kind) {
    case 'era': return `Era ${entry.era}: ${ERA_NAMES[entry.era]}. ${CHAPTERS[entry.era].title}.`;
    case 'echo': return entry.effect === 'cache' ? `Glimmer caught: a cache of ${formatAmount(entry.amount)} salvage.` : `Glimmer caught: ${ECHO_EFFECTS[entry.effect]?.name}. ${ECHO_EFFECTS[entry.effect]?.description}`;
    case 'cycle': return `The cycle turned (${entry.cycle}). ${formatAmount(entry.memories)} memor${entry.memories === 1 ? 'y' : 'ies'} carried forward.${VOW_BY_ID[entry.vow] ? ` You took the ${VOW_BY_ID[entry.vow].name}.` : ''}`;
    case 'vow': return `${VOW_BY_ID[entry.id]?.name} kept. ${VOW_BY_ID[entry.id]?.reward}`;
    case 'vowBroken': return `${VOW_BY_ID[entry.id]?.name} lapsed.`;
    case 'discovery': return `Discovery: ${UPGRADE_BY_ID[entry.id]?.name}. ${UPGRADE_BY_ID[entry.id]?.text ?? ''}`;
    case 'relic': return `Relic found: ${RELIC_BY_ID[entry.id]?.name}. ${RELIC_BY_ID[entry.id]?.text ?? ''}`;
    case 'message': return `You left a message for the next civilization: “${MESSAGES[entry.id]?.text}”`;
    case 'legacy': return `The ruins remember your earlier civilization: ${entry.memories} memories carried forward.`;
    default: return '';
  }
}

// Newest first, with runs of achievements gathered into one line.
function recentEntries(log) {
  const lines = [];
  for (const entry of [...log].reverse()) {
    const last = lines.at(-1);
    if (entry.kind === 'achievement' && last?.achievements) last.achievements.push(ACHIEVEMENT_BY_ID[entry.id]?.name ?? entry.id);
    else if (entry.kind === 'achievement') lines.push({ kind: entry.kind, achievements: [ACHIEVEMENT_BY_ID[entry.id]?.name ?? entry.id] });
    else lines.push({ kind: entry.kind, text: logText(entry) });
  }
  return lines.slice(0, 25).map(line => line.achievements
    ? { kind: line.kind, text: `${line.achievements.length > 1 ? `${line.achievements.length} achievements` : 'Achievement'}: ${line.achievements.slice(0, 4).join(', ')}${line.achievements.length > 4 ? ` and ${line.achievements.length - 4} more` : ''}.` }
    : line);
}

// Shown once turning the cycle would clearly speed the next one up.
const READY_GAIN = 1.5;
function ReadyToTurn({ state, onOpen }) {
  const pending = getPendingMemories(state);
  const now = getMemoryMultiplier(state);
  const then = getMemoryMultiplier(state, getTotalMemories(state) + pending);
  if (state.vow || pending < 5 || then < now * READY_GAIN) return null;
  return (
    <div className="ready">
      <p>The ruins are ready to remember this cycle. Turning it would raise memory production from ×{formatNumber(now)} to <strong>×{formatNumber(then)}</strong>.</p>
      <button type="button" onClick={onOpen}>The Cycle</button>
    </div>
  );
}

function Chronicle({ state, onRewriteMessage, onOpenCycle }) {
  const [reading, setReading] = useState(null);
  const page = reading ?? state.era;
  const nextEra = state.era < ERA_COUNT ? state.era + 1 : null;
  const target = nextEra ? ERA_THRESHOLDS[nextEra] : null;
  const progress = target ? Math.min(1, Math.log10(1 + state.runEarned) / Math.log10(1 + target)) : 1;
  const chapter = CHAPTERS[page];
  return (
    <div className="chronicle">
      <article className="chapter" style={{ '--chapter': chapter.color }}>
        <div className="chapter-head">
          <p className="eyebrow">Era {page} · {ERA_NAMES[page]}</p>
          {state.highestEra > 1 && (
            <span className="pager">
              <button type="button" aria-label="Previous chapter" disabled={page <= 1} onClick={() => setReading(page - 1)}>‹</button>
              <button type="button" aria-label="Next chapter" disabled={page >= state.highestEra} onClick={() => setReading(page + 1)}>›</button>
            </span>
          )}
        </div>
        <h3>{chapter.title}</h3>
        <p>{chapter.discovery}</p>
        {page !== state.era ? <button type="button" className="back" onClick={() => setReading(null)}>Back to the present</button> : nextEra ? (
          <div className="era-progress">
            <div className="bar" role="progressbar" aria-label={`Progress to ${ERA_NAMES[nextEra]}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
              <span style={{ width: `${progress * 100}%` }} />
            </div>
            <small>{ERA_NAMES[nextEra]} is revealed after {formatAmount(target)} salvage this cycle ({formatAmount(state.runEarned)} so far).</small>
          </div>
        ) : <small>{state.message ? 'You have reached the last era. The ruins are yours.' : 'Build the Echo of Yourself to choose what the ruins will say.'}</small>}
      </article>
      <ReadyToTurn state={state} onOpen={onOpenCycle} />
      {state.message && (
        <article className="message-card">
          <p className="eyebrow">Your message to the next civilization</p>
          <p>“{MESSAGES[state.message].text}”</p>
          <small className="muted">{MESSAGES[state.message].effect}</small>
          {canLeaveMessage(state) && <button type="button" onClick={onRewriteMessage}>Rewrite it</button>}
        </article>
      )}
      <h3 className="log-heading">Recent</h3>
      <ol className="log">
        {recentEntries(state.log).map((line, i) => <li key={i} className={`log-${line.kind}`}>{line.text}</li>)}
        {!state.log.length && <li className="muted">Your survivors crash-landed beside something old. Dig.</li>}
      </ol>
    </div>
  );
}

function Vows({ state, chosen, onChoose, onBreakVow }) {
  if (!areVowsKnown(state)) return null;
  return (
    <>
      <h3>Vows</h3>
      {state.vow ? (
        <div className="confirm">
          <p>You are living under the <strong>{VOW_BY_ID[state.vow].name}</strong>. {VOW_BY_ID[state.vow].rule} Reach {eraTitle(VOW_BY_ID[state.vow].goal)} to keep it.</p>
          <button type="button" onClick={onBreakVow}>Break the vow</button>
        </div>
      ) : <p className="muted">Live one cycle under a rule. Keep the vow until its goal era and it changes every cycle after. A vowed cycle inherits no salvage. Choose one, then turn the cycle.</p>}
      <ul className="lessons vows">
        {VOWS.map(vow => {
          const kept = !!state.vows[vow.id];
          return (
            <li key={vow.id} className={kept ? 'owned' : chosen === vow.id ? 'chosen' : ''}>
              <div><strong>{vow.name}</strong><span>{vow.rule} Goal: {ERA_NAMES[vow.goal]}.</span><span className="reward">{vow.reward}</span></div>
              {kept ? <span className="tag">Kept</span> : !state.vow && (
                <button type="button" aria-pressed={chosen === vow.id} onClick={() => onChoose(chosen === vow.id ? null : vow.id)}>{chosen === vow.id ? 'Chosen' : 'Choose'}</button>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Cycle({ state, onTurn, onBuyMemory, onBuyDepth, onBreakVow }) {
  const [confirming, setConfirming] = useState(false);
  const [chosen, setChosen] = useState(null);
  const vow = VOW_BY_ID[chosen];
  const pending = getPendingMemories(state);
  const total = getTotalMemories(state);
  return (
    <div className="cycle">
      <p>Every civilization reaches this point. When you let the cycle turn, your buildings, upgrades and salvage return to the ruins. What you recovered becomes <strong>memories</strong>. They multiply all production, forever: the first few count the most. They can also be spent once on the lessons below, and spending them never lowers that bonus.</p>
      <dl className="stat-list">
        <dt>Memories</dt><dd>{formatAmount(total)} (production ×{formatNumber(getMemoryMultiplier(state))})</dd>
        <dt>Unspent</dt><dd>{formatAmount(getAvailableMemories(state))}</dd>
        <dt>Turning now gives</dt><dd>{formatAmount(pending)}{pending > 0 ? ` (production ×${formatNumber(getMemoryMultiplier(state))} → ×${formatNumber(getMemoryMultiplier(state, total + pending))})` : ''}</dd>
        <dt>Next memory in</dt><dd>{formatAmount(getNextMemoryAt(state) - state.totalEarned)} more salvage</dd>
      </dl>
      {confirming ? (
        <div className="confirm">
          <p>Return everything to the ruins and begin again with {formatAmount(total + pending)} memories{vow ? <>, under the <strong>{vow.name}</strong></> : ''}?</p>
          <button type="button" className="primary" onClick={() => { setConfirming(false); setChosen(null); onTurn(chosen); }}>Let the cycle turn</button>
          <button type="button" onClick={() => setConfirming(false)}>Not yet</button>
        </div>
      ) : (
        <button type="button" className="primary" disabled={pending < 1 && !vow} onClick={() => setConfirming(true)}>
          {pending < 1 && !vow ? 'Recover more before the cycle can turn' : `Let the cycle turn${pending > 0 ? ` (+${formatAmount(pending)})` : ''}${vow ? ` under the ${vow.name}` : ''}`}
        </button>
      )}
      <Vows state={state} chosen={chosen} onChoose={id => { setChosen(id); setConfirming(false); }} onBreakVow={onBreakVow} />
      <h3>Lessons</h3>
      <ul className="lessons">
        {MEMORY_UPGRADES.map(upgrade => {
          const owned = !!state.memoryUpgrades[upgrade.id];
          const available = isMemoryUpgradeAvailable(state, upgrade.id);
          const affordable = available && getAvailableMemories(state) >= upgrade.cost;
          return (
            <li key={upgrade.id} className={owned ? 'owned' : ''}>
              <div><strong>{upgrade.name}</strong><span>{upgrade.description}</span></div>
              {owned ? <span className="tag">Learned</span> : (
                <button type="button" disabled={!affordable} onClick={() => onBuyMemory(upgrade.id)}
                  title={!available ? `Requires ${MEMORY_UPGRADES.find(u => u.id === upgrade.requires)?.name}` : undefined}>
                  {formatAmount(upgrade.cost)} {upgrade.cost === 1 ? 'memory' : 'memories'}
                </button>
              )}
            </li>
          );
        })}
        {state.memoryUpgrades[DEPTH.requires] && (
          <li>
            <div><strong>{DEPTH.name}{state.depth ? ` · level ${state.depth}` : ''}</strong><span>All production +{Math.round((DEPTH.bonus - 1) * 100)}% for each level (now ×{(DEPTH.bonus ** state.depth).toFixed(2)}). It has no end.</span></div>
            <button type="button" disabled={getAvailableMemories(state) < getDepthCost(state.depth)} onClick={onBuyDepth}>{formatAmount(getDepthCost(state.depth))} memories</button>
          </li>
        )}
      </ul>
    </div>
  );
}

export function Journal({ state, tab, onTab, onTurn, onBuyMemory, onBuyDepth, onBreakVow, onRewriteMessage, ...options }) {
  const pending = getPendingMemories(state);
  return (
    <section className="journal" aria-label="Journal">
      <div className="tabs" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => onTab(id)}>
            {id === 'options' ? <><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.6 1h2.8l.5 2.4 1.7.7 2-1.3 2 2-1.300 2 .7 1.700L19.400 9v2.800l-2.400.5-.7 1.700 1.300 2-2 2-2-1.300-1.700.7-.5 2.400H8.600l-.5-2.400-1.700-.7-2 1.300-2-2 1.300-2-.7-1.700L.6 11.800V9L3 8.500l.7-1.700-1.300-2 2-2 2 1.300 1.700-.7zM10 7a3.400 3.400 0 100 6.800A3.400 3.400 0 0010 7z" fillRule="evenodd" /></svg><span className="sr-only">{label}</span></> : label}{id === 'cycle' && pending > 0 ? <span className="badge">{formatAmount(pending)}</span> : null}
          </button>
        ))}
      </div>
      <div className="tab-body" role="tabpanel">
        {tab === 'chronicle' && <Chronicle key={state.era} state={state} onRewriteMessage={onRewriteMessage} onOpenCycle={() => onTab('cycle')} />}
        {tab === 'cycle' && <Cycle state={state} onTurn={onTurn} onBuyMemory={onBuyMemory} onBuyDepth={onBuyDepth} onBreakVow={onBreakVow} />}
        {tab === 'relics' && <Relics state={state} />}
        {tab === 'achievements' && <Achievements state={state} />}
        {tab === 'stats' && <Stats state={state} />}
        {tab === 'options' && <Options {...options} />}
      </div>
    </section>
  );
}

