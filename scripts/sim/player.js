// A simulated player. It uses only the public engine API and acts only during
// its persona's attention windows.
import {
  buyBuilding, buyDepth, buyMemoryUpgrade, buyUpgrade, catchEcho, click, createState, getAvailableMemories,
  getAvailableUpgrades, getBaseSps, getBuildingCost, getBestBuilding, getClickValue, getMemoryMultiplier, getPendingMemories,
  getTotalMemories, getUpgradeCost, getCrossroads, takeRoad, strikeSeam, previewUpgrade, isBuildingRevealed, isMemoryUpgradeAvailable, tick, advanceOffline, turnCycle,
} from '../../src/game/engine.js';
import { BUILDINGS, MEMORY_UPGRADES } from '../../src/game/data.js';
import { getQuestion } from '../../src/game/roads.js';

export function seededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function options(state, persona) {
  const list = [];
  const sps = getBaseSps(state), dig = getClickValue(state);
  // Value of an option = extra salvage per second it brings, counting the
  // persona's own clicking.
  const gain = next => (getBaseSps(next) - sps) + persona.cps * (getClickValue(next) - dig);
  for (const building of BUILDINGS) {
    if (!isBuildingRevealed(state, building.id)) continue;
    const cost = getBuildingCost(state, building.id);
    const probe = { ...state, buildings: { ...state.buildings, [building.id]: (state.buildings[building.id] || 0) + 1 } };
    list.push({ kind: 'building', id: building.id, cost, value: gain(probe) });
  }
  if (persona.upgrades) {
    for (const upgrade of getAvailableUpgrades(state)) {
      const cost = getUpgradeCost(state, upgrade.id);
      let value = gain(previewUpgrade(state, upgrade.id));
      // Upgrades with no direct yield (echo upgrades) are bought once cheap.
      if (value <= 0) value = persona.upgrades === 'all' || cost < getBaseSps(state) * 60 ? getBaseSps(state) * 0.01 + 1e-9 : 0;
      list.push({ kind: 'upgrade', id: upgrade.id, cost, value });
    }
  }
  return list.filter(o => o.value > 0);
}

// Buy the best-payback option repeatedly; save up when it is not affordable
// yet, unless something cheaper pays for itself before the best arrives.
export function decide(state, persona, counters) {
  for (let guard = 0; guard < 500; guard++) {
    const list = options(state, persona);
    if (!list.length) break;
    const income = Math.max(1e-9, getBaseSps(state) + persona.cps * getClickValue(state));
    const score = o => o.cost / o.value + Math.max(0, o.cost - state.salvage) / income;
    list.sort((a, b) => score(a) - score(b));
    const best = list[0];
    if (best.cost > state.salvage) {
      const all = persona.upgrades === 'all' && list.find(o => o.kind === 'upgrade' && o.cost <= state.salvage);
      if (!all) break;
      state = buyUpgrade(state, all.id);
    } else {
      state = best.kind === 'building' ? buyBuilding(state, best.id) : buyUpgrade(state, best.id);
    }
    counters.actions++;
    counters.purchases++;
  }
  return state;
}

// At a crossroads, take whatever brings the most right away. Where neither
// does, someone who closes the game cares about being away, and anyone else
// takes the second road.
function chooseRoads(state, persona, counters) {
  for (let era = getCrossroads(state); era; era = getCrossroads(state)) {
    const { answers } = getQuestion(era, state.cycles);
    const [first, second] = answers.map(which => { const next = takeRoad(state, era, which); return getBaseSps(next) + persona.cps * getClickValue(next); });
    state = takeRoad(state, era, first > second || (first === second && persona.sessions?.mode === 'closed') ? answers[0] : answers[1]);
    counters.actions++;
  }
  return state;
}

const MEMORY_ORDER = MEMORY_UPGRADES.map(u => u.id);

function spendMemories(state, counters) {
  for (const id of MEMORY_ORDER) {
    if (!isMemoryUpgradeAvailable(state, id)) continue;
    const next = buyMemoryUpgrade(state, id);
    if (next !== state) { state = next; counters.actions++; }
  }
  for (let next = buyDepth(state); next !== state; next = buyDepth(state)) { state = next; counters.actions++; }
  return state;
}

// Turn the cycle once it would at least double production (what the cycle
// screen previews), is worth at least 10 memories, and the run has had time
// to matter. A run that has shown nothing new for ten minutes has said what it
// had to say: then a quarter more production is reason enough.
const STALLED = 600;
function shouldTurnCycle(state, sinceNew) {
  const pending = getPendingMemories(state);
  const total = getTotalMemories(state);
  const wanted = sinceNew >= STALLED ? 1.25 : 2;
  return pending >= 10 && state.runTime >= 1800 && getMemoryMultiplier(state, total + pending) >= wanted * getMemoryMultiplier(state, total);
}

// Of two glimmers, take the one a player would: more production over a cache,
// digging power only if they dig, and cheaper buildings last.
function choosePair(state) {
  const order = ['remembrance', 'goodCompany', 'lastCrew', 'ancientHands', 'cache', 'looseEarth', 'familiarGround'];
  const { pair } = state.echo.active;
  return pair && order.indexOf(pair[1]) < order.indexOf(pair[0]) ? 1 : 0;
}

