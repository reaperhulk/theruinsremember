import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID, BUILDINGS, BUILDING_BY_ID, ECHO_EFFECTS, ERA_NAMES, ERA_THRESHOLDS, UPGRADE_BY_ID } from '../game/data.js';
import {
  breakVow, buyAffordableUpgrades, buyBuilding, buyDepth, buyMemoryUpgrade, buyUpgrade, canLeaveMessage, catchEcho, click, getAvailableUpgrades, getBuffDuration, getBuildingCost, getClickValue, getMaxAffordable, getPendingMemories, getSps, getRelicDigs, getRelicReward, getStrikeDigs, strikeSeam, getUpgradeCost, isBuildingRevealed, leaveMessage, noticeSight, turnCycle,
} from '../game/engine.js';
import { exportSave } from '../game/save.js';
import { AWAY_LINES, BEYOND_TEXT, CHAPTERS, DISCOVERIES, MESSAGES, SIGHTS, STORY, pickDiscovery } from '../game/lore.js';
import { RELIC_BY_ID } from '../game/relics.js';
import { VOW_BY_ID } from '../game/vows.js';
import { SCORE } from './score.js';
import {
  getMusicStatus, playAchievement, playBuild, playCaught, playCycle, playDig, playDiscovery, playEra, playFaded, playGlimmer, playImprove, playRelic, playStory, playStrike, playTrail,
  setMusicEnabled, setMusicEra, setVolumes, startAmbient, subscribeMusic, syncAudioVisibility, unlockAudio,
} from './AudioManager.js';
import { isMidwinter } from './scenes/midwinter.js';
import { RuinsCanvas } from './RuinsCanvas.jsx';
import { Settlement } from './Settlement.jsx';
import { Store } from './Store.jsx';
import { BUY_MODES, useSettings } from './settings.js';
import { StoryArt } from './StoryArt.jsx';
import { Icon } from './icons.jsx';
import { Journal } from './Journal.jsx';
import { useGame } from './useGame.js';
import { formatAmount, formatNumber, formatTime, setScientific } from './format.js';
import { useShortcuts } from './useShortcuts.js';

// Notices that carry a line of story stay long enough to read it.
const TOAST_TIME = { era: 9000, discovery: 9000, relic: 6500, achievement: 3500 };

// A slow ticker of things found in the ruins, from every era reached so far.
// Phones have room for two lines, so they get the short ones.
const TICKER_SHORT = 104;
// How many lines pass before one can come back.
const TICKER_MEMORY = 14;
function Ticker({ era, cycles, message, last }) {
  const [line, setLine] = useState(() => DISCOVERIES[1][0]);
  const recent = useRef([DISCOVERIES[1][0]]);
  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 700px)');
    const remnants = BUILDINGS.map(b => ({ owned: last?.buildings[b.id] || 0, plural: b.plural })).filter(b => b.owned > 1);
    const found = { era, cycles, message, remnants, midwinter: isMidwinter() };
    const fits = text => !recent.current.includes(text) && !(narrow.matches && text.length > TICKER_SHORT);
    const pick = () => {
      let next = pickDiscovery(found);
      for (let tries = 0; !fits(next) && tries < 80; tries++) next = pickDiscovery(found);
      recent.current = [...recent.current.slice(-(TICKER_MEMORY - 1)), next];
      setLine(next);
    };
    // A new game opens on the first line.
    if (era > 1 || cycles) pick();
    const timer = setInterval(pick, 20000);
    return () => clearInterval(timer);
  }, [era, cycles, message, last]);
  return <p className="ticker" aria-live="off">{line}</p>;
}

// The rule this cycle is lived under.
function VowBanner({ state }) {
  const vow = VOW_BY_ID[state.vow];
  // Progress to the goal, on the scale people feel: each era about as far as the last.
  const reached = Math.log1p(state.runEarned) / Math.log1p(ERA_THRESHOLDS[vow.goal]);
  return (
    <div className="vow-banner" style={{ '--p': Math.min(1, reached) }}>
      <Icon id={vow.id} />
      <p><strong>{vow.name}</strong> <span className="rule">{vow.rule} </span>Goal: {ERA_NAMES[vow.goal]}{vow.limit ? ` · ${formatTime(Math.max(0, vow.limit - state.runTime))} left` : ''}</p>
    </div>
  );
}

