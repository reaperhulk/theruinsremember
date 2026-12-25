// Saving, loading, and carrying players over from the original game.
import { MESSAGES, SIGHTS } from './lore.js';
import { CROSSROADS, ROADS } from './roads.js';
import { TUNES } from './tunes.js';
import { VOW_BY_ID } from './vows.js';
import { RELIC_BY_ID } from './relics.js';
import { ACHIEVEMENT_BY_ID, BUILDING_BY_ID, ECHO_EFFECTS, ERA_NAMES, MEMORY_UPGRADES, MEMORY_UPGRADE_BY_ID, UPGRADE_BY_ID } from './data.js';
import { ANIMALS, SAVE_VERSION, cleanName, createBuff, createState, getDepthCost, getEraForEarned, getLeft } from './engine.js';

export const SAVE_KEY = 'the-ruins-remember-save';
export const BACKUP_KEY = `${SAVE_KEY}-backup`;
// The original resource-management game saved here. It is only ever read.
export const LEGACY_SAVE_KEY = 'incremental-game-save';

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
// Log entries that can't be told without an era.
const NAMES_ERA = new Set(['era', 'visitor', 'shelf', 'sight', 'song', 'road']);
const amount = value => Number.isFinite(value) && value >= 0;

function flags(value, known) {
  if (!isObject(value)) return {};
  return Object.fromEntries(Object.keys(value).filter(id => known[id] && value[id]).map(id => [id, true]));
}

// Seconds into a cycle at which each era was reached.
function eraTimes(value) {
  return isObject(value) ? Object.fromEntries(Object.entries(value).filter(([era, time]) => ERA_NAMES[era] && amount(time))) : {};
}

// Which road was taken at each crossroads.
function roads(value, era = Infinity) {
  return isObject(value) ? Object.fromEntries(Object.entries(value).filter(([at, which]) => at <= era && Object.hasOwn(CROSSROADS, at) && CROSSROADS[at].roads[which] && Number.isInteger(which))) : {};
}

// Validate and normalise a parsed save. Unknown ids are dropped so data
// changes can retire content without breaking old saves.
export function parseSave(text) {
  const saved = JSON.parse(text);
  if (!isObject(saved) || saved.version !== SAVE_VERSION) throw new Error('Not a save for this version of the game');
  const fresh = createState(saved.lastSaved);
  const state = { ...fresh };
  for (const key of ['salvage', 'runEarned', 'totalEarned', 'clicks', 'clickEarned', 'echoesCaught', 'trails', 'strikes', 'geodes', 'memories', 'bonusMemories', 'cycles', 'runTime', 'totalTime', 'lastSaved']) {
    if (saved[key] === undefined) continue;
    if (!amount(saved[key])) throw new Error(`Invalid ${key}`);
    state[key] = saved[key];
  }
  if (state.runEarned > state.totalEarned) throw new Error('Invalid earnings');
  state.buildings = {};
  if (isObject(saved.buildings)) {
    for (const [id, n] of Object.entries(saved.buildings)) {
      if (!BUILDING_BY_ID[id]) continue;
      if (!Number.isSafeInteger(n) || n < 0) throw new Error('Invalid buildings');
      if (n > 0) state.buildings[id] = n;
    }
  }
  state.upgrades = flags(saved.upgrades, UPGRADE_BY_ID);
  state.achievements = flags(saved.achievements, ACHIEVEMENT_BY_ID);
  if (isObject(saved.relics)) {
    state.relics = Object.fromEntries(Object.entries(saved.relics).filter(([id, n]) => RELIC_BY_ID[id] && Number.isSafeInteger(n) && n > 0));
  }
  state.shown = Object.hasOwn(state.relics, saved.shown) ? saved.shown : null;
  if (isObject(saved.dig) && Object.hasOwn(RELIC_BY_ID, saved.dig.relic) && Number.isSafeInteger(saved.dig.progress) && saved.dig.progress >= 0) {
    state.dig = { ...fresh.dig, relic: saved.dig.relic, geode: saved.dig.geode === true && state.relics[saved.dig.relic] > 0, progress: saved.dig.progress };
  }
  // Keep the cheapest lessons that the memories can pay for; retired lessons
  // and any whose price rose beyond what was earned are refunded.
  const owned = flags(saved.memoryUpgrades, MEMORY_UPGRADE_BY_ID);
  let budget = state.memories + state.bonusMemories;
  state.memoryUpgrades = {};
  for (const lesson of MEMORY_UPGRADES) {
    if (!owned[lesson.id] || lesson.cost > budget || (lesson.requires && !state.memoryUpgrades[lesson.requires])) continue;
    state.memoryUpgrades[lesson.id] = true;
    budget -= lesson.cost;
  }
  if (Number.isSafeInteger(saved.depth) && saved.depth > 0) {
    while (state.depth < saved.depth && budget >= getDepthCost(state.depth)) budget -= getDepthCost(state.depth++);
  }
  state.pets = flags(saved.pets, ANIMALS);
  state.sights = flags(saved.sights, SIGHTS);
  state.songs = flags(saved.songs, TUNES);
  state.vows = flags(saved.vows, VOW_BY_ID);
  state.vow = VOW_BY_ID[saved.vow] && !state.vows[saved.vow] ? saved.vow : null;
  state.plans = BUILDING_BY_ID[saved.plans] ? saved.plans : null;
  state.era = Math.max(getEraForEarned(state.runEarned), Number.isInteger(saved.era) ? Math.min(10, Math.max(1, saved.era)) : 1);
  state.highestEra = Math.max(state.era, Number.isInteger(saved.highestEra) ? Math.min(10, saved.highestEra) : 1);
  if (Number.isInteger(saved.visitor)) state.visitor = Math.min(state.highestEra, Math.max(0, saved.visitor));
  if (Number.isInteger(saved.parcel) && saved.parcel > 0 && saved.parcel < 10000) state.parcel = saved.parcel;
  state.whole = saved.whole === true;
  const timer = saved.echo?.timer;
  state.echo = { timer: amount(timer) ? timer : fresh.echo.timer, active: null };
  state.roads = roads(saved.roads, state.era);
  state.eraTimes = eraTimes(saved.eraTimes);
  if (isObject(saved.last) && amount(saved.last.earned) && amount(saved.last.time)) {
    const { buildings, earned, time, passed } = saved.last;
    state.last = {
      buildings: Object.fromEntries(Object.entries(isObject(buildings) ? buildings : {}).filter(([id, n]) => BUILDING_BY_ID[id] && Number.isSafeInteger(n) && n > 0)),
      roads: roads(saved.last.roads), eraTimes: eraTimes(saved.last.eraTimes), earned, time, ...(passed === true && { passed }),
    };
  }
  state.buffs = Array.isArray(saved.buffs)
    ? saved.buffs.filter(b => isObject(b) && ECHO_EFFECTS[b.id]?.duration && amount(b.remaining) && (!ECHO_EFFECTS[b.id].perBuilding || state.buildings[b.building] > 0)).map(b => createBuff(b.id, b.remaining, b.building, state.buildings, getLeft(state)))
    : [];
  // Saves from before roads were counted still know this cycle's and the last one's.
  state.walked = flags(saved.walked, ROADS);
  for (const taken of [state.roads, state.last?.roads ?? {}]) for (const [era, which] of Object.entries(taken)) state.walked[`${era}:${which}`] = true;
  // No more layers than cycles turned.
  if (state.cycles && Array.isArray(saved.strata)) {
    state.strata = saved.strata.filter(layer => isObject(layer) && ERA_NAMES[layer.era] && amount(layer.time) && amount(layer.earned)).slice(-state.cycles)
      .map(({ era, time, earned, best, name }) => ({ era, time, earned, best: BUILDING_BY_ID[best] ? best : null, ...(cleanName(name) && { name: cleanName(name) }) }));
  }
  state.message = MESSAGES[saved.message] ? saved.message : null;
  state.log = Array.isArray(saved.log) ? saved.log.filter(entry => isObject(entry) && (ERA_NAMES[entry.era] || !NAMES_ERA.has(entry.kind))).slice(-40) : [];
  return state;
}

