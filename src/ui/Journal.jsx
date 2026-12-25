import { useEffect, useRef, useState } from 'react';
import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID, BUILDING_BY_ID, ECHO_EFFECTS, ERA_COUNT, ERA_NAMES, ERA_THRESHOLDS, UPGRADE_BY_ID } from '../game/data.js';
import {
  NAME_LENGTH, areVowsKnown, getBestBuilding, getUnfound, getPlansOnOffer, getAvailableMemories, getNextMemoryAt,
  canLeaveMessage, getMemoryMultiplier, getInheritanceRate, getPendingMemories, getSps, getTotalMemories,
} from '../game/engine.js';
import { BEYOND_TEXT, CHAPTERS, MESSAGES, SIGHTS, getSight, peopleOf } from '../game/lore.js';
import { CROSSROADS } from '../game/roads.js';
import { TUNES } from '../game/tunes.js';
import { VOWS, VOW_BY_ID } from '../game/vows.js';
import { RELICS, RELIC_BY_ID, SHELVES } from '../game/relics.js';
import { Achievements } from './Achievements.jsx';
import { Icon } from './icons.jsx';
import { Lessons } from './Lessons.jsx';
import { Options } from './Options.jsx';
import { Relics } from './Relics.jsx';
import { savePostcard } from './postcard.js';
import { Stats } from './Stats.jsx';
import { formatAmount, formatNumber, formatTime } from './format.js';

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
    case 'era': return `Era ${entry.era}: ${ERA_NAMES[entry.era]}. ${CHAPTERS[entry.era].title}.${entry.sooner >= 1 ? ` ${formatTime(entry.sooner)} sooner than last cycle.` : ''}`;
    case 'echo': {
      const { name, short } = ECHO_EFFECTS[entry.effect] || {};
      return `Glimmer caught: ${entry.effect === 'cache' ? `a cache of ${formatAmount(entry.amount)} salvage` : short ? `${name}, ${short}` : name}.`;
    }
    case 'cycle': return `The cycle turned (${entry.cycle}). ${formatAmount(entry.memories)} memor${entry.memories === 1 ? 'y' : 'ies'} carried forward.${VOW_BY_ID[entry.vow] ? ` You took the ${VOW_BY_ID[entry.vow].name}.` : ''}${BUILDING_BY_ID[entry.plans] ? ` The plans for the ${BUILDING_BY_ID[entry.plans].name} went into the ground first.` : ''}`;
    case 'beyond': return `Further than last time. ${BEYOND_TEXT}`;
    case 'vow': return `${VOW_BY_ID[entry.id]?.name} kept. ${VOW_BY_ID[entry.id]?.reward}`;
    case 'vowBroken': return `${VOW_BY_ID[entry.id]?.name} lapsed.`;
    case 'discovery': return `Discovery: ${UPGRADE_BY_ID[entry.id]?.name}. ${UPGRADE_BY_ID[entry.id]?.text ?? ''}`;
    case 'whole': return 'There is nothing left to find. She sat down beside you, and stayed.';
    case 'visitor': return `Someone was here. The chapter has a new passage: ${CHAPTERS[entry.era]?.title}.`;
    case 'parcel': return `Opened the midwinter parcel: a scarf for everyone, and ${formatAmount(entry.amount)} salvage.`;
    case 'pet': return entry.who === 'dog' ? 'Made friends with the dog.' : 'Was noticed by the cat.';
    case 'road': return `At the crossroads: ${CROSSROADS[entry.era]?.roads[entry.which]?.name}. ${CROSSROADS[entry.era]?.roads[entry.which]?.effect ?? ''}`;
    case 'song': return `Learned a tune: ${TUNES[entry.era].name}. ${TUNES[entry.era].text}`;
    case 'sight': return `Seen passing: ${getSight(entry).name}. ${getSight(entry).text}`;
    case 'relic': return `Relic found: ${RELIC_BY_ID[entry.id]?.name}. ${RELIC_BY_ID[entry.id]?.text ?? ''}`;
    case 'shelf': return `Shelf complete: ${SHELVES[entry.era]?.name}. ${SHELVES[entry.era]?.text ?? ''}`;
    case 'message': return `You left a message for the next civilization: “${MESSAGES[entry.id]?.text}”`;
    case 'legacy': return `The ruins remember your earlier civilization: ${entry.memories} memories carried forward.`;
    default: return '';
  }
}

// The four answers this era can be given, and which of them have been.
function RoadsHere({ era, walked }) {
  const { roads } = CROSSROADS[era];
  const taken = roads.filter((_, which) => walked[`${era}:${which}`]);
  if (!taken.length) return null;
  const left = roads.length - taken.length;
  return (
    <p className="roads-here">
      Roads you have been down here: {taken.map(road => road.name).join(', ')}.{left > 0 ? ` ${['One', 'Two', 'Three'][left - 1]} still to take.` : ' That is all of them.'}
    </p>
  );
}

