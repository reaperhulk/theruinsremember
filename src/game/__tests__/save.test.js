import { describe, expect, it } from 'vitest';
import { buyBuilding, showRelic, click, createState, catchEcho } from '../engine.js';
import { SAVE_KEY, LEGACY_SAVE_KEY, exportSave, importLegacySave, importSave, loadSave, parseSave, serializeSave, writeSave } from '../save.js';

function memoryStorage(entries = {}) {
  const data = new Map(Object.entries(entries));
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: k => data.delete(k), data };
}

describe('saves', () => {
  it('round-trip a game in progress', () => {
    let state = click(createState(0), 200);
    state = buyBuilding(state, 'scavenger', 3);
    state = catchEcho({ ...state, echo: { timer: 0, active: { x: 0.5, y: 0.5, remaining: 3 } } }, () => 0.6).state;
    const restored = parseSave(serializeSave(state, 1234));
    expect(restored).toEqual({ ...state, lastSaved: 1234, dig: { ...state.dig, seam: null, chain: 0 }, echo: { ...state.echo, active: null } });
    expect(importSave(exportSave(state))).toMatchObject({ buildings: state.buildings, salvage: state.salvage });
  });

  it('keep vows, depth and relics, and drop what memories cannot pay for', () => {
    const state = { ...createState(0), memories: 20000, memoryUpgrades: { resonance: true }, depth: 2, vow: 'haste', vows: { silence: true }, relics: { mug: 3 }, dig: { relic: 'gear', progress: 12 }, trails: 2, plans: 'camp', cycles: 2, strata: [{ era: 3, time: 5, earned: 7, best: 'camp' }] };
    expect(parseSave(serializeSave(state, 0))).toMatchObject({ depth: 2, vow: 'haste', vows: { silence: true }, relics: { mug: 3 }, dig: { relic: 'gear', progress: 12 }, trails: 2, plans: 'camp', strata: [{ era: 3, time: 5, earned: 7, best: 'camp' }] });
    const poor = parseSave(serializeSave({ ...state, memories: 7000, vow: 'retired', plans: 'retired', strata: [{ era: 44 }, 3, { era: 2, time: 1, earned: 1, best: 'retired' }], vows: { retired: true }, relics: { retired: 1, mug: -1 } }, 0));
    expect(poor).toMatchObject({ depth: 1, vow: null, plans: null, strata: [{ era: 2, time: 1, earned: 1, best: null }], vows: {}, relics: {} });
  });

  it('keep the relic that stands by the ring, if it was ever found', () => {
    const state = { ...createState(0), relics: { mug: 1 } };
    expect(showRelic(state, 'gear')).toBe(state);
    expect(parseSave(serializeSave(showRelic(state, 'mug'), 0)).shown).toBe('mug');
    expect(showRelic(showRelic(state, 'mug')).shown).toBe(null);
    for (const shown of ['gear', 'toString', 7]) expect(parseSave(serializeSave({ ...state, shown }, 0)).shown).toBe(null);
  });

  it('keep the last cycle, dropping what no longer exists', () => {
    const last = { buildings: { camp: 4 }, eraTimes: { 2: 90 }, earned: 5000, time: 300, passed: true };
    const state = { ...createState(0), eraTimes: { 2: 40 }, last };
    expect(parseSave(serializeSave(state, 0))).toMatchObject({ eraTimes: { 2: 40 }, last });
    const odd = parseSave(serializeSave({ ...state, eraTimes: { 2: -1, 99: 3 }, last: { ...last, buildings: { retired: 3, camp: 1.5 }, eraTimes: null } }, 0));
    expect(odd).toMatchObject({ eraTimes: {}, last: { buildings: {}, eraTimes: {} } });
    expect(parseSave(serializeSave({ ...state, last: 'yes' }, 0)).last).toBeNull();
  });

  it('reject corrupt values and drop unknown content', () => {
    const text = serializeSave(createState(0));
    expect(() => parseSave(JSON.stringify({ ...JSON.parse(text), salvage: -1 }))).toThrow();
    expect(() => parseSave(JSON.stringify({ ...JSON.parse(text), buildings: { scavenger: 1.5 } }))).toThrow();
    expect(() => parseSave(JSON.stringify({ ...JSON.parse(text), version: 99 }))).toThrow();
    const cleaned = parseSave(JSON.stringify({ ...JSON.parse(text), buildings: { retired: 4 }, upgrades: { retired: true } }));
    expect(cleaned.buildings).toEqual({});
    expect(cleaned.upgrades).toEqual({});
  });

  it('drop log entries that cannot be told', () => {
    const entries = [{ kind: 'era', era: 99 }, { kind: 'visitor' }, { kind: 'sight', era: 3 }, { kind: 'whole' }, 'nonsense'];
    const restored = parseSave(JSON.stringify({ ...createState(0), log: entries, dig: { relic: 'constructor', progress: 1 } }));
    expect(restored.log).toEqual([{ kind: 'sight', era: 3 }, { kind: 'whole' }]);
    expect(restored.dig.relic).toBe(createState(0).dig.relic);
  });

  it('keep a backup and fall back to it', () => {
    const storage = memoryStorage();
    writeSave(storage, click(createState(0), 5));
    writeSave(storage, click(createState(0), 9));
    storage.setItem(SAVE_KEY, '{broken');
    const loaded = loadSave(storage);
    expect(loaded.state.salvage).toBe(5);
    expect(loaded.warning).toMatch(/backup/);
  });

  it('welcome players of the original game with memories and leave the old save alone', () => {
    const legacy = JSON.stringify({ era: 6, lifetimeHighestEra: 8, prestigeCount: 3, resources: { labor: { amount: 5 } } });
    const storage = memoryStorage({ [LEGACY_SAVE_KEY]: legacy });
    const loaded = loadSave(storage);
    expect(loaded.legacy).toBe(true);
    expect(loaded.state.bonusMemories).toBe(8 * 5 + 3 * 10);
    expect(storage.getItem(LEGACY_SAVE_KEY)).toBe(legacy);
    expect(importLegacySave(JSON.stringify({ era: 10, prestigeCount: 1000, resources: {} })).bonusMemories).toBe(250);
    expect(loadSave(memoryStorage()).state).toBeNull();
  });
});

describe('lesson refunds', () => {
  it('refund retired lessons and any the memories can no longer pay for', () => {
    const saved = { ...createState(0), memories: 12, memoryUpgrades: { patientRuins: true, starterKit: true, starterCamp: true, lingeringEcho: true }, spentMemories: 40 };
    const loaded = parseSave(JSON.stringify(saved));
    // starterCamp is retired and Lingering Glimmer now costs more than was
    // earned (and needs Glimmer Sense); both are refunded.
    expect(loaded.memoryUpgrades).toEqual({ patientRuins: true, starterKit: true });
    expect(loaded.spentMemories).toBeUndefined();
  });
});
