// Pure game logic. Every function takes a state and returns a new one (or the
// same object when nothing changed); nothing here touches the browser.
import { ERA_NAMES,
  ACHIEVEMENTS, BUILDINGS, BUILDING_BY_ID, COST_SCALE, ECHO_EFFECTS, ECHO_LIFETIME, KIN_BONUS, PAIR_CHANCE, PAIR_FROM, PAIR_LIFETIME,
  ARCHIVE_RATE, DEPTH, tierBonus, ECHO_SPAWN_MAX, ECHO_SPAWN_MIN, ERA_COUNT, ERA_THRESHOLDS, MEMORY_DIVISOR, TIER_COUNTS,
  MEMORY_UPGRADES, MEMORY_UPGRADE_BY_ID, UPGRADES, UPGRADE_BY_ID,
} from './data.js';
import { MESSAGES } from './lore.js';
import { CROSSROADS, getQuestion, getRoadEffects } from './roads.js';
import { TUNES } from './tunes.js';
import { VOW_BUILDING_LIMIT, VOWS, VOW_BY_ID, VOW_NEW_ERAS, VOW_OLDER_BONUS } from './vows.js';
import { GEODE_CHANCE, GEODE_SECONDS, RELICS, RELIC_BY_ID, RELIC_DIGS_STEP, RELIC_DIG_BONUS, RELIC_EASY_FINDS, RELIC_FIRST_DIGS, RELIC_MAX_DIGS, RELIC_NEW_CHANCE, RELIC_REWARD_DIGS, RELIC_REWARD_SECONDS, SEAM_CHANCE, SEAM_DIGS, SEAM_FROM_CLICKS, SEAM_MAX_CHAIN, SEAM_PROGRESS, SEAM_SECONDS, SHELF_BONUS } from './relics.js';

export const SAVE_VERSION = 1;

// What the message left at the ending does for every later cycle.
const MESSAGE_MEMORY_STRENGTH = 1.25; // warn: memories multiply production 25% more
const MESSAGE_CLICK_SHARE = 0.05; // welcome: each dig adds 5% of a second's production
// What buildings raised from the last civilization's plans cost, against the usual.
const PLANS_PRICE = 0.5;
const MESSAGE_INHERITANCE = 0.01; // guide: each cycle starts with 1% of the last one's salvage

export function createState(now = Date.now()) {
  return {
    version: SAVE_VERSION,
    salvage: 0,
    runEarned: 0,
    totalEarned: 0,
    clicks: 0,
    clickEarned: 0,
    buildings: {},
    upgrades: {},
    achievements: {},
    era: 1,
    highestEra: 1,
    buffs: [],
    echo: { timer: 120, active: null },
    echoesCaught: 0,
    trails: 0,
    // The relic being dug out, and every one freed so far.
    dig: { relic: RELICS[0].id, geode: false, progress: 0, seam: null, chain: 0 },
    relics: {},
    strikes: 0,
    geodes: 0,
    // The passers-by noticed: 1–10 by era, then the second one of each.
    sights: {},
    songs: {},
    // The latest era in which the visitor has been seen, about halfway through.
    visitor: 0,
    // Which of the animals by the ring have been petted.
    pets: {},
    // The last year whose midwinter parcel has been opened.
    parcel: 0,
    // Whether everything there is to find has been found, and the last page read.
    whole: false,
    memories: 0,
    bonusMemories: 0,
    memoryUpgrades: {},
    // Levels of the lesson that never ends.
    depth: 0,
    // The vow this cycle is lived under, and every vow kept.
    vow: null,
    vows: {},
    // The building whose plans the last civilization buried for this one.
    plans: null,
    cycles: 0,
    // Which road was taken at each era's crossroads this cycle.
    roads: {},
    // Every road ever taken, as "era:which".
    walked: {},
    // When this cycle reached each era, and what the last one left behind.
    eraTimes: {},
    last: null,
    // One layer for each civilization already in the ground, oldest first.
    strata: [],
    // The relic standing by the ring, for everyone to see.
    shown: null,
    // The message left for the next civilization, chosen at the ending.
    message: null,
    runTime: 0,
    totalTime: 0,
    log: [],
    lastSaved: now,
  };
}

const STRATA_KEPT = 100;

// The building that made the most, which is what a civilization is known for.
export function getBestBuilding(state) {
  let best = null, most = 0;
  for (const { id } of BUILDINGS) {
    const made = count(state, id) * getBuildingUnitSps(state, id);
    if (made > most) { best = id; most = made; }
  }
  return best;
}

// What a civilization asked to be called, tidied, or null.
export const NAME_LENGTH = 28;
export function cleanName(name) {
  return typeof name === 'string' ? [...name.replace(/[\p{Cc}\p{Cn}\p{Cs}\s]+/gu, ' ').trim()].slice(0, NAME_LENGTH).join('').trim() || null : null;
}

