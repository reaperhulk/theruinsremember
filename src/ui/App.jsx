import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ACHIEVEMENT_BY_ID, BUILDINGS, BUILDING_BY_ID, ECHO_EFFECTS, ERA_NAMES, ERA_THRESHOLDS, UPGRADE_BY_ID } from '../game/data.js';
import {
  breakVow, buyAffordableUpgrades, buyBuilding, buyDepth, buyMemoryUpgrade, buyUpgrade, canLeaveMessage, catchEcho, click, getAdvice, getAvailableUpgrades, getBuffDuration, getBuildingCost, getBuyAmount, getClickValue, getPendingMemories, getSps, getRelicDigs, getRelicReward, getStrikeDigs, strikeSeam, getUpgradeCost, isBuildingRevealed, getCrossroads, learnSong, getWaitingRoads, leaveMessage, noticeSight, openParcel, petAnimal, showRelic, takeRoad, turnCycle,
} from '../game/engine.js';
import { exportSave } from '../game/save.js';
import { AWAY_LINES, BEYOND_TEXT, BURIALS, CHAPTERS, DISCOVERIES, HOWL_LINES, getSight, peopleOf, pickDiscovery, pickPetLine, pickVoice } from '../game/lore.js';
import { RELIC_BY_ID, SHELF_BONUS, SHELVES } from '../game/relics.js';
import { TUNES } from '../game/tunes.js';
import { VOW_BY_ID } from '../game/vows.js';
import { SCORE } from './score.js';
import {
  getMusicStatus, playAchievement, playBuild, playCaught, playCycle, playDig, playDiscovery, playEra, playFaded, playGlimmer, playHandle, playImprove, playRefused, playRelic, playPet, playSpeak, playStrike, playTrail,
  setBackground, setMuted, setMusicEnabled, setMusicEra, setVolumes, startAmbient, subscribeMusic, syncAudioVisibility, unlockAudio,
} from './AudioManager.js';
import { midwinterOf } from './scenes/midwinter.js';
import { festivalOf } from './scenes/seasons.js';
import { RuinsCanvas } from './RuinsCanvas.jsx';
import { useStayAwake } from './useStayAwake.js';
import { Settlement } from './Settlement.jsx';
import { Store } from './Store.jsx';
import { BUY_MODES, canVibrate, useSettings } from './settings.js';
import { Crossroads, EndingChoice, Epilogue, Modal, StoryModal } from './Dialogs.jsx';
import { StoryArt } from './StoryArt.jsx';
import { Icon } from './icons.jsx';
import { Journal } from './Journal.jsx';
import { useBack } from './useBack.js';
import { useGame } from './useGame.js';
import { formatAmount, formatCount, formatNumber, formatTime, setScientific } from './format.js';
import { QUICK, useShift, useShortcuts } from './useShortcuts.js';

// Notices that carry a line of story stay long enough to read it.
const TOAST_TIME = { era: 9000, discovery: 9000, relic: 6500, achievement: 4500 };

// A civilization that inherits enough skips whole ages. They still go by, this
// many milliseconds each, once the old world has gone under.
const RISE = 1500, SINK = 2300;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// How long a wanderer stays in each age.
const WANDER_EVERY = 90000;

// A slow ticker of things found in the ruins, from every era reached so far.
// Phones have room for two lines, so they get the short ones.
const TICKER_SHORT = 104;
// How many lines pass before one can come back.
const TICKER_MEMORY = 24;
// Stands in for the last thing announced when a save has just been imported.
const IMPORTED = {};

function Ticker({ era, cycles, message, last, strata, voice }) {
  const [line, setLine] = useState(() => DISCOVERIES[1][0]);
  const recent = useRef([DISCOVERIES[1][0]]);
  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 700px)');
    const remnants = BUILDINGS.map(b => ({ owned: last?.buildings[b.id] || 0, plural: b.plural })).filter(b => b.owned > 1);
    const found = { era, cycles, message, remnants, names: strata.filter(layer => layer.name).map(layer => layer.name), festival: festivalOf() };
    const fits = text => !recent.current.includes(text) && !(narrow.matches && text.length > TICKER_SHORT);
    const pick = () => {
      let next = pickDiscovery(found);
      for (let tries = 0; !fits(next) && tries < 80; tries++) next = pickDiscovery(found);
      recent.current = [...recent.current.slice(-(TICKER_MEMORY - 1)), next];
      setLine(next);
    };
    // A new game opens on the first line. Whoever is pointed at goes first.
    if (voice) setLine(voice.text);
    else if (era > 1 || cycles) pick();
    const timer = setInterval(pick, 20000);
    return () => clearInterval(timer);
  }, [era, cycles, message, last, strata, voice]);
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