// Bury the plans for whatever produced the most this time.
function choosePlans(state) {
  const { echo: _, ...buildings } = state.buildings;
  return state.cycles ? getBestBuilding({ ...state, buildings }) : null;
}

export function simulate(persona, { seed = 1, horizon = persona.horizon, onCycle } = {}) {
  const rng = seededRng(seed);
  let state = createState(0);
  const counters = { actions: 0, clicks: 0, purchases: 0, echoes: 0, cycles: 0, sessions: 0, active: 0, longestWait: 0 };
  let lastPurchaseActive = 0;
  // Attention spent in the first 8 hours without buying anything, or without
  // anything new appearing (a building, an upgrade or a new relic).
  const WINDOW = 8 * 3600;
  const gaps = { purchase: 0, novelty: 0 };
  let seen = new Set();
  const relicsSeen = new Set();
  let lastBuyAt = 0;
  let lastNewAt = 0;
  const noticeNew = () => {
    let fresh = false;
    for (const building of BUILDINGS) if (isBuildingRevealed(state, building.id) && !seen.has(building.id)) { seen.add(building.id); fresh = true; }
    for (const upgrade of getAvailableUpgrades(state)) if (!seen.has(upgrade.id)) { seen.add(upgrade.id); fresh = true; }
    for (const relic of Object.keys(state.relics)) if (!relicsSeen.has(relic)) { relicsSeen.add(relic); fresh = true; }
    return fresh;
  };
  const eraTimes = { 1: 0 };
  const cycleTimes = [];
  // How long each new run takes to recover what the previous run ended with,
  // as a fraction of that previous run's length.
  const recoveries = [];
  let chase = null;
  let time = 0;
  let clickCarry = 0;
  let nextDecision = 0;
  const sessions = persona.sessions;
  const record = () => {
    if (chase && state.runEarned >= chase.target) {
      recoveries.push((time - chase.start) / chase.length);
      chase = null;
    }
    for (let era = 2; era <= 10; era++) if (eraTimes[era] === undefined && state.highestEra >= era) eraTimes[era] = time;
  };
  const activeStep = seconds => {
    for (let s = 0; s < seconds && time < horizon; s++) {
      clickCarry += persona.cps;
      const clicks = Math.floor(clickCarry);
      if (clicks > 0) {
        state = click(state, clicks, rng);
        clickCarry -= clicks;
        counters.clicks += clicks;
        counters.actions += clicks;
      }
      if (state.dig.seam && rng() < (persona.strikeChance || 0)) {
        state = strikeSeam(state, rng);
        counters.clicks++;
        counters.actions++;
      }
      if (state.echo.active && rng() < persona.echoChance) {
        state = catchEcho(state, rng, choosePair(state)).state;
        counters.echoes++;
        counters.actions++;
      }
      if (time >= nextDecision) {
        const bought = counters.purchases;
        state = decide(chooseRoads(state, persona, counters), persona, counters);
        if (counters.purchases > bought) lastPurchaseActive = counters.active;
        if (noticeNew()) lastNewAt = counters.active;
        if (time < WINDOW) {
          if (counters.purchases > bought) lastBuyAt = counters.active;
          gaps.purchase = Math.max(gaps.purchase, counters.active - lastBuyAt);
          if (counters.active - lastNewAt > gaps.novelty) {
            gaps.novelty = counters.active - lastNewAt;
            gaps.noveltyAt = { time, era: state.era, runTime: state.runTime, cycle: counters.cycles };
          }
        }
        // Longest stretch of attention spent with nothing worth buying.
        counters.longestWait = Math.max(counters.longestWait, counters.active - lastPurchaseActive);
        if (shouldTurnCycle(state, counters.active - lastNewAt)) {
          onCycle?.({ time, state });
          chase = { target: state.runEarned, length: time - (cycleTimes.at(-1) ?? 0), start: time };
          state = spendMemories(turnCycle(state, null, choosePlans(state)), counters);
          // A new run brings its opening content back into view.
          seen = new Set();
          cycleTimes.push(time);
          counters.cycles++;
          counters.actions++;
        }
        nextDecision = time + persona.decisionEvery;
      }
      state = tick(state, 1, rng);
      time++;
      counters.active++;
      record();
    }
  };
  while (time < horizon) {
    counters.sessions++;
    activeStep(sessions ? sessions.active : horizon - time);
    if (!sessions || time >= horizon) break;
    const away = Math.min(sessions.away, horizon - time);
    if (sessions.mode === 'closed') state = advanceOffline(state, away, rng).state;
    else for (let s = 0; s < away; s += 5) state = tick(state, Math.min(5, away - s), rng);
    time += away;
    record();
  }
  return {
    horizon,
    eraTimes,
    cycleTimes,
    recoveries,
    gaps,
    relics: relicsSeen.size,
    finalEra: state.era,
    highestEra: state.highestEra,
    memories: getTotalMemories(state),
    availableMemories: getAvailableMemories(state),
    pendingMemories: getPendingMemories(state),
    totalEarned: state.totalEarned,
    ...counters,
  };
}