// A fresh cycle keeps everything the ruins remember and nothing else.
function startCycle(state, vow = null, plans = null, name = null) {
  const fresh = createState(state.lastSaved);
  const buildings = state.memoryUpgrades.starterKit ? { scavenger: 10, camp: 10, foundry: 5 } : {};
  if (vow === 'onePath') delete buildings.camp;
  // Inherited salvage counts as recovered this cycle, so it reveals eras and
  // buildings, but it was already counted toward memories once.
  const inherited = vow ? 0 : Math.floor(state.runEarned * getInheritanceRate(state));
  return {
    ...fresh,
    buildings,
    salvage: inherited,
    runEarned: inherited,
    totalEarned: state.totalEarned,
    clicks: state.clicks,
    clickEarned: state.clickEarned,
    achievements: state.achievements,
    highestEra: state.highestEra,
    echoesCaught: state.echoesCaught,
    trails: state.trails,
    dig: state.dig,
    relics: state.relics,
    strikes: state.strikes,
    geodes: state.geodes,
    sights: state.sights,
    songs: state.songs,
    walked: state.walked,
    visitor: state.visitor,
    pets: state.pets,
    parcel: state.parcel,
    whole: state.whole,
    shown: state.shown,
    memories: state.memories,
    bonusMemories: state.bonusMemories,
    memoryUpgrades: state.memoryUpgrades,
    depth: state.depth,
    vow,
    plans,
    vows: state.vows,
    cycles: state.cycles,
    last: { buildings: state.buildings, roads: state.roads, eraTimes: state.eraTimes, earned: state.runEarned, time: state.runTime },
    strata: [...state.strata, { era: state.era, time: state.runTime, earned: state.runEarned, best: getBestBuilding(state), ...(name && { name }) }].slice(-STRATA_KEPT),
    message: state.message,
    totalTime: state.totalTime,
    log: state.log,
  };
}

const count = (state, id) => state.buildings[id] || 0;

export function getBuildingCount(state) {
  return Object.values(state.buildings).reduce((sum, n) => sum + n, 0);
}

export function getTotalMemories(state) {
  return state.memories + state.bonusMemories;
}

// Spent memories are always the price of the lessons owned, so changing or
// retiring a lesson refunds it automatically.
export function getSpentMemories(state) {
  let spent = MEMORY_UPGRADES.reduce((sum, u) => sum + (state.memoryUpgrades[u.id] ? u.cost : 0), 0);
  for (let level = 0; level < state.depth; level++) spent += getDepthCost(level);
  return spent;
}

export function getDepthCost(level) {
  return Math.round(DEPTH.cost * DEPTH.scale ** level);
}

export function getAvailableMemories(state) {
  return Math.max(0, getTotalMemories(state) - getSpentMemories(state));
}

// Everything the owned upgrades contribute, computed once per upgrade set.
const upgradeEffectCache = new WeakMap();
function upgradeEffects(upgrades) {
  let effects = upgradeEffectCache.get(upgrades);
  if (effects) return effects;
  effects = { tiers: {}, kin: {}, global: 1, archivists: 0, clickDoublers: 0, clickShares: 0 };
  for (const id of Object.keys(upgrades)) if (UPGRADE_BY_ID[id]) addEffect(effects, UPGRADE_BY_ID[id]);
  upgradeEffectCache.set(upgrades, effects);
  return effects;
}

function addEffect(effects, upgrade) {
  if (upgrade.kind === 'building') effects.tiers[upgrade.building] = (effects.tiers[upgrade.building] || 0) + 1;
  else if (upgrade.kind === 'kin') for (const id of upgrade.pair) effects.kin[id] = (effects.kin[id] || 1) * KIN_BONUS;
  else if (upgrade.kind === 'global' || upgrade.kind === 'discovery') effects.global *= upgrade.value;
  else if (upgrade.kind === 'archive') effects.archivists++;
  else if (upgrade.kind === 'clickDouble') effects.clickDoublers++;
  else if (upgrade.kind === 'clickShare') effects.clickShares++;
}

// The state as if an upgrade were owned, for weighing one against another. It
// is only good for reading production from: weighing hundreds of upgrades by
// copying the whole list each time is most of what a simulated player does.
export function previewUpgrade(state, upgradeId) {
  const known = upgradeEffects(state.upgrades);
  const effects = { ...known, tiers: { ...known.tiers }, kin: { ...known.kin } };
  addEffect(effects, UPGRADE_BY_ID[upgradeId]);
  const upgrades = {};
  upgradeEffectCache.set(upgrades, effects);
  return { ...state, upgrades };
}

// Permanent and run-long multipliers on all production, excluding echo buffs.
// Memories multiply production by 1 + k·√memories. The square root makes the
// first few memories count for a lot (10 memories ≈ ×2.6) without letting
// later cycles run away.
function getMemoryStrength(state) {
  const m = state.memoryUpgrades;
  return (m.deeperMemory ? 1 : m.deepMemory ? 0.75 : 0.5) * (state.message === 'warn' ? MESSAGE_MEMORY_STRENGTH : 1) * (state.vows.amnesia ? 1.25 : 1);
}

export function getMemoryMultiplier(state, memories = getTotalMemories(state)) {
  return 1 + getMemoryStrength(state) * Math.sqrt(memories);
}

// Share of the last cycle's recovered salvage a new cycle starts with.
export function getInheritanceRate(state) {
  const m = state.memoryUpgrades;
  return (m.inheritance ? 0.01 : m.headStart ? 0.001 : 0) + (state.message === 'guide' ? MESSAGE_INHERITANCE : 0) + (state.vows.haste ? 0.01 : 0);
}

export function getAchievementBonus(state) {
  return state.memoryUpgrades.resonance ? 0.02 : 0.01;
}

// Everything that multiplies all production, by where it comes from.
export function getMultiplierParts(state) {
  const achievements = Object.keys(state.achievements).length;
  const { global, archivists } = upgradeEffects(state.upgrades);
  return {
    memories: state.vow === 'amnesia' ? 1 : getMemoryMultiplier(state),
    lessons: DEPTH.bonus ** state.depth * (state.memoryUpgrades.unbrokenChain ? 1.5 : 1),
    achievements: 1 + getAchievementBonus(state) * achievements,
    archivists: (1 + ARCHIVE_RATE * achievements) ** archivists,
    improvements: global,
    roads: getRoadEffects(state.roads).production,
  };
}

export function getGlobalMultiplier(state) {
  const parts = getMultiplierParts(state);
  return parts.memories * parts.lessons * parts.achievements * parts.archivists * parts.improvements * parts.roads;
}