const eraCard = ({ era, sooner }) => ({
  small: `Era ${era}`, title: ERA_NAMES[era], text: `${CHAPTERS[era].title}. ${CHAPTERS[era].discovery}`,
  note: sooner >= 1 && `${formatTime(sooner)} sooner than last cycle`,
});

// Whoever just went into the ground, and what this cycle starts with.
const cycleCard = ({ cycle, memories, vow, plans }, layer) => ({
  small: `Cycle ${cycle + 1} begins, over`, title: peopleOf(layer), text: `They had ${formatTime(layer.time)} here. ${BURIALS[cycle % BURIALS.length]}`,
  note: vow ? `${VOW_BY_ID[vow].name}: ${VOW_BY_ID[vow].rule}` : plans ? `You know where the plans for the ${BUILDING_BY_ID[plans].name} are.` : `${formatAmount(memories)} memor${memories === 1 ? 'y' : 'ies'} carried forward`,
});

// A new era or a new cycle, announced across the ruins themselves.
function ChapterCard({ small, title, text, note, onDone }) {
  const done = useRef(onDone);
  useEffect(() => { const timer = setTimeout(() => done.current(), 7000); return () => clearTimeout(timer); }, []);
  return (
    <div className="chapter-card" role="status">
      <small>{small}</small>
      <strong>{title}</strong>
      <span>{text}</span>
      {note && <em>{note}</em>}
    </div>
  );
}

function Buffs({ state }) {
  const { buffs } = state;
  const what = buff => (buff.building ? `${state.buildings[buff.building]} ${BUILDING_BY_ID[buff.building].plural} · ×${buff.production.toFixed(1)}` : ECHO_EFFECTS[buff.id].perLeft ? `production ×${buff.production.toFixed(1)}` : ECHO_EFFECTS[buff.id].short);
  if (!buffs.length) return null;
  return (
    <div className="buffs">
      {buffs.map(buff => (
        <span key={buff.id} className={`buff buff-${buff.id}`} style={{ '--left': `${Math.min(100, buff.remaining / getBuffDuration(state, ECHO_EFFECTS[buff.id].duration) * 100)}%` }}>
          {ECHO_EFFECTS[buff.id].name} · {what(buff)} · {Math.ceil(buff.remaining)}s
        </span>
      ))}
    </div>
  );
}