// What is left for someone who has already seen the end.
function stillKept(state) {
  if (state.whole) return 'You have found everything there is. The ruins are yours, and so is the company.';
  const { relics, sights, vows } = getUnfound(state);
  const parts = [[relics, 'relic', 'relics'], [sights, 'passer-by', 'passers-by'], [vows, 'vow to keep', 'vows to keep']].filter(([n]) => n > 0).map(([n, one, many]) => `${n} ${n === 1 ? one : many}`);
  return `The ruins are yours, but they have not shown you everything. Still to find: ${parts.join(', ')}.`;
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

function Chronicle({ state, here, onVisit, onSit, onRewriteMessage, onOpenCycle }) {
  const [reading, setReading] = useState(null);
  const page = reading ?? state.era;
  const nextEra = state.era < ERA_COUNT ? state.era + 1 : null;
  const target = nextEra ? ERA_THRESHOLDS[nextEra] : null;
  const progress = target ? Math.min(1, Math.log10(1 + state.runEarned) / Math.log10(1 + target)) : 1;
  const before = state.last?.eraTimes[nextEra];
  const eraWait = target ? Math.max(0, target - state.runEarned) / getSps(state) : 0;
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
        <p className="chapter-discovery">{chapter.discovery}</p>
        <p>{chapter.entry}</p>
        {(state.highestEra > page || state.visitor >= page) && <p>{chapter.middle}</p>}
        {(page < ERA_COUNT ? state.highestEra > page : Boolean(state.message)) && <p>{chapter.leaving}</p>}
        {state.roads[page] !== undefined && <p className="sighting"><strong>{CROSSROADS[page].roads[state.roads[page]].name}.</strong> {CROSSROADS[page].roads[state.roads[page]].effect}</p>}
        {state.cycles > 0 && CROSSROADS[page] && <RoadsHere era={page} walked={state.walked} />}
        {page === 1 && state.buildings.scavenger > 0 && <p className="sighting muted">The people around the ring have things to say, if you <span className="for-mouse">point at</span><span className="for-touch">tap</span> them. So does the dog.</p>}
        {state.sights[page] ? <p className="sighting"><strong>{SIGHTS[page].name}.</strong> {SIGHTS[page].text}</p>
          : state.highestEra > 1 && <p className="sighting muted">Something passes behind the ruins here now and then. <span className="for-mouse">Point at</span><span className="for-touch">Tap</span> it when it does.</p>}
        {state.sights[page + ERA_COUNT] && <p className="sighting"><strong>{SIGHTS[page + ERA_COUNT].name}.</strong> {SIGHTS[page + ERA_COUNT].text}</p>}
        {state.sights[page] && !state.sights[page + ERA_COUNT] && state.cycles > 0 && <p className="sighting muted">Something else has started to pass here, now that you have been before.</p>}
        {state.songs[page] ? <p className="sighting"><strong>{TUNES[page].name}.</strong> {TUNES[page].text}</p>
          : state.highestEra > 1 && <p className="sighting muted">The four old stones ring when they are struck. Strike one, wait for the tune, and play it back.</p>}
        {page !== state.era ? (
          <span className="back">
            {page !== here && <button type="button" onClick={() => onVisit(page)}>Go back there</button>}
            <button type="button" onClick={() => { setReading(null); onVisit(state.era); }}>Back to the present</button>
          </span>
        ) : nextEra ? (
          <div className="era-progress">
            <div className="bar" role="progressbar" aria-label={`Progress to ${ERA_NAMES[nextEra]}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
              <span style={{ width: `${progress * 100}%` }} />
            </div>
            <small>{ERA_NAMES[nextEra]} is revealed after {formatAmount(target)} salvage this cycle ({formatAmount(state.runEarned)} so far){eraWait < 86400 ? `, in ${formatTime(Math.ceil(eraWait))} at this rate` : ''}.{before >= 60 ? ` Last cycle that took ${formatTime(before)}. This one is ${formatTime(state.runTime)} old.` : ''}</small>
          </div>
        ) : <small>{state.message ? stillKept(state) : 'Build the Echo of Yourself to choose what the ruins will say.'}</small>}
        {state.highestEra > 1 && (
          <span className="keepsakes">
            <button type="button" onClick={onSit}>Sit a while</button>
            <button type="button" onClick={() => savePostcard(state, page)}>Keep a postcard</button>
          </span>
        )}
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

function Vows({ state, chosen, onChoose, onBegin, onBreakVow }) {
  if (!areVowsKnown(state)) return null;
  const kept = VOWS.filter(vow => state.vows[vow.id]).length;
  return (
    <>
      <h3>Vows <small className="muted">{kept} of {VOWS.length} kept</small></h3>
      <p className="muted">{state.vow
        ? 'You are living under a vow. Reach its goal and it changes every cycle after this one.'
        : 'Live one cycle under a rule. Reach the goal era with the vow unbroken and it changes every cycle after. A vowed cycle inherits no salvage and no plans.'}</p>
      <ul className="vow-cards">
        {VOWS.map(vow => {
          const status = state.vows[vow.id] ? 'kept' : state.vow === vow.id ? 'living' : chosen === vow.id ? 'chosen' : '';
          return (
            <li key={vow.id} className={status}>
              <span className="vow-seal"><Icon id={vow.id} /></span>
              <strong>{vow.name}</strong>
              <p>{vow.rule}</p>
              <p className="vow-goal">Reach {eraTitle(vow.goal)}</p>
              <p className="reward">{vow.reward}</p>
              {status === 'kept' && <span className="tag">Kept</span>}
              {status === 'living' && <button type="button" onClick={onBreakVow}>Break the vow</button>}
              {!state.vow && status === 'chosen' && <button type="button" className="primary" onClick={onBegin}>Begin this cycle</button>}
              {!state.vow && status !== 'kept' && (
                <button type="button" aria-pressed={status === 'chosen'} aria-label={`${status === 'chosen' ? 'Put down' : 'Choose'} the ${vow.name}`} onClick={() => onChoose(status === 'chosen' ? null : vow.id)}>{status === 'chosen' ? 'Not this one' : 'Choose'}</button>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

// Before everything sinks, there is time to bury the plans for one building.
function Plans({ state, chosen, onChoose }) {
  const offer = getPlansOnOffer(state);
  if (!offer.length) return null;
  return (
    <div className="plans">
      <p>{chosen ? <>You will bury the plans for the <strong>{BUILDING_BY_ID[chosen].name}</strong>. The next civilization will build {BUILDING_BY_ID[chosen].plural} for half the price.</>
        : <>There is time to bury the plans for one building. The next civilization will build it for half the price.</>}</p>
      <div className="plans-row" role="group" aria-label="Plans to bury">
        {offer.map(id => (
          <button key={id} type="button" className={`era-${BUILDING_BY_ID[id].era}${chosen === id ? ' chosen' : ''}`} aria-pressed={chosen === id} aria-label={BUILDING_BY_ID[id].name} title={BUILDING_BY_ID[id].name}
            onClick={() => onChoose(chosen === id ? null : id)}><Icon id={id} /></button>
        ))}
      </div>
    </div>
  );
}

function Cycle({ state, onTurn, onBuyMemory, onBuyDepth, onBreakVow }) {
  const [confirming, setConfirming] = useState(false);
  const [chosen, setChosen] = useState(null);
  const [plans, setPlans] = useState(null);
  const [name, setName] = useState('');
  const confirm = useRef(null);
  // A vow is chosen far below the button that turns the cycle, so bring the
  // question into view when it is asked from there.
  useEffect(() => { 
    if (!confirming) return;
    const box = confirm.current;
    box.focus({ preventScroll: true });
    // On a phone the scene stays put above the page, and may be covering it.
    const { left, top, bottom } = box.getBoundingClientRect();
    if ([top, bottom].some((y, i) => !box.contains(document.elementFromPoint(left + 9, y + (i ? -9 : 9))))) box.scrollIntoView({ block: 'end' });
  }, [confirming]);
  const vow = VOW_BY_ID[chosen];
  const pending = getPendingMemories(state);
  const total = getTotalMemories(state);
  const next = getNextMemoryAt(state) - state.totalEarned;
  const wait = next / getSps(state);
  const inherited = Math.floor(state.runEarned * getInheritanceRate(state));
  return (
    <div className="cycle">
      {state.cycles > 1 ? <p>Let the cycle turn, and your buildings, improvements and salvage return to the ruins. What you recovered becomes <strong>memories</strong>, and spending them never lowers what they add.</p> : <p>Every civilization reaches this point. When you let the cycle turn, your buildings, improvements and salvage return to the ruins. What you recovered becomes <strong>memories</strong>. They multiply all production, forever: the first few count the most. They can also be spent once on the lessons below, and spending them never lowers that bonus.</p>}
      <dl className="stat-list">
        <dt>Memories</dt><dd>{formatAmount(total)} (production ×{formatNumber(getMemoryMultiplier(state))})</dd>
        <dt>Unspent</dt><dd>{formatAmount(getAvailableMemories(state))}</dd>
        <dt>Turning now gives</dt><dd>{formatAmount(pending)}{pending > 0 ? ` (production ×${formatNumber(getMemoryMultiplier(state))} → ×${formatNumber(getMemoryMultiplier(state, total + pending))})` : ''}</dd>
        <dt>Next memory in</dt><dd>{formatAmount(next)} more salvage{wait < 86400 ? ` · ${formatTime(Math.ceil(wait))}` : ''}</dd>
        {pending > 0 && inherited >= 1 && <><dt>You would begin with</dt><dd>{vow ? 'nothing, under a vow' : `${formatAmount(inherited)} salvage`}</dd></>}
      </dl>
      {confirming ? (
        <div className="confirm" ref={confirm} tabIndex={-1}>
          <p>Return everything to the ruins and begin again with {formatAmount(total + pending)} {total + pending === 1 ? 'memory' : 'memories'}{vow ? <>, under the <strong>{vow.name}</strong></> : ''}?</p>
          {!vow && <Plans state={state} chosen={plans} onChoose={setPlans} />}
          <label className="name">What should you be remembered as?
            <input type="text" value={name} maxLength={NAME_LENGTH} placeholder={peopleOf({ best: getBestBuilding(state) })} autoComplete="off" onChange={event => setName(event.target.value)} />
          </label>
          <button type="button" className="primary" onClick={() => { setConfirming(false); setChosen(null); setPlans(null); setName(''); onTurn(chosen, plans, name); }}>Let the cycle turn</button>
          <button type="button" onClick={() => setConfirming(false)}>Not yet</button>
        </div>
      ) : (
        <button type="button" className="primary" disabled={pending < 1 && !vow} onClick={() => setConfirming(true)}>
          {pending < 1 && !vow ? 'Recover more before the cycle can turn' : `Let the cycle turn${pending > 0 ? ` (+${formatAmount(pending)})` : ''}${vow ? ` under the ${vow.name}` : ''}`}
        </button>
      )}
      <Lessons state={state} onBuy={onBuyMemory} onBuyDepth={onBuyDepth} />
      <Vows state={state} chosen={chosen} onChoose={id => { setChosen(id); setConfirming(false); }} onBegin={() => setConfirming(true)} onBreakVow={onBreakVow} />
    </div>
  );
}

export function Journal({ state, here, onVisit, onSit, tab, onTab, onTurn, onBuyMemory, onBuyDepth, onBreakVow, onShowRelic, onRewriteMessage, ...options }) {
  const pending = getPendingMemories(state);
  // Each tab opens at its beginning, wherever the last one had been read to.
  const tabs = useRef(null);
  useEffect(() => { if (tabs.current.getBoundingClientRect().top < 0) window.scrollTo(0, 0); }, [tab]);
  return (
    <section className="journal" aria-label="Journal">
      <div className="tabs" role="tablist" ref={tabs} onKeyDown={event => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!step) return;
        const at = (TABS.findIndex(([id]) => id === tab) + step + TABS.length) % TABS.length;
        onTab(TABS[at][0]);
        event.currentTarget.children[at].focus();
      }}>
        {TABS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => onTab(id)}>
            {id === 'options' ? <><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.6 1h2.8l.5 2.4 1.7.7 2-1.3 2 2-1.300 2 .7 1.700L19.400 9v2.800l-2.400.5-.7 1.700 1.300 2-2 2-2-1.300-1.700.7-.5 2.400H8.600l-.5-2.400-1.700-.7-2 1.300-2-2 1.300-2-.7-1.700L.6 11.800V9L3 8.500l.7-1.700-1.300-2 2-2 2 1.300 1.700-.7zM10 7a3.400 3.400 0 100 6.800A3.400 3.400 0 0010 7z" fillRule="evenodd" /></svg><span className="sr-only">{label}</span></> : label}{id === 'cycle' && pending > 0 ? <span className="badge">{formatAmount(pending)}</span> : null}
          </button>
        ))}
      </div>
      <div className="tab-body" role="tabpanel" key={tab}>
        {tab === 'chronicle' && <Chronicle key={state.era} state={state} here={here} onVisit={onVisit} onSit={onSit} onRewriteMessage={onRewriteMessage} onOpenCycle={() => onTab('cycle')} />}
        {tab === 'cycle' && <Cycle state={state} onTurn={onTurn} onBuyMemory={onBuyMemory} onBuyDepth={onBuyDepth} onBreakVow={onBreakVow} />}
        {tab === 'relics' && <Relics state={state} onShow={onShowRelic} />}
        {tab === 'achievements' && <Achievements state={state} />}
        {tab === 'stats' && <Stats state={state} />}
        {tab === 'options' && <Options {...options} />}
      </div>
    </section>
  );
}