// The eras whose three relics have all been found.
const shelfCache = new WeakMap();
export function getFullShelves(state) {
  let full = shelfCache.get(state.relics);
  if (!full) {
    full = new Set(RELICS.map(relic => relic.era));
    for (const relic of RELICS) if (!state.relics[relic.id]) full.delete(relic.era);
    shelfCache.set(state.relics, full);
  }
  return full;
}

export function getBuildingMultiplier(state, buildingId) {
  const { tiers, kin } = upgradeEffects(state.upgrades);
  const building = BUILDING_BY_ID[buildingId];
  const older = building.era <= state.era - VOW_NEW_ERAS;
  if (older && state.vow === 'passingOn') return 0;
  return tierBonus(building) ** (tiers[buildingId] || 0) * (kin[buildingId] || 1) ** (state.vows.onePath ? 2 : 1) * (older && state.vows.passingOn ? VOW_OLDER_BONUS : 1);
}

function buffMultiplier(buffs, key) {
  return buffs.reduce((mult, buff) => mult * (buff[key] || 1), 1);
}

// What all the buildings make together, before global multipliers. Digging
// asks for this many times between purchases, so the last answer is kept.
const outputCache = new WeakMap();
function getOutput(state) {
  const { buildings, upgrades, era, vow, vows } = state;
  const known = outputCache.get(buildings);
  if (known && known.upgrades === upgrades && known.era === era && known.vow === vow && known.vows === vows) return known.output;
  let output = 0;
  for (const building of BUILDINGS) {
    const owned = count(state, building.id);
    if (owned) output += owned * building.sps * getBuildingMultiplier(state, building.id);
  }
  outputCache.set(buildings, { upgrades, era, vow, vows, output });
  return output;
}

// Salvage per second from buildings before echo buffs.
export function getBaseSps(state) {
  return getOutput(state) * getGlobalMultiplier(state);
}

// One building of this kind produces this much per second, before buffs.
export function getBuildingUnitSps(state, buildingId) {
  return BUILDING_BY_ID[buildingId].sps * getBuildingMultiplier(state, buildingId) * getGlobalMultiplier(state);
}

export function getSps(state) {
  return getBaseSps(state) * buffMultiplier(state.buffs, 'production');
}

export function getRelicsFound(state) {
  return Object.keys(state.relics).length;
}

export function getRelicDigBonus(state) {
  return 1 + RELIC_DIG_BONUS * getRelicsFound(state);
}

export function getClickValue(state) {
  if (state.vow === 'silence') return 0;
  const { clickDoublers, clickShares } = upgradeEffects(state.upgrades);
  const hands = state.memoryUpgrades.rememberedHands;
  const base = 2 ** clickDoublers * (hands ? 2 : 1);
  const strength = getRelicDigBonus(state) * getRoadEffects(state.roads).digs * (state.vows.silence ? 2 : 1);
  const handsBonus = state.buffs.reduce((sum, buff) => sum + (buff.clickSeconds || 0), 0) * getBaseSps(state);
  const welcome = state.message === 'welcome' ? MESSAGE_CLICK_SHARE : 0;
  return (base + getSps(state) * (0.01 * (clickShares + (hands ? 1 : 0) + getRoadEffects(state.roads).hands) + welcome)) * strength + handsBonus;
}

export function getStats(state) {
  return {
    sps: getSps(state),
    baseSps: getBaseSps(state),
    clickValue: getClickValue(state),
    buildingCount: getBuildingCount(state),
    globalMultiplier: getGlobalMultiplier(state),
  };
}

// --- Buildings -------------------------------------------------------------

function buildingDiscount(state, buildingId) {
  return (state.plans === buildingId ? PLANS_PRICE : 1) * (state.memoryUpgrades.ancestralDiscount ? 0.9 : 1) * (state.vows.scarcity ? 0.9 : 1) * getRoadEffects(state.roads).buildings * buffMultiplier(state.buffs, 'discount');
}

// How many more of a building this cycle allows.
export function getBuildingRoom(state, buildingId) {
  if (state.vow === 'onePath') {
    const { era } = BUILDING_BY_ID[buildingId];
    if (BUILDINGS.some(b => b.era === era && b.id !== buildingId && count(state, b.id) > 0)) return 0;
  }
  return state.vow === 'scarcity' ? Math.max(0, VOW_BUILDING_LIMIT - count(state, buildingId)) : Infinity;
}

// Total price of the next `amount` buildings of one kind.
export function getBuildingCost(state, buildingId, amount = 1) {
  const building = BUILDING_BY_ID[buildingId];
  if (!building || amount < 1 || amount > getBuildingRoom(state, buildingId)) return Infinity;
  const first = building.cost * COST_SCALE ** count(state, buildingId) * buildingDiscount(state, buildingId);
  return Math.ceil(first * (COST_SCALE ** amount - 1) / (COST_SCALE - 1));
}

export function getMaxAffordable(state, buildingId) {
  const building = BUILDING_BY_ID[buildingId];
  if (!building) return 0;
  const first = building.cost * COST_SCALE ** count(state, buildingId) * buildingDiscount(state, buildingId);
  let amount = Math.floor(Math.log(state.salvage * (COST_SCALE - 1) / first + 1) / Math.log(COST_SCALE));
  amount = Math.min(amount, getBuildingRoom(state, buildingId));
  while (amount > 0 && getBuildingCost(state, buildingId, amount) > state.salvage) amount--;
  return Math.max(0, amount);
}