// Notices never take input, so they can't cover a button mid-click, and leave
// by themselves. On phones they lie over the caption, and never over the store.
function Toasts({ toasts }) {
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.kind}${t.icon ? ` with-icon era-${t.era}` : ''}`}>
          {t.icon && <Icon id={t.icon} />}
          {t.title && <strong>{t.title}</strong>}
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
}

// The same phones as in index.css.
const PHONES = window.matchMedia('(max-width: 560px), (max-width: 700px) and (min-height: 480px)');
const onPhones = listener => { PHONES.addEventListener('change', listener); return () => PHONES.removeEventListener('change', listener); };

export function App() {
  const game = useGame();
  const { state, update } = game;
  const [settings, changeSettings] = useSettings();
  const [tab, setTab] = useState('chronicle');
  const [mobileView, setMobileView] = useState('store');
  setScientific(settings.scientific);
  const digRef = useRef(null);
  const lookRef = useRef(null);
  const petRef = useRef(null);
  const stoneRef = useRef(null);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);
  const [story, setStory] = useState(null);
  // The page after everything is found waits for any other story to be read.
  const [lastPage, setLastPage] = useState(false);
  const [chapterCard, setChapterCard] = useState(null);
  // An earlier place being visited from the journal. Only what is seen and heard
  // goes there; the game stays in the present, and anything new calls you back.
  const [visit, setVisit] = useState(null);
  // Sitting a while: only the ruins, filling the window.
  const [sitting, setSitting] = useState(false);
  const [wandering, setWandering] = useState(false);
  // The ages a new cycle opens with, rising one after another: { era, cycle }.
  const [rising, setRising] = useState(null);
  useStayAwake(sitting);
  const here = visit?.from === state.era && visit.cycle === state.cycles ? visit.era : state.era;
  // At a crossroads, once the player has walked up to the signpost.
  const [deciding, setDeciding] = useState(false);
  const waiting = getWaitingRoads(state), crossroads = waiting[0] ?? null;
  const [endingDeferred, setEndingDeferred] = useState(false);
  const seenLog = useRef(state.log.length ? state.log[state.log.length - 1] : null);
  const musicStatus = useSyncExternalStore(subscribeMusic, getMusicStatus);

  const toast = useCallback((kind, title, text, art) => {
    const id = ++toastId.current;
    setToasts(list => {
      // Achievements often arrive together; they share one notice.
      const open = kind === 'achievement' && list.find(t => t.kind === kind);
      if (!open) {
        const notice = { id, kind, title, text, names: [title], ...art };
        return kind === 'achievement' ? [notice, ...list] : [...list.slice(-1), notice];
      }
      const names = [...open.names, title];
      const more = names.length > 3 ? ` · and ${names.length - 3} more` : '';
      return [{ id, kind, title: `${names.length} achievements`, text: names.slice(0, 3).join(' · ') + more, names }, ...list.filter(t => t !== open)];
    });
    setTimeout(() => setToasts(list => list.filter(t => t.id !== id)), TOAST_TIME[kind] || 5000);
  }, []);

  // Announce whatever the engine logged since the last render.
  useEffect(() => {
    const log = state.log;
    // Someone else's past, just imported, is not news.
    if (seenLog.current === IMPORTED) { seenLog.current = log.at(-1) ?? null; return; }
    const start = seenLog.current ? log.lastIndexOf(seenLog.current) + 1 : 0;
    const fresh = log.slice(start);
    seenLog.current = log[log.length - 1] || null;
    for (const entry of fresh) {
      if (entry.kind === 'era') {
        setChapterCard({ ...eraCard(entry), id: ++toastId.current });
        playEra(entry.era);
      } else if (entry.kind === 'discovery') {
        const discovery = UPGRADE_BY_ID[entry.id];
        toast('discovery', `Discovery: ${discovery.name}`, discovery.text, { icon: 'discovery', era: discovery.era });
        playDiscovery();
      } else if (entry.kind === 'relic') {
        const relic = RELIC_BY_ID[entry.id];
        toast('relic', `Relic found: ${relic.name}`, relic.text, { icon: relic.id, era: relic.era });
      } else if (entry.kind === 'shelf') {
        toast('discovery', `Shelf complete: ${SHELVES[entry.era].name}`, `${SHELVES[entry.era].text} Finding one of them again is now worth ×${SHELF_BONUS}.`, { icon: 'chronicle', era: entry.era });
        playDiscovery();
      } else if (entry.kind === 'visitor') {
        toast('discovery', 'Someone was here', `There is more of “${CHAPTERS[entry.era].title}” in the Chronicle. She may still be standing by the ring.`, { icon: 'chronicle', era: entry.era });
        playDiscovery();
      } else if (entry.kind === 'whole') {
        setTimeout(() => setLastPage(true), 2500);
      } else if (entry.kind === 'sight') {
        toast('discovery', getSight(entry).name, getSight(entry).text, { icon: 'sight', era: entry.era });
        playDiscovery();
      } else if (entry.kind === 'song') {
        const { name, text } = TUNES[entry.era];
        toast('discovery', `A tune learned: ${name}`, `${text}${entry.amount ? ` The ring gives up ${formatAmount(entry.amount)} salvage.` : ''}`, { icon: 'song', era: entry.era });
      } else if (entry.kind === 'parcel') {
        toast('discovery', 'A parcel, left by the ring', `Scarves for everyone, one in your size, and ${formatAmount(entry.amount)} salvage. The label is in your handwriting.`, { icon: 'chronicle', era: here });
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
      } else if (entry.kind === 'cycle') {
        // News of the last civilization goes into the ground with it.
        setToasts([]);
        const card = { ...cycleCard(entry, state.strata.at(-1)), id: ++toastId.current };
        // Let the old world finish falling before the words arrive.
        if (entry.cycle === 1) setTimeout(() => setStory('firstCycle'), 2300);
        else {
          setTimeout(() => setChapterCard(card), 1500);
          if (state.era > 2 && !calm()) { setVisit({ era: 1, from: state.era, cycle: state.cycles }); setRising({ era: state.era, cycle: state.cycles }); }
        }
      } else if (entry.kind === 'achievement') {
        const achievement = ACHIEVEMENT_BY_ID[entry.id];
        toast('achievement', achievement.name, `Achievement. ${achievement.description}`);
        playAchievement(here);
      }
    }
  }, [state.log, state.era, state.strata, state.cycles, here, toast]);

  useEffect(() => {
    if (!rising) return undefined;
    let at = 1, timer = null;
    const climb = () => {
      at++;
      playTrail(rising.era, at - 1);
      if (at >= rising.era) { setVisit(null); setRising(null); return; }
      setVisit({ era: at, from: rising.era, cycle: rising.cycle });
      timer = setTimeout(climb, RISE);
    };
    timer = setTimeout(climb, SINK);
    return () => clearTimeout(timer);
  }, [rising]);

  useEffect(() => {
    setVolumes(settings.effectsVolume, settings.musicVolume, settings.ambienceVolume);
    setMusicEnabled(settings.music);
    setMuted(settings.muted);
    setBackground(settings.background);
  }, [settings.muted, settings.background, settings.effectsVolume, settings.musicVolume, settings.ambienceVolume, settings.music]);
  // The music rises while the player digs, and again while a glimmer's gift lasts.
  const digs = useRef(state.clicks);
  const [digging, setDigging] = useState(false);
  useEffect(() => { digs.current = state.clicks; }, [state.clicks]);
  useEffect(() => {
    let last = digs.current;
    const timer = setInterval(() => { setDigging(digs.current - last >= 6); last = digs.current; }, 4000);
    return () => clearInterval(timer);
  }, []);
  const sounding = rising ? state.era : here;
  const activity = state.buffs.length ? 2 : digging ? 1 : 0;
  useEffect(() => { setMusicEra(sounding, state.cycles, activity); }, [sounding, state.cycles, activity]);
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
  const [count, word] = formatCount(state.salvage);

  // Dig once, or strike the open seam. Returns the relic this freed, and what the strike gave.
  const dig = useCallback(aimed => {
    let freed = null;
    let strike = null;
    update(s => {
      const hit = aimed && s.dig.seam;
      const next = hit ? strikeSeam(s) : click(s);
      if (hit) { strike = { digs: getStrikeDigs(s), amount: next.clickEarned - s.clickEarned }; playStrike(here, s.dig.chain); }
      if (next.relics !== s.relics) freed = { id: s.dig.relic, first: !s.relics[s.dig.relic], amount: getRelicReward(s), geode: s.dig.geode };
      playDig(here, s.dig.progress / getRelicDigs(s), s.dig.geode);
      if (freed) {
        if (strike) strike.amount -= freed.amount;
        playRelic(here, freed.first || freed.geode);
      }
      return next;
    });
    if (canVibrate && settings.vibration && (freed || strike)) navigator.vibrate(freed ? [15, 40, 45] : 14);
    if (freed?.geode) toast('discovery', 'A geode', `Crystal all the way through.${freed.amount ? ` With the relic, it held +${formatAmount(freed.amount)} salvage.` : ''}`, { icon: 'discovery', era: here });
    return { freed, strike };
  }, [update, toast, here, settings.vibration]);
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
      playCaught(here, 'trail');
    } else if (caught) {
      const effect = ECHO_EFFECTS[caught.id];
      const { plural } = BUILDING_BY_ID[caught.building] || {};
      toast('echo', effect.name, caught.id === 'cache' ? `+${formatAmount(caught.amount)} salvage` : plural ? `Your ${plural} work as one: production +5% for each of them, up to 80. Build more while it lasts.` : effect.description);
      playCaught(here, caught.id);
    }
  }, [update, toast, here]);
  const onBuyBuilding = useCallback((id, amount) => {
    update(s => { playBuild(BUILDING_BY_ID[id].era, (s.buildings[id] || 0) + amount); return buyBuilding(s, id, amount); });
  }, [update]);
  const onBuyUpgrade = useCallback(id => { update(s => { playImprove(here); return buyUpgrade(s, id); }); }, [update, here]);
  const onBuyAll = useCallback(() => { update(s => { playImprove(here); return buyAffordableUpgrades(s); }); }, [update, here]);
  const onTurn = useCallback((vow = null, plans = null, name = null) => { update(s => turnCycle(s, vow, plans, name)); setChapterCard(null); playCycle(); game.save(); }, [update, game]);
  const onBuyMemory = useCallback(id => { update(s => { playImprove(here); return buyMemoryUpgrade(s, id); }); }, [update, here]);

  const onBuyDepth = useCallback(() => update(s => { playImprove(here); return buyDepth(s); }), [update, here]);
  const onSight = useCallback(id => update(s => noticeSight(s, id)), [update]);
  const onParcel = useCallback(() => update(s => openParcel(s, midwinterOf())), [update]);
  const onTakeRoad = useCallback((era, which) => {
    // Later cycles come to several at once, and answer them one after the other.
    update(s => { const next = takeRoad(s, era, which); setDeciding(getCrossroads(next) !== null); return next; });
    playImprove(here);
  }, [update, here]);
  const pressed = useRef({ index: null, at: -Infinity });
  // Point at the visitor and she says what she would do in your place.
  const present = useRef(state);
  useEffect(() => { present.current = state; });
  const onVisitor = useCallback(() => {
    const advice = getAdvice(present.current);
    const worth = advice && advice.payback + advice.wait < 86400;
    const name = worth && (advice.kind === 'building' ? `the next ${BUILDING_BY_ID[advice.id].name}` : UPGRADE_BY_ID[advice.id].name);
    toast('discovery', 'She looks at the camp, then at you',
      !worth ? '“You have built enough. Come and sit down.”'
        : advice.wait ? `“Save for ${name}. It is worth the wait.”`
          : `“I would start with ${name}. It ${advice.payback < 5 ? 'will have paid for itself before I finish saying so' : `earns its keep in ${formatTime(Math.ceil(advice.payback))}`}.”`, { icon: 'chronicle', era: here });
    playSpeak(here, 3, 'I would start with that one.');
  }, [toast, here]);
  const [voice, setVoice] = useState(null);
  // Who has said their first line. Asked again, they say another.
  const spoken = useRef({});
  const onVoice = useCallback((age, i, back) => {
    const { vow, cycles, roads, strata, shown } = present.current;
    const who = `${age}:${i}`;
    const text = pickVoice({ era: age, who: i, vow, cycles, roads, back: back ? strata.at(-1) ?? {} : null, again: spoken.current[who], shown });
    spoken.current[who] = !spoken.current[who];
    setVoice({ era: here, text });
    playSpeak(here, i, text.slice(text.indexOf('“') + 1));
  }, [here]);
  const onPet = useCallback((who, find) => {
    update(s => petAnimal(s, who));
    setVoice({ era: here, text: pickPetLine(who, present.current.cycles, find) });
    playPet(who);
  }, [update, here]);
  const onShowRelic = useCallback(id => { update(s => showRelic(s, id)); if (id) playHandle(id); }, [update]);
  // Pointed at, the relic by the ring says again what it is.
  const onShown = useCallback(() => {
    const { shown } = present.current;
    setVoice({ era: here, text: RELIC_BY_ID[shown].text });
    playHandle(shown);
  }, [here]);
  const onSong = useCallback((era, heard) => {
    update(s => learnSong(s, era));
    if (heard) setVoice({ era, text: HOWL_LINES[Math.floor(Math.random() * HOWL_LINES.length)] });
  }, [update]);
  const onImport = text => { game.importText(text); seenLog.current = IMPORTED; };
  const onBreakVow = useCallback(() => update(breakVow), [update]);

  const shift = useShift();
  const phone = useSyncExternalStore(onPhones, () => PHONES.matches);
  const buyMode = shift && settings.buyMode === 1 ? 10 : settings.buyMode;
  // Whoever is sitting can let the ruins take them from one age to the next.
  const wander = () => {
    if (!wandering) setVisit({ era: here % state.highestEra + 1, from: state.era, cycle: state.cycles });
    setWandering(!wandering);
  };
  const getUp = () => {
    if (wandering) setVisit(null);
    setWandering(false); setSitting(false);
  };
  useBack(sitting, getUp);
  // Back from the journal is to the store, on phones that show one at a time.
  useBack(phone && mobileView === 'journal' && !sitting, () => setMobileView('store'));
  useEffect(() => {
    if (!wandering) return undefined;
    const timer = setInterval(() => {
      const { era, highestEra, cycles } = present.current;
      setVisit(last => ({ era: (last?.from === era && last.cycle === cycles ? last.era : era) % highestEra + 1, from: era, cycle: cycles }));
    }, WANDER_EVERY);
    return () => clearInterval(timer);
  }, [wandering]);
  const setBuyMode = useCallback(mode => changeSettings({ buyMode: mode }), [changeSettings]);
  // With everything muted, the button by the title brings the sound back.
  const toggleMusic = () => { changeSettings(settings.muted ? { muted: false } : { music: !settings.music }); startAmbient(); };
  useShortcuts({
    ' ': repeat => digRef.current?.(false, repeat),
    f: () => { if (state.dig.seam) digRef.current?.(true); },
    g: () => { if (state.echo.active) catchTheEcho(); },
    h: () => { if (state.echo.active?.pair) catchTheEcho(1); },
    l: () => lookRef.current?.(),
    p: () => petRef.current?.(),
    stone: which => stoneRef.current?.(which),
    u: () => { if (getAvailableUpgrades(state).some(u => getUpgradeCost(state, u.id) <= state.salvage)) onBuyAll(); },
    b: () => setBuyMode(BUY_MODES[(BUY_MODES.indexOf(settings.buyMode) + 1) % BUY_MODES.length]),
    m: toggleMusic,
    ...(crossroads && !sitting && { c: () => setDeciding(true) }),
    n: () => { changeSettings({ muted: !settings.muted }); startAmbient(); },
    z: () => (sitting ? getUp() : setSitting(true)),
    ...(sitting && { escape: getUp, ...(state.highestEra > 1 && { w: wander }) }),
    building: index => {
      // Pressed quickly, a key goes on meaning what it did, whatever is discovered meanwhile.
      const now = performance.now(), last = pressed.current;
      const building = last.index === index && now - last.at < QUICK && isBuildingRevealed(state, last.building.id) ? last.building
        : BUILDINGS.filter(b => isBuildingRevealed(state, b.id)).reverse()[index];
      if (!building) return;
      pressed.current = { index, building, at: now };
      const amount = getBuyAmount(state, building.id, buyMode);
      if (getBuildingCost(state, building.id, amount) <= state.salvage) onBuyBuilding(building.id, amount);
      else playRefused();
    },
  });

  const musicTheme = SCORE[here]?.name;
  return (
    <div className={`app era-${state.era}${settings.lowPower ? ' low-power' : ''}${sitting ? ' sitting' : ''}`} style={{ '--chapter': CHAPTERS[state.era].color }}>
      <header className="topbar">
        <h1>The Ruins Remember</h1>
        <span className="era-label"><span className="long">Era </span>{state.era} · {ERA_NAMES[state.era]}</span>
        <button type="button" className="music-toggle" aria-pressed={settings.music && !settings.muted} onClick={toggleMusic}>
          <span aria-hidden="true">♪</span> {settings.muted ? 'muted' : <><span className="music-word">Music </span>{settings.music ? 'on' : 'off'}</>}
        </button>
      </header>
      {game.warning && <p className="warning" role="alert">{game.warning}{game.takeOver && <> <button type="button" onClick={game.takeOver}>Play here</button></>}</p>}
      <main className={`layout show-${mobileView}`}>
        <section className="ruins" aria-label="The ruins">
          <div className="counter">
            <p className="salvage" aria-live="off">
              <span className="long" translate="no">{count}</span><span className="short" translate="no">{word ? formatAmount(state.salvage) : count}</span> {word && <i className="long">{word} </i>}salvage
            </p>
            <p className="rate"><span translate="no">{formatNumber(sps)}</span><span className="long"> per second</span><span className="short">/s</span> · <span translate="no">{formatNumber(clickValue)}</span><span className="long"> per dig</span><span className="short">/dig</span></p>
          </div>
          <RuinsCanvas digRef={digRef} lookRef={lookRef} petRef={petRef} stoneRef={stoneRef} state={state} era={here} clickValue={clickValue} showNumbers={settings.numbers} onDig={dig} onCatchEcho={catchTheEcho} onSight={onSight} onParcel={onParcel} onVisitor={onVisitor} onVoice={onVoice} onPet={onPet} onShown={onShown} onSong={onSong} rising={!!rising} sitting={sitting} hold={settings.hold} lowPower={settings.lowPower}>
            {chapterCard && <ChapterCard key={chapterCard.id} {...chapterCard} onDone={() => setChapterCard(null)} />}
            {crossroads && !sitting && <button type="button" className="signpost" onClick={() => setDeciding(true)}><Icon id="signpost" /> A crossroads</button>}
            {here !== state.era && !wandering && (
              <button type="button" className="visiting" onClick={() => { setVisit(null); setRising(null); }}>{rising ? '' : 'Remembering '}{ERA_NAMES[here]} <span>{rising ? 'Skip ahead' : 'Return'}</span></button>
            )}
          </RuinsCanvas>
          {sitting && (
            <div className="get-up">
              {state.highestEra > 1 && <button type="button" aria-pressed={wandering} onClick={wander}>{wandering ? 'Stay here' : 'Wander'}</button>}
              <button type="button" onClick={getUp}>Back to work</button>
            </div>
          )}
          {state.vow && <VowBanner state={state} />}
          <Buffs state={state} />
          <Ticker era={state.era} cycles={state.cycles} message={state.message} last={state.last} strata={state.strata} voice={voice?.era === here ? voice : null} />
          {phone && <Toasts toasts={toasts} />}
          <Settlement buildings={state.buildings} together={state.buffs.find(buff => buff.building)?.building} />
        </section>
        <nav className="mobile-nav" aria-label="Sections">
          {[['store', 'Store'], ['journal', 'Journal']].map(([id, label]) => (
            <button key={id} type="button" className={mobileView === id ? 'active' : ''} aria-pressed={mobileView === id} onClick={() => { setMobileView(id); window.scrollTo(0, 0); }}>{label}</button>
          ))}
        </nav>
        <Store state={state} mode={buyMode} slow={settings.hold} onMode={setBuyMode} onBuyAll={onBuyAll} onBuyBuilding={onBuyBuilding} onBuyUpgrade={onBuyUpgrade} />
        <Journal state={state} here={here} onVisit={era => { setRising(null); setVisit({ era, from: state.era, cycle: state.cycles }); }} onSit={() => setSitting(true)} tab={tab} onTab={setTab} onTurn={onTurn} onBuyMemory={onBuyMemory} onBuyDepth={onBuyDepth} onBreakVow={onBreakVow} onShowRelic={onShowRelic}
          audio={{ status: musicStatus, theme: musicTheme }} settings={settings} onSettings={changeSettings}
          onExport={() => exportSave(state)} onImport={onImport} onReset={game.reset} replaced={game.replaced}
          onRewriteMessage={() => setStory('ending')} />
        {!phone && <Toasts toasts={toasts} />}
      </main>
      {game.welcome != null && (
        <Modal title="The ruins remember you" onClose={game.dismissWelcome}>
          <p>The Ruins Remember has been rebuilt as a clicker. Dig by hand, build, and let the cycle turn.</p>
          <p>Your earlier civilization is not forgotten: you begin with <strong>{game.welcome} memories</strong>, which multiply all production. Spend them on lessons in The Cycle tab.</p>
        </Modal>
      )}
      {game.away && !game.welcome && (
        <Modal art={<StoryArt id="away" />} title="While you were away" className="away" onClose={game.dismissAway}>
          <p className="away-line">{AWAY_LINES[Math.floor(game.away.seconds) % AWAY_LINES.length]}</p>
          <p className="away-total"><strong>+{formatAmount(game.away.earned)}</strong> salvage in {formatTime(game.away.seconds)}</p>
          {game.away.eraAfter > game.away.eraBefore && <p>Your civilization reached a new era: {ERA_NAMES[game.away.eraAfter]}.</p>}
        </Modal>
      )}
      {deciding && crossroads && !story && !game.welcome && !game.away && <Crossroads key={crossroads} era={crossroads} more={waiting.length - 1} cycles={state.cycles} last={state.last?.roads?.[crossroads]} walked={state.walked} onTake={onTakeRoad} onClose={() => setDeciding(false)} />}
      {story === 'firstCycle' && !game.welcome && (
        <StoryModal id="firstCycle" onClose={() => setStory(null)}>
          <p className="muted">Spend your memories in The Cycle tab of the journal.</p>
        </StoryModal>
      )}
      {lastPage && !story && !game.welcome && !game.away && <StoryModal id="whole" action="Stay a while" onClose={() => setLastPage(false)} />}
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