export function serializeSave(state, now = Date.now()) {
  return JSON.stringify({ ...state, lastSaved: now });
}

// Players of the original game keep a head start: memories for how far their
// civilizations reached. The old save is left untouched.
export function importLegacySave(text, now = Date.now()) {
  const old = JSON.parse(text);
  if (!isObject(old) || !isObject(old.resources)) throw new Error('Not a legacy save');
  const era = Math.min(10, Math.max(1, Number(old.lifetimeHighestEra) || Number(old.era) || 1));
  const cycles = Math.max(0, Math.floor(Number(old.prestigeCount) || 0));
  const bonusMemories = Math.min(250, era * 5 + cycles * 10);
  const state = createState(now);
  return {
    ...state,
    bonusMemories,
    log: [{ kind: 'legacy', memories: bonusMemories, era, cycles, time: 0 }],
  };
}

export function loadSave(storage, now = Date.now()) {
  let text;
  try { text = storage.getItem(SAVE_KEY); } catch {
    return { state: null, warning: 'Save storage is unavailable. Export your progress before closing.' };
  }
  if (text) {
    try { return { state: parseSave(text) }; } catch { /* fall back to the backup */ }
    try {
      const backup = storage.getItem(BACKUP_KEY);
      if (backup) return { state: parseSave(backup), warning: 'Your save could not be read, so the most recent backup was restored.' };
    } catch { /* no usable backup */ }
    return { state: null, blocked: true, warning: 'Your save could not be read. It has been left in place; import an export or reset to continue.' };
  }
  try {
    const legacy = storage.getItem(LEGACY_SAVE_KEY);
    if (legacy) return { state: importLegacySave(legacy, now), legacy: true };
  } catch { /* an unreadable legacy save just means a fresh start */ }
  return { state: null };
}

export function writeSave(storage, state, now = Date.now()) {
  try {
    const previous = storage.getItem(SAVE_KEY);
    if (previous) storage.setItem(BACKUP_KEY, previous);
    storage.setItem(SAVE_KEY, serializeSave(state, now));
    return null;
  } catch {
    return 'Progress could not be saved. Export a save now; storage may be full or disabled.';
  }
}

export function exportSave(state) {
  const bytes = new TextEncoder().encode(serializeSave(state));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function importSave(text) {
  const trimmed = text.trim();
  if (trimmed.startsWith('{')) return parseSave(trimmed);
  const bytes = Uint8Array.from(atob(trimmed), char => char.charCodeAt(0));
  return parseSave(new TextDecoder().decode(bytes));
}