// A building is shown once this run has earned enough to reveal its era.
export function isBuildingRevealed(state, buildingId) {
  const building = BUILDING_BY_ID[buildingId];
  return !!building && (building === BUILDINGS[0] || count(state, buildingId) > 0 || state.runEarned >= building.cost * 0.5);
}

export function buyBuilding(state, buildingId, amount = 1) {
  if (!BUILDING_BY_ID[buildingId] || !Number.isInteger(amount) || amount < 1) return state;
  const cost = getBuildingCost(state, buildingId, amount);
  if (cost > state.salvage) return state;
  const buildings = { ...state.buildings, [buildingId]: count(state, buildingId) + amount };
  return refresh({
    ...state,
    salvage: state.salvage - cost,
    buildings,
    buffs: state.buffs.map(buff => (buff.building === buildingId ? createBuff(buff.id, buff.remaining, buildingId, buildings) : buff)),
  });
}

// --- Upgrades --------------------------------------------------------------

export function getUpgradeCost(state, upgradeId) {
  const upgrade = UPGRADE_BY_ID[upgradeId];
  if (!upgrade) return Infinity;
  const m = state.memoryUpgrades;
  return Math.ceil(upgrade.cost * (state.vows.bareHands ? 0.85 : 1) * (m.thePattern ? 0.75 : 1) * getRoadEffects(state.roads).improvements * (m.rememberedBlueprints && upgrade.kind === 'building' ? 0.5 : 1));
}

const meets = (state, upgrade, achievements) => {
  const r = upgrade.requires;
  return !(r.building && count(state, r.building) < r.owned)
    && !(r.both && Object.entries(r.both).some(([id, owned]) => count(state, id) < owned))
    && !(r.earned && state.runEarned < r.earned)
    && !(r.era && state.era < r.era)
    && !(r.clicks && state.clicks < r.clicks)
    && !(r.echoes && state.echoesCaught < r.echoes)
    && !(r.achievements && achievements < r.achievements)
    && !state.upgrades[upgrade.id];
};

export function isUpgradeUnlocked(state, upgradeId) {
  const upgrade = UPGRADE_BY_ID[upgradeId];
  return !!upgrade && state.vow !== 'bareHands' && meets(state, upgrade, Object.keys(state.achievements).length);
}

export function getAvailableUpgrades(state) {
  if (state.vow === 'bareHands') return [];
  const achievements = Object.keys(state.achievements).length;
  return UPGRADES.filter(u => meets(state, u, achievements))
    .sort((a, b) => getUpgradeCost(state, a.id) - getUpgradeCost(state, b.id));
}

export function buyUpgrade(state, upgradeId) {
  if (!isUpgradeUnlocked(state, upgradeId)) return state;
  const cost = getUpgradeCost(state, upgradeId);
  if (cost > state.salvage) return state;
  const next = { ...state, salvage: state.salvage - cost, upgrades: { ...state.upgrades, [upgradeId]: true } };
  // Discoveries are story beats as well as upgrades.
  return refresh(UPGRADE_BY_ID[upgradeId].kind === 'discovery' ? addLog(next, { kind: 'discovery', id: upgradeId }) : next);
}

// Buy everything on offer that the salvage covers, cheapest first. New
// improvements revealed by a purchase are left for the player to look at.
export function buyAffordableUpgrades(state) {
  for (const upgrade of getAvailableUpgrades(state)) state = buyUpgrade(state, upgrade.id);
  return state;
}

// What would serve this civilization best: whatever earns back its price
// soonest, counting the time spent saving for it. Null when nothing would help.
export function getAdvice(state) {
  const sps = getBaseSps(state);
  let best = null;
  const weigh = (kind, id, cost, next) => {
    const payback = cost / (getBaseSps(next) - sps);
    const wait = cost > state.salvage ? (cost - state.salvage) / sps : 0;
    if (payback > 0 && payback + wait < (best ? best.payback + best.wait : Infinity)) best = { kind, id, payback, wait };
  };
  for (const { id } of BUILDINGS) {
    if (isBuildingRevealed(state, id)) weigh('building', id, getBuildingCost(state, id), { ...state, buildings: { ...state.buildings, [id]: count(state, id) + 1 } });
  }
  for (const { id } of getAvailableUpgrades(state)) weigh('upgrade', id, getUpgradeCost(state, id), previewUpgrade(state, id));
  return best;
}

// The next owned count that reveals an improvement for this building, and
// the count that revealed the last one.
export function getNextTier(state, buildingId) {
  const owned = count(state, buildingId);
  const next = TIER_COUNTS.find(n => n > owned);
  return next ? { next, previous: TIER_COUNTS.filter(n => n <= owned).pop() ?? 0 } : null;
}

// How many one press of the button asks for: a plain number, as many as the
// salvage covers ('max'), or just enough to reveal the next improvement ('next').
export function getBuyAmount(state, buildingId, mode) {
  if (mode === 'max') return Math.max(1, getMaxAffordable(state, buildingId));
  if (mode !== 'next') return mode;
  const tier = getNextTier(state, buildingId);
  return tier ? Math.max(1, Math.min(tier.next - count(state, buildingId), getBuildingRoom(state, buildingId))) : 1;
}

// --- Crossroads ------------------------------------------------------------

// The questions still waiting for an answer, by their eras, oldest first.
export function getWaitingRoads(state) {
  return state.cycles ? Object.keys(CROSSROADS).map(Number).filter(era => era <= state.era && state.roads[era] === undefined) : [];
}

// The oldest of them, or null.
export const getCrossroads = state => getWaitingRoads(state)[0] ?? null;

export function takeRoad(state, era, which) {
  if (!state.cycles || !CROSSROADS[era] || !getQuestion(era, state.cycles).answers.includes(which) || era > state.era || state.roads[era] !== undefined) return state;
  return refresh(addLog({ ...state, roads: { ...state.roads, [era]: which }, walked: { ...state.walked, [`${era}:${which}`]: true } }, { kind: 'road', era, which }));
}