// A new era, announced across the ruins themselves.
function ChapterCard({ era, sooner, onDone }) {
  const done = useRef(onDone);
  useEffect(() => { const timer = setTimeout(() => done.current(), 7000); return () => clearTimeout(timer); }, []);
  const chapter = CHAPTERS[era];
  return (
    <div className="chapter-card" role="status">
      <small>Era {era}</small>
      <strong>{ERA_NAMES[era]}</strong>
      <span>{chapter.title}. {chapter.discovery}</span>
      {sooner >= 1 && <em>{formatTime(sooner)} sooner than last cycle</em>}
    </div>
  );
}

function Buffs({ state }) {
  const { buffs } = state;
  if (!buffs.length) return null;
  return (
    <div className="buffs">
      {buffs.map(buff => (
        <span key={buff.id} className={`buff buff-${buff.id}`} style={{ '--left': `${Math.min(100, buff.remaining / getBuffDuration(state, ECHO_EFFECTS[buff.id].duration) * 100)}%` }}>
          {ECHO_EFFECTS[buff.id].name} · {ECHO_EFFECTS[buff.id].short} · {Math.ceil(buff.remaining)}s
        </span>
      ))}
    </div>
  );
}

// Notices never take input, so they can't cover a button mid-click.
// They leave by themselves. Where they cover the store, a tap sends one away.
function Toasts({ toasts, onDismiss }) {
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.kind}${t.icon ? ` with-icon era-${t.era}` : ''}`} onClick={() => onDismiss(t.id)}>
          {t.icon && <Icon id={t.icon} />}
          {t.title && <strong>{t.title}</strong>}
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
}

// A chapter of the story: the first cycle, and the ending with its choice.
function StoryModal({ id, children, onClose, action, secondary }) {
  const story = STORY[id];
  useEffect(() => { playStory(); }, [id]);
  return (
    <Modal art={<StoryArt id={id} />} title={story.title} onClose={onClose} action={action} secondary={secondary} className="story">
      {/* The epilogue sets its own page, with the chosen message first. */}
      {id !== 'epilogue' && story.paragraphs.map(text => <p key={text}>{text}</p>)}
      {children}
    </Modal>
  );
}

function EndingChoice({ current, onChoose }) {
  return (
    <div className="message-choices" role="group" aria-label="Your message">
      {Object.entries(MESSAGES).map(([id, message]) => (
        <button key={id} type="button" className={current === id ? 'chosen' : ''} aria-pressed={current === id} onClick={() => onChoose(id)}>
          <strong>{message.label}</strong>
          <span>“{message.text}”</span>
          <small>{message.description}</small>
          <small className="message-effect">{message.effect}</small>
        </button>
      ))}
    </div>
  );
}

// The close of the story: what the chosen message becomes, and a look back
// at the whole journey before the cycle turns on purpose.
function Epilogue({ state }) {
  const message = MESSAGES[state.message];
  const rows = [
    ['Time in the ruins', formatTime(state.totalTime)],
    ['Cycles turned', state.cycles.toLocaleString('en-US')],
    ['Salvage recovered', formatAmount(state.totalEarned)],
    ['Dug by hand', `${state.clicks.toLocaleString('en-US')} times`],
    ['Glimmers caught', state.echoesCaught.toLocaleString('en-US')],
    ['Achievements', `${Object.keys(state.achievements).length} of ${ACHIEVEMENTS.length}`],
  ];
  return (
    <>
      <blockquote className="epilogue-message">“{message.text}”</blockquote>
      {message.epilogue.map(text => <p key={text}>{text}</p>)}
      {STORY.epilogue.paragraphs.map(text => <p key={text}>{text}</p>)}
      <dl className="stat-list epilogue-stats">{rows.map(([k, v]) => <div key={k} className="stat-row"><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="muted">{message.effect} You can rewrite the message whenever you own an Echo of Yourself.</p>
    </>
  );
}

function Modal({ art, title, children, onClose, action = 'Continue', secondary, className = '' }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = secondary?.onClick || onClose; });
  // Take the focus, keep it inside, leave on Escape, and give it back.
  useEffect(() => {
    const before = document.activeElement;
    ref.current?.focus({ preventScroll: true });
    const dialog = ref.current?.closest('[role="dialog"]');
    const onKey = event => {
      if (event.key === 'Escape') { event.preventDefault(); close.current(); }
      if (event.key !== 'Tab' || !dialog) return;
      const stops = [...dialog.querySelectorAll('button:not(:disabled)')];
      const edge = event.shiftKey ? stops[0] : stops.at(-1);
      if (document.activeElement === edge || !dialog.contains(document.activeElement)) { event.preventDefault(); (event.shiftKey ? stops.at(-1) : stops[0]).focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); before?.focus?.({ preventScroll: true }); };
  }, []);
  const primary = <button ref={ref} type="button" className="primary" onClick={onClose}>{action}</button>;
  return (
    <div className="modal-backdrop" role="presentation">
      <div className={`modal ${className}`} role="dialog" aria-modal="true" aria-label={title}>
        {art}
        <h2>{title}</h2>
        {children}
        {secondary ? (
          <div className="modal-actions">
            <button type="button" onClick={secondary.onClick}>{secondary.label}</button>
            {primary}
          </div>
        ) : primary}
      </div>
    </div>
  );
}

export function App() {
  const game = useGame();
  const { state, update } = game;
  const [settings, changeSettings] = useSettings();
  const [tab, setTab] = useState('chronicle');
  const [mobileView, setMobileView] = useState('store');
  setScientific(settings.scientific);
  const digRef = useRef(null);
  const lookRef = useRef(null);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);
  const [story, setStory] = useState(null);
  const [chapterCard, setChapterCard] = useState(null);
  // An earlier place being visited from the journal. Only what is seen and heard
  // goes there; the game stays in the present, and anything new calls you back.
  const [visit, setVisit] = useState(null);
  const here = visit?.from === state.era && visit.cycle === state.cycles ? visit.era : state.era;
  const [endingDeferred, setEndingDeferred] = useState(false);
  const seenLog = useRef(state.log.length ? state.log[state.log.length - 1] : null);
  const musicStatus = useSyncExternalStore(subscribeMusic, getMusicStatus);

  const toast = useCallback((kind, title, text, art) => {
    const id = ++toastId.current;
    setToasts(list => {
      // Achievements often arrive together; they share one notice.
      const open = kind === 'achievement' && list.find(t => t.kind === kind);
      if (!open) {
        const notice = { id, kind, title, text, count: 1, ...art };
        return kind === 'achievement' ? [notice, ...list] : [...list.slice(-1), notice];
      }
      const count = open.count + 1;
      const names = [...open.text.split(' · ').filter(name => !name.startsWith('and ')), text];
      const shown = names.slice(0, 3);
      return [{ id, kind, title: `${count} achievements`, text: count > 3 ? `${shown.join(' · ')} · and ${count - 3} more` : shown.join(' · '), count }, ...list.filter(t => t !== open)];
    });
    setTimeout(() => setToasts(list => list.filter(t => t.id !== id)), TOAST_TIME[kind] || 5000);
  }, []);

  // Announce whatever the engine logged since the last render.
  useEffect(() => {
    const log = state.log;
    const start = seenLog.current ? log.lastIndexOf(seenLog.current) + 1 : 0;
    const fresh = log.slice(start);
    seenLog.current = log[log.length - 1] || null;
    for (const entry of fresh) {
      if (entry.kind === 'era') {
        setChapterCard({ era: entry.era, sooner: entry.sooner, id: ++toastId.current });
        playEra(entry.era);
      } else if (entry.kind === 'discovery') {
        const discovery = UPGRADE_BY_ID[entry.id];
        toast('discovery', `Discovery: ${discovery.name}`, discovery.text, { icon: 'discovery', era: discovery.era });
        playDiscovery();
      } else if (entry.kind === 'relic') {
        const relic = RELIC_BY_ID[entry.id];
        toast('relic', `Relic found: ${relic.name}`, relic.text, { icon: relic.id, era: relic.era });
      } else if (entry.kind === 'sight') {
        toast('discovery', SIGHTS[entry.era].name, SIGHTS[entry.era].text, { icon: 'sight', era: entry.era });
        playDiscovery();
      } else if (entry.kind === 'vow') {
        const vow = VOW_BY_ID[entry.id];
        toast('discovery', `${vow.name} kept`, vow.reward, { icon: vow.id, era: vow.goal });
        playDiscovery();
      } else if (entry.kind === 'vowBroken') {
        toast('era', `${VOW_BY_ID[entry.id].name} lapsed`, 'Time ran out. The cycle carries on without it.');
      } else if (entry.kind === 'beyond') {
        toast('discovery', 'Further than last time', BEYOND_TEXT, { icon: 'chronicle', era: state.era });
        playDiscovery();
      } else if (entry.kind === 'cycle' && entry.cycle === 1) {
        // Let the old world finish falling before the words arrive.
        setTimeout(() => setStory('firstCycle'), 2300);
      } else if (entry.kind === 'achievement') {
        toast('achievement', 'Achievement', ACHIEVEMENT_BY_ID[entry.id]?.name);
        playAchievement(here);
      }
    }
  }, [state.log, state.era, here, toast]);

  useEffect(() => {
    setVolumes(settings.effectsVolume, settings.musicVolume, settings.ambienceVolume);
    setMusicEnabled(settings.music);
  }, [settings.effectsVolume, settings.musicVolume, settings.ambienceVolume, settings.music]);
  // The music rises while the player digs, and again while a glimmer's gift lasts.
  const digs = useRef(state.clicks);
  const [digging, setDigging] = useState(false);
  useEffect(() => { digs.current = state.clicks; }, [state.clicks]);
  useEffect(() => {
    let last = digs.current;
    const timer = setInterval(() => { setDigging(digs.current - last >= 6); last = digs.current; }, 4000);
    return () => clearInterval(timer);
  }, []);
  const activity = state.buffs.length ? 2 : digging ? 1 : 0;
  useEffect(() => { setMusicEra(here, state.cycles, activity); }, [here, state.cycles, activity]);
  useEffect(() => {
    // Browsers only allow sound after the player interacts with the page, and
    // Safari only counts some events as that interaction. Keep listening: iOS
    // suspends audio again whenever the page goes to the background.
    const gestures = ['pointerup', 'touchend', 'click', 'keydown'];
    for (const type of gestures) window.addEventListener(type, unlockAudio, { capture: true, passive: true });
    document.addEventListener('visibilitychange', syncAudioVisibility);
    return () => {
      for (const type of gestures) window.removeEventListener(type, unlockAudio, { capture: true });
      document.removeEventListener('visibilitychange', syncAudioVisibility);
    };
  }, []);

  const sps = getSps(state);
  const clickValue = getClickValue(state);

  // Dig once, or strike the open seam. Returns the relic this freed, and what the strike gave.
  const dig = useCallback(aimed => {
    let freed = null;
    let strike = null;
    update(s => {
      const hit = aimed && s.dig.seam;
      const next = hit ? strikeSeam(s) : click(s);
      if (hit) { strike = { digs: getStrikeDigs(s), amount: next.clickEarned - s.clickEarned }; playStrike(here, s.dig.chain); }
      if (next.relics !== s.relics) freed = { id: s.dig.relic, first: !s.relics[s.dig.relic], amount: getRelicReward(s) };
      playDig(here, s.dig.progress / getRelicDigs(s));
      if (freed) {
        if (strike) strike.amount -= freed.amount;
        playRelic(here, freed.first);
      }
      return next;
    });
    return { freed, strike };
  }, [update, here]);
  // A glimmer makes a sound when it surfaces, and a smaller one if it fades.
  const glimmer = !!state.echo.active;
  // The tab says so too, for whoever is reading something else.
  useEffect(() => { document.title = `${glimmer ? '✦ A glimmer · ' : ''}${formatAmount(state.salvage)} salvage · The Ruins Remember`; }, [state.salvage, glimmer]);
  const wasGlimmer = useRef(null);
  useEffect(() => {
    if (glimmer) playGlimmer(here, !!state.echo.active.pair);
    else if (wasGlimmer.current && wasGlimmer.current.caught === state.echoesCaught) playFaded(here);
    wasGlimmer.current = glimmer ? { caught: state.echoesCaught } : null;
  }, [glimmer]); // eslint-disable-line react-hooks/exhaustive-deps
  const catchTheEcho = useCallback(choice => {
    let caught = null;
    update(s => { const result = catchEcho(s, Math.random, choice); caught = result.effect; return result.state; });
    if (caught?.step && !caught.done) playTrail(here, caught.step);
    else if (caught?.done) {
      toast('echo', 'The trail ends here', `The last light gave ${formatAmount(caught.amount)} salvage.`);
      playCaught(here);
    } else if (caught) {
      const effect = ECHO_EFFECTS[caught.id];
      toast('echo', effect.name, caught.id === 'cache' ? `+${formatAmount(caught.amount)} salvage` : effect.description);
      playCaught(here);
    }
  }, [update, toast, here]);
  const onBuyBuilding = useCallback((id, amount) => {
    update(s => { playBuild(BUILDING_BY_ID[id].era, (s.buildings[id] || 0) + amount); return buyBuilding(s, id, amount); });
  }, [update]);
  const onBuyUpgrade = useCallback(id => { update(s => { playImprove(here); return buyUpgrade(s, id); }); }, [update, here]);
  const onBuyAll = useCallback(() => { update(s => { playImprove(here); return buyAffordableUpgrades(s); }); }, [update, here]);
  const onTurn = useCallback((vow = null) => { update(s => turnCycle(s, vow)); setChapterCard(null); playCycle(); game.save(); }, [update, game]);
  const onBuyMemory = useCallback(id => { update(s => { playImprove(here); return buyMemoryUpgrade(s, id); }); }, [update, here]);

  const onBuyDepth = useCallback(() => update(s => { playImprove(here); return buyDepth(s); }), [update, here]);
  const onSight = useCallback(era => update(s => noticeSight(s, era)), [update]);
  const onBreakVow = useCallback(() => update(breakVow), [update]);

  const setBuyMode = useCallback(buyMode => changeSettings({ buyMode }), [changeSettings]);
  const toggleMusic = () => { changeSettings({ music: !settings.music }); startAmbient(); };
  useShortcuts({
    ' ': () => digRef.current?.(),
    f: () => { if (state.dig.seam) digRef.current?.(true); },
    g: () => { if (state.echo.active) catchTheEcho(); },
    h: () => { if (state.echo.active?.pair) catchTheEcho(1); },
    l: () => lookRef.current?.(),
    u: () => { if (getAvailableUpgrades(state).some(u => getUpgradeCost(state, u.id) <= state.salvage)) onBuyAll(); },
    b: () => setBuyMode(BUY_MODES[(BUY_MODES.indexOf(settings.buyMode) + 1) % BUY_MODES.length]),
    m: toggleMusic,
    building: index => {
      const building = BUILDINGS.filter(b => isBuildingRevealed(state, b.id)).reverse()[index];
      if (!building) return;
      const amount = settings.buyMode === 'max' ? Math.max(1, getMaxAffordable(state, building.id)) : settings.buyMode;
      if (getBuildingCost(state, building.id, amount) <= state.salvage) onBuyBuilding(building.id, amount);
    },
  });

  const musicTheme = SCORE[here]?.name;
  return (
    <div className={`app era-${state.era}${settings.lowPower ? ' low-power' : ''}`} style={{ '--chapter': CHAPTERS[state.era].color }}>
      <header className="topbar">
        <h1>The Ruins Remember</h1>
        <span className="era-label">Era {state.era} · {ERA_NAMES[state.era]}</span>
        <button type="button" className="music-toggle" aria-pressed={settings.music} onClick={toggleMusic}>
          <span aria-hidden="true">♪</span> <span className="music-word">Music </span>{settings.music ? 'on' : 'off'}
        </button>
      </header>
      {game.warning && <p className="warning" role="alert">{game.warning}</p>}
      <main className={`layout show-${mobileView}`}>
        <section className="ruins" aria-label="The ruins">
          <div className="counter">
            <p className="salvage" aria-live="off"><span>{formatAmount(state.salvage)}</span> salvage</p>
            <p className="rate">{formatNumber(sps)}<span className="long"> per second</span><span className="short">/s</span> · {formatNumber(clickValue)}<span className="long"> per dig</span><span className="short">/dig</span></p>
          </div>
          <RuinsCanvas digRef={digRef} lookRef={lookRef} state={state} era={here} clickValue={clickValue} showNumbers={settings.numbers} onDig={dig} onCatchEcho={catchTheEcho} onSight={onSight} lowPower={settings.lowPower}>
            {chapterCard && <ChapterCard key={chapterCard.id} era={chapterCard.era} sooner={chapterCard.sooner} onDone={() => setChapterCard(null)} />}
            {here !== state.era && <button type="button" className="visiting" onClick={() => setVisit(null)}>Remembering {ERA_NAMES[here]} <span>Return</span></button>}
          </RuinsCanvas>
          {state.vow && <VowBanner state={state} />}
          <Buffs state={state} />
          <Ticker era={state.era} cycles={state.cycles} message={state.message} last={state.last} />
          <Settlement buildings={state.buildings} />
        </section>
        <nav className="mobile-nav" aria-label="Sections">
          {[['store', 'Store'], ['journal', 'Journal']].map(([id, label]) => (
            <button key={id} type="button" className={mobileView === id ? 'active' : ''} aria-pressed={mobileView === id} onClick={() => { setMobileView(id); window.scrollTo(0, 0); }}>{label}</button>
          ))}
        </nav>
        <Store state={state} mode={settings.buyMode} onMode={setBuyMode} onBuyAll={onBuyAll} onBuyBuilding={onBuyBuilding} onBuyUpgrade={onBuyUpgrade} />
        <Journal state={state} here={here} onVisit={era => setVisit({ era, from: state.era, cycle: state.cycles })} tab={tab} onTab={setTab} onTurn={onTurn} onBuyMemory={onBuyMemory} onBuyDepth={onBuyDepth} onBreakVow={onBreakVow}
          audio={{ status: musicStatus, theme: musicTheme }} settings={settings} onSettings={changeSettings}
          onExport={() => exportSave(state)} onImport={game.importText} onReset={game.reset}
          onRewriteMessage={() => setStory('ending')} />
        <Toasts toasts={toasts} onDismiss={id => setToasts(list => list.filter(t => t.id !== id))} />
      </main>
      {game.welcome != null && (
        <Modal title="The ruins remember you" onClose={game.dismissWelcome}>
          <p>The Ruins Remember has been rebuilt as a clicker. Dig by hand, build, and let the cycle turn.</p>
          <p>Your earlier civilization is not forgotten: you begin with <strong>{game.welcome} memories</strong>, which multiply all production. Spend them on lessons in The Cycle tab.</p>
        </Modal>
      )}
      {game.away && !game.welcome && (
        <Modal title="While you were away" onClose={game.dismissAway}>
          <p className="away-line">{AWAY_LINES[Math.floor(game.away.seconds) % AWAY_LINES.length]}</p>
          <p className="away-total"><strong>+{formatAmount(game.away.earned)}</strong> salvage in {formatTime(game.away.seconds)}</p>
          {game.away.eraAfter > game.away.eraBefore && <p>Your civilization reached a new era: {ERA_NAMES[game.away.eraAfter]}.</p>}
        </Modal>
      )}
      {story === 'firstCycle' && !game.welcome && (
        <StoryModal id="firstCycle" onClose={() => setStory(null)}>
          <p className="muted">Spend your memories in The Cycle tab of the journal.</p>
        </StoryModal>
      )}
      {!game.welcome && !game.away && (story === 'ending' || (canLeaveMessage(state) && !state.message && !endingDeferred && !story)) && (
        <StoryModal id="ending" action={state.message ? 'Keep it' : 'Not yet'}
          onClose={() => { setStory(null); setEndingDeferred(true); }}>
          <EndingChoice current={state.message} onChoose={id => {
            update(s => leaveMessage(s, id));
            setStory('epilogue');
          }} />
        </StoryModal>
      )}
      {story === 'epilogue' && state.message && (
        getPendingMemories(state) > 0 ? (
          <StoryModal id="epilogue" action={`Let the cycle turn (+${formatAmount(getPendingMemories(state))} memories)`}
            onClose={() => { setStory(null); onTurn(null); toast('era', 'The cycle turns', 'Your message waits in the ruins for whoever comes next.'); }}
            secondary={{ label: 'Stay a while', onClick: () => setStory(null) }}>
            <Epilogue state={state} />
          </StoryModal>
        ) : (
          <StoryModal id="epilogue" action="Stay a while" onClose={() => setStory(null)}>
            <Epilogue state={state} />
          </StoryModal>
        )
      )}
    </div>
  );
}