// --- Earning ---------------------------------------------------------------

function earn(state, amount) {
  if (!(amount > 0)) return state;
  return { ...state, salvage: state.salvage + amount, runEarned: state.runEarned + amount, totalEarned: state.totalEarned + amount };
}

export function getEraForEarned(earned) {
  let era = 1;
  for (let next = 2; next <= ERA_COUNT; next++) if (earned >= ERA_THRESHOLDS[next]) era = next;
  return era;
}

// Halfway through an era, on the scale people feel.
export function getEraMiddle(era) {
  const from = Math.max(100, ERA_THRESHOLDS[era]);
  return Math.sqrt(from * (ERA_THRESHOLDS[era + 1] ?? from * 1e4));
}

// What the ruins still keep to themselves, by kind.
export function getUnfound(state) {
  return {
    relics: RELICS.length - getRelicsFound(state),
    sights: SIGHT_COUNT - Object.keys(state.sights).length,
    vows: VOWS.length - Object.keys(state.vows).length,
    message: state.message ? 0 : 1,
  };
}

function addLog(state, entry) {
  return { ...state, log: [...state.log, { ...entry, time: state.totalTime }].slice(-40) };
}

// Era and achievement bookkeeping after anything that changes the economy.
function refresh(state) {
  let next = state;
  const era = Math.max(next.era, getEraForEarned(next.runEarned));
  if (era !== next.era) {
    const eraTimes = { ...next.eraTimes };
    for (let reached = next.era + 1; reached <= era; reached++) {
      eraTimes[reached] = next.runTime;
      const sooner = (next.last?.eraTimes[reached] ?? 0) - next.runTime;
      next = addLog(next, { kind: 'era', era: reached, first: reached > next.highestEra, ...(sooner > 0 && { sooner }) });
    }
    next = { ...next, era, eraTimes, highestEra: Math.max(next.highestEra, era) };
  }
  // Someone has been here, and has a passage in the chronicle.
  if (next.era > next.visitor && next.runEarned >= getEraMiddle(next.era)) next = addLog({ ...next, visitor: next.era }, { kind: 'visitor', era: next.era });
  if (next.message && !next.whole && Object.values(getUnfound(next)).every(left => left === 0)) next = addLog({ ...next, whole: true }, { kind: 'whole' });
  // Further than the ruins remember anyone going, noted once a cycle.
  if (next.last && !next.last.passed && next.last.earned > 0 && next.runEarned > next.last.earned) {
    next = addLog({ ...next, last: { ...next.last, passed: true } }, { kind: 'beyond', sooner: next.last.time - next.runTime });
  }
  next = checkVow(next);
  return checkAchievements(next);
}

// A vow is kept the moment its goal is reached, and quietly lapses if its
// time runs out. Either way the cycle carries on without the rule.
function checkVow(state) {
  const vow = VOW_BY_ID[state.vow];
  if (!vow) return state;
  if (vow.limit && state.runTime > vow.limit) return addLog({ ...state, vow: null }, { kind: 'vowBroken', id: vow.id });
  if (state.era < vow.goal) return state;
  return addLog({ ...state, vow: null, vows: { ...state.vows, [vow.id]: true } }, { kind: 'vow', id: vow.id });
}

// Two things pass behind the ruins of each era: one from the first, and one
// that only those who have turned the cycle see. The second kind are numbered
// after all of the first.
export const SIGHT_COUNT = ERA_COUNT * 2;
export const getSightId = (era, later) => (later ? era + ERA_COUNT : era);

// Notice one of them, in an era you have reached.
export function noticeSight(state, id) {
  if (!Number.isInteger(id) || id < 1 || id > SIGHT_COUNT || state.sights[id]) return state;
  const later = id > ERA_COUNT, era = later ? id - ERA_COUNT : id;
  if (era > state.highestEra || (later && !state.cycles)) return state;
  return refresh(addLog({ ...state, sights: { ...state.sights, [id]: true } }, { kind: 'sight', era, ...(later && { later }) }));
}

// Play a place's tune back to it. Each is learned once, and unearths something.
const SONG_SECONDS = 180;
export function learnSong(state, era) {
  if (!TUNES[era] || era > state.highestEra || state.songs[era]) return state;
  const amount = getBaseSps(state) * SONG_SECONDS;
  return refresh(addLog({ ...earn(state, amount), songs: { ...state.songs, [era]: true } }, { kind: 'song', era, amount }));
}

// Pet the dog, or be allowed to pet the cat. Only the first time is written down.
export const ANIMALS = { dog: true, cat: true };
export function petAnimal(state, who) {
  if (!Object.hasOwn(ANIMALS, who) || state.pets[who]) return state;
  return refresh(addLog({ ...state, pets: { ...state.pets, [who]: true } }, { kind: 'pet', who }));
}

// Stand a relic by the ring, or, with none named, take it back to its shelf.
export function showRelic(state, id = null) {
  if (id === state.shown || (id !== null && !(Object.hasOwn(state.relics, id) && state.relics[id] > 0))) return state;
  return { ...state, shown: id };
}

// What is in the parcel somebody leaves by the ring each midwinter.
const PARCEL_SECONDS = 600;
export function openParcel(state, year) {
  if (!(year > state.parcel)) return state;
  const amount = getBaseSps(state) * PARCEL_SECONDS;
  return refresh(addLog({ ...earn(state, amount), parcel: year }, { kind: 'parcel', amount }));
}

function checkAchievements(state) {
  let earned = null;
  let stats = null;
  for (const achievement of ACHIEVEMENTS) {
    if (state.achievements[achievement.id]) continue;
    stats ??= getStats(state);
    if (achievement.measure(state, stats) >= achievement.goal) (earned ??= []).push(achievement.id);
  }
  if (!earned) return state;
  let next = { ...state, achievements: { ...state.achievements, ...Object.fromEntries(earned.map(id => [id, true])) } };
  for (const id of earned) next = addLog(next, { kind: 'achievement', id });
  return next;
}

// Dig by hand. `times` batches clicks made within one frame.
export function click(state, times = 1, rng = Math.random) {
  if (!Number.isInteger(times) || times < 1) return state;
  const value = getClickValue(state) * times;
  const next = { ...earn(state, value), clicks: state.clicks + times, clickEarned: state.clickEarned + value };
  return refresh(openSeam(loosen(next, times, rng), times, rng));
}

// Wear away the crust, freeing as many relics as that reaches.
function loosen(state, digs, rng) {
  let next = state;
  let progress = state.dig.progress + digs * buffMultiplier(state.buffs, 'digs');
  while (progress >= getRelicDigs(next)) {
    progress -= getRelicDigs(next);
    next = freeRelic(next, rng);
  }
  return { ...next, dig: { ...next.dig, progress } };
}

// --- Seams -----------------------------------------------------------------

// Positions are in the crust's own space, one unit from its center to its edge.
function openSeam(state, digs, rng) {
  if (state.dig.seam || state.clicks < SEAM_FROM_CLICKS || rng() >= 1 - (1 - SEAM_CHANCE) ** digs) return state;
  const angle = rng() * Math.PI * 2;
  const reach = 0.3 + rng() * 0.45;
  return { ...state, dig: { ...state.dig, seam: { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, age: 0 } } };
}

// How many digs the next strike is worth.
export function getStrikeDigs(state) {
  return (SEAM_DIGS + Math.min(SEAM_MAX_CHAIN, state.dig.chain)) * getRoadEffects(state.roads).strikes;
}

// Hit the open seam: a dig, and then some. Buffs only apply to the dig itself.
export function strikeSeam(state, rng = Math.random) {
  if (!state.dig.seam) return state;
  const value = getClickValue(state) + (getStrikeDigs(state) - 1) * getClickValue(withoutBuffs(state));
  const next = {
    ...earn(state, value), clicks: state.clicks + 1, clickEarned: state.clickEarned + value, strikes: state.strikes + 1,
    dig: { ...state.dig, seam: null, chain: state.dig.chain + 1 },
  };
  return refresh(loosen(next, SEAM_PROGRESS, rng));
}

const withoutBuffs = state => (state.buffs.length ? { ...state, buffs: [] } : state);

// --- Relics ----------------------------------------------------------------

// Digs needed to free the buried relic.
export function getRelicDigs(state) {
  return Math.ceil(Math.min(RELIC_MAX_DIGS, RELIC_FIRST_DIGS + RELIC_DIGS_STEP * getRelicsFound(state)) * getRoadEffects(state.roads).relicDigs);
}

// What freeing the buried relic would give. Buffs don't count, so nothing is
// gained by timing it, and under the Vow of Stillness relics are all it gives.
export function getRelicReward(state) {
  if (state.vow === 'silence') return 0;
  const { id, era } = RELIC_BY_ID[state.dig.relic];
  const digs = getClickValue(withoutBuffs(state)) * RELIC_REWARD_DIGS;
  if (!state.relics[id]) return digs + getBaseSps(state) * RELIC_REWARD_SECONDS;
  return digs * (getFullShelves(state).has(era) ? SHELF_BONUS : 1) + (state.dig.geode ? getBaseSps(state) * GEODE_SECONDS : 0);
}

// The next relic comes from an era this civilization has reached: sometimes
// one nobody has found yet, the newest eras first, and otherwise a familiar
// one, which may lie in a geode.
function buryRelic(state, rng) {
  const reached = RELICS.filter(relic => relic.era <= state.era);
  const unfound = reached.filter(relic => !state.relics[relic.id]);
  const newest = unfound.filter(relic => relic.era === unfound.at(-1).era);
  const known = reached.filter(relic => state.relics[relic.id]);
  const fresh = newest.length && (known.length < RELIC_EASY_FINDS || rng() < RELIC_NEW_CHANCE);
  const pool = fresh ? newest : known;
  const relic = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))].id;
  return { relic, geode: !fresh && rng() < GEODE_CHANCE };
}

function freeRelic(state, rng) {
  const id = state.dig.relic;
  const amount = getRelicReward(state);
  const first = !state.relics[id];
  let next = { ...earn(state, amount), clickEarned: state.clickEarned + amount, relics: { ...state.relics, [id]: (state.relics[id] || 0) + 1 } };
  if (first) next = addLog(next, { kind: 'relic', id, amount });
  const { era } = RELIC_BY_ID[id];
  if (first && getFullShelves(next).has(era)) next = addLog(next, { kind: 'shelf', era });
  return { ...next, geodes: next.geodes + (state.dig.geode ? 1 : 0), dig: { ...next.dig, ...buryRelic(next, rng), progress: 0, seam: null } };
}

// --- Echoes ----------------------------------------------------------------

function resonance(state) {
  return (state.upgrades.faintResonance ? 2 : 1) * (state.upgrades.clearResonance ? 2 : 1);
}

export function getEchoLifetime(state) {
  return ECHO_LIFETIME * resonance(state) * getRoadEffects(state.roads).patience;
}

function nextEchoDelay(state, rng = Math.random) {
  const delay = ECHO_SPAWN_MIN + rng() * (ECHO_SPAWN_MAX - ECHO_SPAWN_MIN);
  return delay / resonance(state) / (state.memoryUpgrades.echoSense ? 1.5 : 1) / (state.vows.darkness ? 1.25 : 1) / getRoadEffects(state.roads).glimmers;
}

export function getBuffDuration(state, seconds) {
  return seconds * (state.upgrades.lastingEcho ? 2 : 1) * (state.memoryUpgrades.lingeringEcho ? 1.5 : 1) * getRoadEffects(state.roads).gifts;
}

// The kinds of building there are enough of to keep each other company.
const getCrowds = state => BUILDINGS.filter(b => count(state, b.id) >= ECHO_EFFECTS.goodCompany.from);

// How many buildings the last civilization left, for those who remember it.
export const getLeft = state => (state.last && state.vow !== 'amnesia' ? Object.values(state.last.buildings).reduce((sum, n) => sum + n, 0) : 0);

function pickCrowd(state, rng) {
  const crowds = getCrowds(state);
  let roll = rng() * crowds.reduce((sum, b) => sum + count(state, b.id), 0);
  return (crowds.find(b => (roll -= count(state, b.id)) < 0) || crowds.at(-1)).id;
}

// Ancient Hands is held back until the Digital Age so a lucky first echo
// cannot skip the opening eras.
function pickEchoEffect(state, rng, except = []) {
  const effects = Object.entries(ECHO_EFFECTS).filter(([id]) => (id !== 'ancientHands' || state.era >= 3) && (id !== 'goodCompany' || getCrowds(state).length) && (id !== 'lastCrew' || getLeft(state)) && !except.includes(id));
  let roll = rng() * effects.reduce((sum, [, effect]) => sum + effect.weight, 0);
  for (const [id, effect] of effects) {
    roll -= effect.weight;
    if (roll < 0) return id;
  }
  return effects[0][0];
}

// The next glimmer, or a pair to choose between once a few have been caught.
function lightEcho(state, rng) {
  const echo = { x: 0.15 + rng() * 0.7, y: 0.15 + rng() * 0.7, remaining: getEchoLifetime(state) };
  if (state.echoesCaught < PAIR_FROM || rng() >= PAIR_CHANCE * getRoadEffects(state.roads).pairs) return echo;
  const first = pickEchoEffect(state, rng, ['trail']);
  return { x: 0.27, y: echo.y * 0.7, remaining: echo.remaining * PAIR_LIFETIME, pair: [first, pickEchoEffect(state, rng, ['trail', first])] };
}

// What a cache would hold if it were opened now.
export function getCacheAmount(state) {
  return Math.min(state.salvage * 0.15, getBaseSps(state) * 900) * getRoadEffects(state.roads).caches + 13;
}

// Catch the visible echo, or the chosen one of a pair. Returns the new state
// and what it gave.
export function catchEcho(state, rng = Math.random, choice = 0) {
  if (!state.echo.active) return { state, effect: null };
  if (state.echo.active.trail) return followTrail(state, rng);
  const { pair } = state.echo.active;
  const effectId = pair ? pair[choice] ?? pair[0] : pickEchoEffect(state, rng);
  const effect = ECHO_EFFECTS[effectId];
  let next = { ...state, echo: { timer: nextEchoDelay(state, rng), active: null }, echoesCaught: state.echoesCaught + 1 };
  let amount = 0, building = null;
  if (effectId === 'cache') {
    amount = getCacheAmount(state);
    next = earn(next, amount);
  } else if (effectId === 'trail') {
    next = { ...next, echo: { timer: 0, active: trailLight(1, rng) } };
  } else {
    building = effectId === 'goodCompany' ? pickCrowd(state, rng) : null;
    const buff = createBuff(effectId, getBuffDuration(state, effect.duration), building, state.buildings, getLeft(state));
    next = { ...next, buffs: [...next.buffs.filter(b => b.id !== effectId), buff] };
  }
  next = addLog(next, { kind: 'echo', effect: effectId, amount });
  return { state: refresh(next), effect: { id: effectId, amount, ...(building && { building }) } };
}

// A buff carries whatever its effect changes: production, digs, prices.
export function createBuff(id, remaining, building = null, buildings = {}, left = 0) {
  const { production, clickSeconds, digs, discount, perBuilding, perLeft, most } = ECHO_EFFECTS[id];
  if (perBuilding) return { id, remaining, building, production: 1 + perBuilding * Math.min(most, buildings[building] || 0) };
  if (perLeft) return { id, remaining, production: 1 + perLeft * Math.min(most, left) };
  return { id, remaining, ...(production && { production }), ...(clickSeconds && { clickSeconds }), ...(digs && { digs }), ...(discount && { discount }) };
}

function trailLight(step, rng) {
  return { x: 0.12 + rng() * 0.76, y: 0.14 + rng() * 0.62, remaining: ECHO_EFFECTS.trail.lifetime, trail: step };
}

function followTrail(state, rng) {
  const { steps, stepSeconds } = ECHO_EFFECTS.trail;
  const step = state.echo.active.trail;
  const amount = getBaseSps(state) * stepSeconds * step + 10 * step;
  const done = step >= steps;
  const next = {
    ...earn(state, amount),
    trails: state.trails + (done ? 1 : 0),
    echo: done ? { timer: nextEchoDelay(state, rng), active: null } : { timer: 0, active: trailLight(step + 1, rng) },
  };
  return { state: refresh(next), effect: { id: 'trail', step, done, amount } };
}

// --- Time ------------------------------------------------------------------

export function getOfflineEfficiency(state) {
  const m = state.memoryUpgrades;
  return (m.nothingIsLost ? 1 : m.ruinsWait ? 0.5 : m.patientRuins ? 0.25 : 0.1) + getRoadEffects(state.roads).away;
}

// Production over `dt` seconds, split at each buff's expiry.
function integrate(state, dt, efficiency) {
  const base = getBaseSps(state) * efficiency;
  let buffs = state.buffs;
  let earned = 0;
  let left = dt;
  while (left > 0) {
    const step = Math.min(left, ...buffs.map(b => b.remaining));
    earned += base * buffMultiplier(buffs, 'production') * step;
    buffs = buffs.map(b => ({ ...b, remaining: b.remaining - step })).filter(b => b.remaining > 1e-9);
    left -= step;
  }
  return { earned, buffs };
}

// Advance the game by dt seconds. Offline time produces at reduced efficiency
// and never shows echoes, since nobody is there to catch them.
export function tick(state, dt, rng = Math.random, { offline = false } = {}) {
  if (!(dt > 0)) return state;
  const { earned, buffs } = integrate(state, dt, offline ? getOfflineEfficiency(state) : 1);
  let next = earn({ ...state, buffs, runTime: state.runTime + dt, totalTime: state.totalTime + dt }, earned);
  let { timer, active } = state.echo;
  if (offline) {
    active = null;
    timer = Math.max(30, timer - dt);
  } else if (active) {
    const remaining = active.remaining - dt;
    if (remaining <= 0) {
      active = null;
      timer = nextEchoDelay(state, rng);
    } else active = { ...active, remaining };
  } else if (state.vow !== 'darkness') {
    timer -= dt;
    if (timer <= 0) {
      active = lightEcho(state, rng);
      timer = 0;
    }
  }
  const { seam } = state.dig;
  if (seam) {
    const age = seam.age + dt;
    next.dig = offline || age >= SEAM_SECONDS ? { ...state.dig, seam: null, chain: 0 } : { ...state.dig, seam: { ...seam, age } };
  }
  next = { ...next, echo: { timer, active } };
  return refresh(next);
}

// Catch up after the game was closed. Production is linear between purchases,
// so any gap is resolved in one step.
export function advanceOffline(state, seconds, rng = Math.random) {
  if (!(seconds > 0)) return { state, earned: 0, seconds: 0 };
  const next = tick(state, seconds, rng, { offline: true });
  return { state: next, earned: next.totalEarned - state.totalEarned, seconds };
}

// --- The cycle -------------------------------------------------------------

function getMemoriesForEarned(totalEarned) {
  return Math.floor(Math.cbrt(totalEarned / MEMORY_DIVISOR));
}

export function getPendingMemories(state) {
  return Math.max(0, getMemoriesForEarned(state.totalEarned) - state.memories);
}

// Salvage needed in total before the next memory is earned.
export function getNextMemoryAt(state) {
  const target = Math.max(getMemoriesForEarned(state.totalEarned), state.memories) + 1;
  return target ** 3 * MEMORY_DIVISOR;
}

export function areVowsKnown(state) {
  return !!state.memoryUpgrades.starterKit && state.cycles >= 2;
}

// Someone who has seen the cycle turn once knows to bury plans for the next.
// Nobody can draw up the plans for an Echo of Yourself.
export function getPlansOnOffer(state) {
  return state.cycles ? BUILDINGS.filter(b => b.id !== 'echo' && count(state, b.id) > 0).map(b => b.id) : [];
}

// Turn the cycle, living the next one under a vow if one is named, or with the
// plans for one building if some were left. A vow leaves no room for plans.
// `name` is what the civilization that ends here wants to be remembered as.
export function turnCycle(state, vow = null, plans = null, name = null) {
  if (vow !== null && (!VOW_BY_ID[vow] || state.vows[vow] || !areVowsKnown(state))) vow = null;
  if (vow || !getPlansOnOffer(state).includes(plans)) plans = null;
  const pending = getPendingMemories(state);
  const next = startCycle({ ...state, memories: state.memories + pending, cycles: state.cycles + 1 }, vow, plans, cleanName(name));
  return refresh(addLog(next, { kind: 'cycle', memories: pending, cycle: next.cycles, ...(vow && { vow }), ...(plans && { plans }) }));
}

export function breakVow(state) {
  return state.vow ? { ...state, vow: null } : state;
}

export function isMemoryUpgradeAvailable(state, id) {
  const upgrade = MEMORY_UPGRADE_BY_ID[id];
  return !!upgrade && !state.memoryUpgrades[id] && (!upgrade.requires || !!state.memoryUpgrades[upgrade.requires]);
}

export function buyMemoryUpgrade(state, id) {
  if (!isMemoryUpgradeAvailable(state, id)) return state;
  const upgrade = MEMORY_UPGRADE_BY_ID[id];
  if (getAvailableMemories(state) < upgrade.cost) return state;
  return refresh({ ...state, memoryUpgrades: { ...state.memoryUpgrades, [id]: true } });
}

export function buyDepth(state) {
  if (!state.memoryUpgrades[DEPTH.requires] || getAvailableMemories(state) < getDepthCost(state.depth)) return state;
  return refresh({ ...state, depth: state.depth + 1 });
}

// --- The ending ------------------------------------------------------------

// Owning an Echo of Yourself lets you choose (or rewrite) the message the
// ruins will carry into every later cycle. The message shapes those cycles:
// a warning makes memories stronger, a welcome makes every dig count, and a
// guide leaves each new cycle some of the last one's salvage (see the MESSAGE_ constants).

export function canLeaveMessage(state) {
  return (state.buildings.echo || 0) > 0;
}

export function leaveMessage(state, id) {
  if (!MESSAGES[id] || !canLeaveMessage(state) || state.message === id) return state;
  return refresh(addLog({ ...state, message: id }, { kind: 'message', id }));
}
