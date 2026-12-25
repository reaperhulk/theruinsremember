import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, ARCHIVE_RATE, BUILDINGS, EARLY_TIER_BONUS, ECHO_EFFECTS, ERA_THRESHOLDS, TIER_BONUS, ERA_COUNT, UPGRADES, tierBonus } from '../data.js';
import {
  advanceOffline, breakVow, buyBuilding, buyDepth, buyMemoryUpgrade, buyUpgrade, catchEcho, click, createState,
  getAvailableUpgrades, getBaseSps, getBuildingCost, getBuildingMultiplier, getBuildingUnitSps, getBuyAmount, getNextTier, getClickValue, getGlobalMultiplier, getMaxAffordable, getNextMemoryAt,
  getAvailableMemories, getPendingMemories, getSpentMemories, getSps, getUpgradeCost, isBuildingRevealed, isUpgradeUnlocked, tick, turnCycle,
  createBuff, getRelicDigs, getRelicReward, getRelicsFound, getFullShelves, getAdvice, getEraMiddle, getUnfound, learnSong, noticeSight, SIGHT_COUNT, openParcel, petAnimal, getCrossroads, takeRoad, getOfflineEfficiency, getBuffDuration, strikeSeam,
  getCacheAmount, getEchoLifetime,
} from '../engine.js';
import { parseSave } from '../save.js';
import { CROSSROADS, getQuestion } from '../roads.js';
import { TUNES, pitch } from '../tunes.js';
import { VOWS } from '../vows.js';
import { VOICES, pickVoice } from '../lore.js';
import { RELICS, RELIC_DIG_BONUS, SHELF_BONUS } from '../relics.js';

const rng = (...values) => { let i = 0; return () => values[i++ % values.length]; };
const rich = (state, salvage = 1e30) => ({ ...state, salvage, runEarned: Math.max(state.runEarned, salvage), totalEarned: Math.max(state.totalEarned, salvage) });

describe('new kinds of glimmer', () => {
  const lit = state => ({ ...state, echo: { timer: 0, active: { x: 0.5, y: 0.5, remaining: 5 } } });
  const roll = id => {
    const entries = Object.entries(ECHO_EFFECTS).filter(([other]) => !['ancientHands', 'goodCompany', 'lastCrew'].includes(other));
    const total = entries.reduce((sum, [, e]) => sum + e.weight, 0);
    let at = 0;
    for (const [other, effect] of entries) { if (other === id) return () => (at + effect.weight / 2) / total; at += effect.weight; }
    return null;
  };

  it('sometimes come in pairs, and only one can be taken', () => {
    const seasoned = { ...createState(0), era: 4, highestEra: 4, echoesCaught: 10, echo: { timer: 1, active: null } };
    const { active } = tick(seasoned, 2, () => 0.1).echo;
    expect(active.pair).toHaveLength(2);
    expect(new Set(active.pair).size).toBe(2);
    expect(active.pair).not.toContain('trail');
    const { state, effect } = catchEcho({ ...seasoned, echo: { timer: 0, active } }, () => 0.5, 1);
    expect(effect.id).toBe(active.pair[1]);
    expect(state.echo.active).toBeNull();
    expect(state.echoesCaught).toBe(11);
    // Not before a few have been caught, and not every time.
    expect(tick({ ...seasoned, echoesCaught: 9 }, 2, () => 0.1).echo.active.pair).toBeUndefined();
    expect(tick(seasoned, 2, () => 0.9).echo.active.pair).toBeUndefined();
  });

  it('lead along a trail that pays more at every step', () => {
    let { state, effect } = catchEcho(lit({ ...createState(0), buildings: { camp: 10 } }), roll('trail'));
    expect(effect.id).toBe('trail');
    let last = 0;
    for (let step = 1; step <= 7; step++) {
      expect(state.echo.active.trail).toBe(step);
      ({ state, effect } = catchEcho(state, () => 0.5));
      expect(effect.amount).toBeGreaterThan(last);
      last = effect.amount;
    }
    expect(state.echo.active).toBeNull();
    expect(state.trails).toBe(1);
    expect(state.echo.timer).toBeGreaterThan(0);
  });

  it('end a trail that is not followed', () => {
    const { state } = catchEcho(lit(createState(0)), roll('trail'));
    const later = tick(state, 7, () => 0.5);
    expect(later.echo.active).toBeNull();
    expect(later.trails).toBe(0);
  });

  it('loosen relics and lower prices while they last', () => {
    const { state: loose } = catchEcho(lit(createState(0)), roll('looseEarth'));
    expect(click(loose, 1, () => 0).dig.progress).toBe(5);
    const { state: cheap } = catchEcho(lit(createState(0)), roll('familiarGround'));
    expect(getBuildingCost(cheap, 'camp')).toBe(75);
    expect(getBuildingCost(tick(cheap, 31, () => 0.5), 'camp')).toBe(100);
  });
});

describe('buying up to the next improvement', () => {
  it('asks for exactly as many as are missing', () => {
    const state = { ...createState(0), salvage: 1e12, buildings: { camp: 7 } };
    const { next } = getNextTier(state, 'camp');
    expect(getBuyAmount(state, 'camp', 'next')).toBe(next - 7);
    const bought = buyBuilding(state, 'camp', next - 7);
    expect(bought.buildings.camp).toBe(next);
    expect(getBuyAmount(bought, 'camp', 'next')).toBe(getNextTier(bought, 'camp').next - next);
    expect(getBuyAmount({ ...state, buildings: { camp: 1e6 } }, 'camp', 'next')).toBe(1);
    expect(getBuyAmount(state, 'camp', 10)).toBe(10);
    expect(getBuyAmount({ ...state, salvage: 0 }, 'camp', 'max')).toBe(1);
  });
});

describe('seams', () => {
  const opened = () => {
    const state = { ...createState(0), clicks: 20 };
    return click(state, 1, () => 0);
  };
  it('open only once the player has been digging, and close if left alone', () => {
    expect(click(createState(0), 1, () => 0).dig.seam).toBe(null);
    const state = opened();
    expect(state.dig.seam).toMatchObject({ age: 0 });
    expect(tick(state, 1, () => 0.5).dig.seam.age).toBe(1);
    const late = tick({ ...state, dig: { ...state.dig, chain: 4 } }, 3, () => 0.5);
    expect(late.dig).toMatchObject({ seam: null, chain: 0 });
  });
  it('are worth more digs for every one struck in a row, up to a limit', () => {
    let state = opened();
    const values = [];
    for (let i = 0; i < 9; i++) {
      const before = state.salvage;
      state = strikeSeam({ ...state, dig: { ...state.dig, progress: 0, seam: { x: 0, y: 0, age: 0 } } }, () => 0.99);
      values.push(state.salvage - before);
    }
    expect(values).toEqual([2, 3, 4, 5, 6, 7, 8, 8, 8]);
    expect(state.strikes).toBe(9);
    expect(strikeSeam(state)).toBe(state);
  });
  it('do not multiply what a buff gives', () => {
    const state = { ...opened(), buildings: { scavenger: 10 }, buffs: [createBuff('ancientHands', 10)] };
    const chained = { ...state, dig: { ...state.dig, chain: 6 } };
    const extra = strikeSeam(chained).salvage - click(state).salvage;
    expect(extra).toBeCloseTo(7 * getClickValue({ ...state, buffs: [] }));
  });
});

describe('vows', () => {
  const ready = { ...createState(0), cycles: 2, memories: 10, totalEarned: 1e14, runEarned: 1e12, salvage: 1e12, memoryUpgrades: { starterKit: true, headStart: true } };

  it('need two cycles and the starter kit, and begin with nothing inherited', () => {
    expect(turnCycle({ ...ready, cycles: 1 }, 'silence').vow).toBeNull();
    const vowed = turnCycle(ready, 'silence');
    expect(vowed.vow).toBe('silence');
    expect(vowed.salvage).toBe(0);
    expect(turnCycle(ready).salvage).toBeGreaterThan(0);
  });

  it('hold the player to their rule', () => {
    expect(getClickValue(turnCycle(ready, 'silence'))).toBe(0);
    expect(getRelicReward({ ...turnCycle(ready, 'silence'), buildings: { camp: 20 } })).toBe(0);
    expect(getAvailableUpgrades(rich(turnCycle(ready, 'bareHands')))).toEqual([]);
    const restrained = rich(turnCycle(ready, 'scarcity'));
    expect(getMaxAffordable(restrained, 'scavenger')).toBe(15);
    expect(getBuyAmount({ ...restrained, buildings: { scavenger: 14 } }, 'scavenger', 'next')).toBe(1);
    expect(buyBuilding(restrained, 'scavenger', 16)).toBe(restrained);
    const dark = { ...turnCycle(ready, 'darkness'), echo: { timer: 1, active: null } };
    expect(tick(dark, 100).echo.active).toBeNull();
    expect(getGlobalMultiplier(turnCycle(ready, 'amnesia'))).toBeLessThan(getGlobalMultiplier(turnCycle(ready)));
  });

  it('are kept at the goal era, lift their rule, and reward every later cycle', () => {
    const vowed = turnCycle(ready, 'scarcity');
    const kept = tick({ ...vowed, runEarned: ERA_THRESHOLDS[7] }, 1);
    expect(kept.vow).toBeNull();
    expect(kept.vows).toEqual({ scarcity: true });
    expect(getBuildingCost(kept, 'warpGate')).toBeLessThan(getBuildingCost(ready, 'warpGate'));
    expect(turnCycle(kept).vows).toEqual({ scarcity: true });
    expect(turnCycle({ ...kept, runEarned: 0 }, 'scarcity').vow).toBeNull();
  });

  it('can leave one road through each era', () => {
    const vowed = { ...turnCycle(ready, 'onePath'), salvage: 1e9 };
    expect(vowed.buildings.camp).toBeUndefined();
    expect(buyBuilding(vowed, 'camp')).toBe(vowed);
    expect(getMaxAffordable(vowed, 'camp')).toBe(0);
    const rail = buyBuilding({ ...vowed, buildings: {} }, 'railyard');
    expect(rail.buildings.railyard).toBe(1);
    expect(getMaxAffordable(rail, 'foundry')).toBe(0);
    expect(getMaxAffordable(rail, 'serverFarm')).toBeGreaterThan(0);
  });

  it('can leave only the newest eras producing, and then reward the older ones', () => {
    const state = { ...createState(0), era: 3, buildings: { scavenger: 10, foundry: 10 } };
    const old = getBuildingUnitSps(state, 'scavenger'), recent = getBuildingUnitSps(state, 'foundry');
    const vowed = { ...state, vow: 'passingOn' }, kept = { ...state, vows: { passingOn: true } };
    expect([getBuildingUnitSps(vowed, 'scavenger'), getBuildingUnitSps(vowed, 'foundry')]).toEqual([0, recent]);
    expect([getBuildingUnitSps(kept, 'scavenger'), getBuildingUnitSps(kept, 'foundry')]).toEqual([old * 1.5, recent]);
  });

  it('lapse when time runs out, and can be broken', () => {
    const vowed = turnCycle(ready, 'haste');
    expect(tick(vowed, 21 * 60).vow).toBeNull();
    expect(tick(vowed, 21 * 60).vows).toEqual({});
    expect(breakVow(vowed)).toMatchObject({ vow: null, vows: {} });
  });
});

describe('the long memory', () => {
  it('costs more each level and never takes memories already spent', () => {
    let state = { ...createState(0), memories: 40000, memoryUpgrades: { resonance: true } };
    const before = getGlobalMultiplier(state);
    state = buyDepth(buyDepth(state));
    expect(state.depth).toBe(2);
    expect(getSpentMemories(state)).toBe(1000 + 5000 + 12500);
    expect(getGlobalMultiplier(state)).toBeCloseTo(before * 1.21);
    expect(buyDepth(state)).toBe(state);
    expect(buyDepth({ ...createState(0), memories: 1e6 }).depth).toBe(0);
  });
});

describe('the people around the ring', () => {
  it('have something to say in every era, short enough for a phone', () => {
    for (let era = 1; era <= 9; era++) {
      expect(VOICES[era]).toHaveLength(6);
      for (const line of VOICES[era]) expect(line.length).toBeLessThanOrEqual(104);
    }
    for (const { id } of VOWS) expect(pickVoice({ era: 1, who: 0, vow: id }, () => 0)).toMatch(/^Ines: “.+”$/);
    expect(pickVoice({ era: 1, who: 0, vow: 'haste' }, () => 0.5)).toBe(VOICES[1][0]);
    expect(pickVoice({ era: 1, who: 0, cycles: 1 }, () => 0.9)).not.toBe(VOICES[1][0]);
    expect(pickVoice({ era: 1, who: 0 }, () => 0.9)).toBe(VOICES[1][0]);
    expect(pickVoice({ era: 1, who: 0, shown: 'mug' }, () => 0.1)).toMatch(/^Ines: “.+”$/);
    expect(pickVoice({ era: 1, who: 0, shown: 'mug' }, () => 0.1)).not.toBe(VOICES[1][0]);
  });
});

describe('everything found', () => {
  it('is noticed once, when nothing at all is left', () => {
    const all = list => Object.fromEntries(list.map(key => [key, 1]));
    const almost = { ...createState(0), era: 10, highestEra: 10, relics: all(RELICS.map(r => r.id)), vows: all(VOWS.map(v => v.id)), message: 'warn', cycles: 1, sights: all(Array.from({ length: SIGHT_COUNT }, (_, i) => i + 1).filter(id => id !== 10)) };
    expect(tick(almost, 1, () => 0.5).whole).toBe(false);
    expect(getUnfound(almost)).toEqual({ relics: 0, sights: 1, vows: 0, message: 0 });
    const found = tick(noticeSight(almost, 10), 1, () => 0.5);
    expect(found.whole).toBe(true);
    expect(found.log.filter(entry => entry.kind === 'whole')).toHaveLength(1);
    expect(turnCycle(found).whole).toBe(true);
  });
});

describe('the visitor', () => {
  it('advises whatever pays for itself soonest', () => {
    const state = { ...createState(0), runEarned: 5000, salvage: 5000, buildings: { scavenger: 30, camp: 1 } };
    const advice = getAdvice(state);
    const cost = advice.kind === 'building' ? getBuildingCost(state, advice.id) : getUpgradeCost(state, advice.id);
    const next = advice.kind === 'building' ? buyBuilding(state, advice.id) : buyUpgrade(state, advice.id);
    expect(advice.payback).toBeLessThan(getBuildingCost(state, 'scavenger') / getBuildingUnitSps(state, 'scavenger'));
    expect(advice.wait).toBe(cost > state.salvage ? expect.any(Number) : 0);
    expect(next).not.toBe(state);
    expect(getAdvice({ ...state, salvage: 0, runEarned: 0, vow: 'bareHands' })).toMatchObject({ kind: 'building', wait: expect.any(Number) });
  });

  it('is noticed once in each era, about halfway through', () => {
    const early = tick({ ...createState(0), runEarned: 200, totalEarned: 200 }, 1, () => 0.5);
    expect(early.visitor).toBe(0);
    const seen = tick({ ...early, runEarned: 500, totalEarned: 500 }, 1, () => 0.5);
    expect(seen.visitor).toBe(1);
    const later = tick(tick(seen, 1, () => 0.5), 1, () => 0.5);
    expect(later.log.filter(entry => entry.kind === 'visitor')).toHaveLength(1);
    for (let era = 2; era < 10; era++) {
      expect(getEraMiddle(era)).toBeGreaterThan(ERA_THRESHOLDS[era]);
      expect(getEraMiddle(era)).toBeLessThan(ERA_THRESHOLDS[era + 1]);
    }
  });
});

describe('the layers underneath', () => {
  it('keep one for each civilization, known for what it built best', () => {
    const first = turnCycle({ ...rich(createState(0), 1e13), era: 5, runTime: 900, buildings: { camp: 30, foundry: 12 } });
    expect(first.strata).toEqual([{ era: 5, time: 900, earned: 1e13, best: 'foundry' }]);
    expect(turnCycle({ ...rich(first, 1e15), buildings: {} }).strata.map(layer => layer.best)).toEqual(['foundry', null]);
  });
});

describe('plans for the next civilization', () => {
  const ready = { ...rich(createState(0), 1e13), cycles: 1, buildings: { camp: 30, foundry: 4 } };
  it('halve the price of one building for a single cycle, from the second turn on', () => {
    expect(turnCycle({ ...ready, cycles: 0 }, null, 'camp').plans).toBeNull();
    const next = turnCycle(ready, null, 'camp');
    const without = { ...next, plans: null };
    expect(getBuildingCost(next, 'camp', 10) / getBuildingCost(without, 'camp', 10)).toBeCloseTo(0.5, 2);
    expect(getBuildingCost(next, 'foundry', 10)).toBe(getBuildingCost(without, 'foundry', 10));
    expect(turnCycle({ ...rich(next, 1e13), buildings: { foundry: 1 } }).plans).toBeNull();
  });
  it('are only for what stood last time, and never go with a vow', () => {
    expect(turnCycle(ready, null, 'colony').plans).toBeNull();
    expect(turnCycle({ ...ready, buildings: { echo: 1 } }, null, 'echo').plans).toBeNull();
    const vowed = turnCycle({ ...ready, cycles: 2, memoryUpgrades: { starterKit: true } }, 'silence', 'camp');
    expect(vowed).toMatchObject({ vow: 'silence', plans: null });
  });
});

describe('relics', () => {
  const need = getRelicDigs(createState(0));

  it('are worth more found again once all three of an era are on the shelf, and say so once', () => {
    const near = { ...createState(0), relics: { compass: 1, tag: 1 }, dig: { relic: 'mug', progress: 9999, seam: null, chain: 0 } };
    expect(getFullShelves(near).size).toBe(0);
    const state = click(near, 1, () => 0.9);
    expect([...getFullShelves(state)]).toEqual([1]);
    const mug = { ...state, dig: { ...state.dig, relic: 'mug' } };
    const { tag, ...missing } = mug.relics;
    expect(tag).toBe(1);
    const bonus = s => getRelicReward(s) / getClickValue(s);
    expect(bonus(mug)).toBeCloseTo(bonus({ ...mug, relics: missing }) * SHELF_BONUS);
    const again = click({ ...state, dig: { ...state.dig, relic: 'mug', progress: 9999 } }, 1, () => 0.9);
    expect(again.log.filter(entry => entry.kind === 'shelf')).toHaveLength(1);
  });

  it('are freed by digging and pay out once', () => {
    let state = click(createState(0), need - 1, () => 0);
    expect(state.relics).toEqual({});
    expect(state.dig.progress).toBe(need - 1);
    const before = state.salvage;
    const reward = getRelicReward(state);
    state = click(state, 1, () => 0);
    expect(getRelicsFound(state)).toBe(1);
    expect(state.dig.progress).toBe(0);
    expect(state.salvage).toBeCloseTo(before + 1 + reward);
    expect(state.clickEarned).toBeCloseTo(state.salvage);
    expect(state.log.filter(entry => entry.kind === 'relic')).toHaveLength(1);
  });

  it('strengthen digging, survive the cycle, and come only from eras reached', () => {
    const state = click(createState(0), 900, () => 0);
    expect(getRelicsFound(state)).toBe(3);
    expect(RELICS.filter(r => state.relics[r.id]).every(r => r.era === 1)).toBe(true);
    expect(getClickValue(state)).toBeCloseTo(1 + 3 * RELIC_DIG_BONUS);
    const turned = turnCycle(state);
    expect(turned.relics).toEqual(state.relics);
    expect(turned.dig).toEqual(state.dig);
  });

  it('count the same whether digs arrive one at a time or together', () => {
    let single = createState(0);
    for (let i = 0; i < 300; i++) single = click(single, 1, () => 0);
    const batch = click(createState(0), 300, () => 0);
    expect(batch.relics).toEqual(single.relics);
    expect(batch.dig).toEqual(single.dig);
  });

  it('are worth nothing extra for waiting on a buff', () => {
    const state = { ...createState(0), buildings: { camp: 10 }, upgrades: { muscleMemory: true } };
    const buffed = { ...state, buffs: [{ id: 'remembrance', production: 7, remaining: 10 }, { id: 'ancientHands', clickSeconds: 10, remaining: 10 }] };
    expect(getRelicReward(buffed)).toBe(getRelicReward(state));
  });
});

describe('digging', () => {
  it('starts with nothing and earns one salvage per click', () => {
    const state = click(createState(0));
    expect(state.salvage).toBe(1);
    expect(state.clicks).toBe(1);
    expect(state.clickEarned).toBe(1);
    expect(state.totalEarned).toBe(1);
  });

  it('batches clicks and rejects invalid batches', () => {
    const state = createState(0);
    expect(click(state, 10).salvage).toBe(10);
    expect(click(state, 0)).toBe(state);
    expect(click(state, 1.5)).toBe(state);
  });

  it('click doublers and production shares keep clicking relevant', () => {
    let state = rich({ ...createState(0), clicks: 1000 });
    state = buyUpgrade(state, 'callousedHands');
    state = buyUpgrade(state, 'steadyGrip');
    expect(getClickValue(state)).toBe(4);
    state = buyBuilding(state, 'foundry', 10);
    const sps = getSps(state);
    state = buyUpgrade(state, 'muscleMemory');
    expect(getClickValue(state)).toBeCloseTo(4 + getSps(state) * 0.01);
    expect(getSps(state)).toBeGreaterThanOrEqual(sps);
  });
});

describe('building improvements', () => {
  it('have a name and a line of their own, all different', () => {
    const list = UPGRADES.filter(u => u.kind === 'building');
    expect(list.filter(u => !u.name || !u.text)).toEqual([]);
    expect(new Set(UPGRADES.map(u => u.name)).size).toBe(UPGRADES.length);
    expect(new Set(ACHIEVEMENTS.map(a => a.name)).size).toBe(ACHIEVEMENTS.length);
  });
});

describe('kinships', () => {
  it('appear with enough of both buildings and strengthen both by a fixed amount', () => {
    const id = 'kin:colony:warpGate';
    const almost = rich({ ...createState(0), buildings: { colony: 15, warpGate: 7 } });
    expect(isUpgradeUnlocked(almost, id)).toBe(false);
    const both = { ...almost, buildings: { colony: 15, warpGate: 8 } };
    const before = getBuildingUnitSps(both, 'colony');
    const kin = buyUpgrade(both, id);
    expect(kin.upgrades[id]).toBe(true);
    // Achievements earned by the purchase itself are divided out.
    const others = getGlobalMultiplier(kin) / getGlobalMultiplier(both);
    expect(getBuildingUnitSps(kin, 'colony') / others).toBeCloseTo(before * 1.2);
    const more = { ...kin, buildings: { colony: 200, warpGate: 8 } };
    expect(getBuildingUnitSps(more, 'warpGate')).toBeCloseTo(getBuildingUnitSps(kin, 'warpGate'));
  });
});

describe('the last cycle', () => {
  it('is remembered, and measured against', () => {
    let state = { ...createState(0), runTime: 600, runEarned: ERA_THRESHOLDS[3], totalEarned: 1e13, buildings: { camp: 12 } };
    state = tick(state, 1);
    expect(state.eraTimes).toEqual({ 2: 601, 3: 601 });
    const earned = state.runEarned;
    state = turnCycle(state);
    expect(state.eraTimes).toEqual({});
    expect(state.last).toMatchObject({ buildings: { camp: 12 }, eraTimes: { 2: 601, 3: 601 }, earned, time: 601 });
    // Reached again after 100 seconds: noted as sooner, once each.
    state = tick({ ...state, runTime: 99, runEarned: ERA_THRESHOLDS[2] }, 1);
    expect(state.log.filter(e => e.kind === 'era').at(-1)).toMatchObject({ era: 2, sooner: 501 });
    expect(state.log.some(e => e.kind === 'beyond')).toBe(false);
    state = tick(tick({ ...state, runEarned: earned + 1 }, 1), 1);
    expect(state.log.filter(e => e.kind === 'beyond')).toHaveLength(1);
  });
});

describe('buildings', () => {
  it('cost 15% more each and bulk prices sum the series', () => {
    const state = createState(0);
    expect(getBuildingCost(state, 'scavenger')).toBe(15);
    const one = buyBuilding(rich(state), 'scavenger');
    expect(getBuildingCost(one, 'scavenger')).toBe(Math.ceil(15 * 1.15));
    const ten = getBuildingCost(state, 'scavenger', 10);
    expect(ten).toBe(Math.ceil(15 * (1.15 ** 10 - 1) / 0.15));
  });

  it('cannot be bought without the salvage', () => {
    const state = { ...createState(0), salvage: 14 };
    expect(buyBuilding(state, 'scavenger')).toBe(state);
    expect(buyBuilding({ ...state, salvage: 15 }, 'scavenger').buildings.scavenger).toBe(1);
    expect(buyBuilding(rich(state), 'nope')).toBeTruthy();
  });

  it('max affordable never overspends', () => {
    for (const salvage of [0, 14, 15, 100, 12345, 1e9]) {
      const state = { ...createState(0), salvage };
      const n = getMaxAffordable(state, 'scavenger');
      if (n > 0) expect(getBuildingCost(state, 'scavenger', n)).toBeLessThanOrEqual(salvage);
      expect(getBuildingCost(state, 'scavenger', n + 1)).toBeGreaterThan(salvage);
    }
  });

  it('produce over time and are revealed as salvage is recovered', () => {
    let state = rich(createState(0), 1000);
    state = buyBuilding(state, 'camp');
    // Achievements earned along the way add 1% each.
    const global = getGlobalMultiplier(state);
    expect(global).toBeCloseTo(1 + 0.01 * Object.keys(state.achievements).length);
    expect(getBaseSps(state)).toBeCloseTo(global);
    const later = tick({ ...state, salvage: 0 }, 10, () => 0.5);
    expect(later.salvage).toBeCloseTo(10 * global);
    const fresh = createState(0);
    expect(isBuildingRevealed(fresh, 'scavenger')).toBe(true);
    expect(isBuildingRevealed(fresh, 'foundry')).toBe(false);
    expect(isBuildingRevealed({ ...fresh, runEarned: 600 }, 'foundry')).toBe(true);
  });

  it('every era builds on the last: each building costs and produces more', () => {
    for (let i = 1; i < BUILDINGS.length; i++) {
      expect(BUILDINGS[i].cost).toBeGreaterThan(BUILDINGS[i - 1].cost);
      expect(BUILDINGS[i].sps).toBeGreaterThan(BUILDINGS[i - 1].sps);
      // Past the opening pair, newer buildings take longer to pay for themselves.
      if (i > 1) expect(BUILDINGS[i].cost / BUILDINGS[i].sps).toBeGreaterThan(BUILDINGS[i - 1].cost / BUILDINGS[i - 1].sps);
    }
  });
});

describe('upgrades', () => {
  it('appear when their condition is met and boost their building', () => {
    let state = rich(createState(0));
    expect(getAvailableUpgrades(state).some(u => u.id === 'scavenger:1')).toBe(false);
    state = buyBuilding(state, 'scavenger');
    expect(getAvailableUpgrades(state).some(u => u.id === 'scavenger:1')).toBe(true);
    expect(getBuildingMultiplier(state, 'scavenger')).toBe(1);
    state = buyUpgrade(state, 'scavenger:1');
    expect(getBuildingMultiplier(state, 'scavenger')).toBeCloseTo(EARLY_TIER_BONUS);
    expect(tierBonus(BUILDINGS.find(b => b.id === 'serverFarm'))).toBe(TIER_BONUS);
    expect(buyUpgrade(state, 'scavenger:1')).toBe(state);
  });

  it('come every few purchases of a building, priced like several more of it', () => {
    const tiers = UPGRADES.filter(u => u.kind === 'building' && u.building === 'camp');
    const owned = tiers.map(u => u.requires.owned);
    expect(owned.slice(0, 11)).toEqual([1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
    for (const tier of tiers) expect(tier.cost).toBe(Math.ceil(100 * 10 * 1.15 ** tier.requires.owned));
  });

  it('discoveries appear each time a cycle doubles its salvage and tell the story', () => {
    const discoveries = UPGRADES.filter(u => u.kind === 'discovery');
    expect(discoveries.length).toBeGreaterThan(80);
    expect(new Set(discoveries.map(u => u.text)).size).toBe(discoveries.length);
    for (let i = 1; i < discoveries.length; i++) {
      const step = discoveries[i].requires.earned / discoveries[i - 1].requires.earned;
      // Closest together where a doubling takes longest: before the first cycle turns, and at the very end.
      const { earned } = discoveries[i].requires;
      expect(step).toBeGreaterThan(earned > 2 ** 105 || (earned > 2 ** 44 && earned < 2 ** 46.1) ? 1.18 : 1.4);
      expect(step).toBeLessThan(2.01);
    }
    const first = discoveries[0];
    let state = { ...createState(0), salvage: 1e6, runEarned: first.requires.earned - 1, totalEarned: 1e6 };
    expect(getAvailableUpgrades(state).some(u => u.id === first.id)).toBe(false);
    state = { ...state, runEarned: first.requires.earned };
    expect(getAvailableUpgrades(state).some(u => u.id === first.id)).toBe(true);
    const before = getGlobalMultiplier({ ...state, achievements: {} });
    state = buyUpgrade(state, first.id);
    expect(state.log.find(entry => entry.kind === 'discovery')).toMatchObject({ id: first.id });
    expect(getGlobalMultiplier({ ...state, achievements: {} }) / before).toBeCloseTo(first.value);
  });

  it('have unique ids and positive prices', () => {
    expect(new Set(UPGRADES.map(u => u.id)).size).toBe(UPGRADES.length);
    expect(UPGRADES.every(u => u.cost > 0)).toBe(true);
    expect(new Set(ACHIEVEMENTS.map(a => a.id)).size).toBe(ACHIEVEMENTS.length);
  });
});

describe('eras', () => {
  it('advance with salvage recovered this cycle and are logged once', () => {
    let state = createState(0);
    state = click(state, ERA_THRESHOLDS[2]);
    expect(state.era).toBe(2);
    expect(state.highestEra).toBe(2);
    expect(state.log.filter(e => e.kind === 'era')).toEqual([expect.objectContaining({ era: 2, first: true })]);
    const far = tick({ ...rich(state, ERA_THRESHOLDS[10]) }, 1, () => 0.5);
    expect(far.era).toBe(10);
  });
});

describe('echoes', () => {
  it('appear after their timer, can be caught, and fade if ignored', () => {
    let state = { ...createState(0), echo: { timer: 1, active: null } };
    state = tick(state, 1, rng(0.5));
    expect(state.echo.active).toBeTruthy();
    const faded = tick(state, 20, rng(0.5));
    expect(faded.echo.active).toBeNull();
    expect(faded.echo.timer).toBeGreaterThan(0);
    const { state: caught, effect } = catchEcho(state, rng(0));
    expect(effect.id).toBe('cache');
    expect(caught.echoesCaught).toBe(1);
    expect(caught.salvage).toBeGreaterThanOrEqual(13);
    expect(catchEcho(caught).effect).toBeNull();
  });

  it('remembrance multiplies production for its duration only', () => {
    let state = buyBuilding(rich(createState(0), 1000), 'camp');
    state = { ...state, salvage: 0, echo: { timer: 0, active: { x: 0.5, y: 0.5, remaining: 5 } } };
    const { state: buffed, effect } = catchEcho(state, rng(0.6));
    expect(effect.id).toBe('remembrance');
    const after = tick(buffed, 100, () => 0.99);
    // 77 seconds at x7, then 23 at x1.
    expect(after.salvage).toBeCloseTo((77 * 7 + 23) * getBaseSps(buffed), 5);
    expect(after.buffs).toEqual([]);
  });

  it('Ancient Hands adds a bounded amount of production to every dig', () => {
    let state = buyBuilding(rich({ ...createState(0), era: 3 }, 1e6), 'camp', 10);
    state = { ...state, echo: { timer: 0, active: { x: 0.5, y: 0.5, remaining: 5 } } };
    const plain = getClickValue(state);
    const { state: hands, effect } = catchEcho(state, rng(0.99));
    expect(effect.id).toBe('ancientHands');
    // Each dig recovers ten seconds of base production, however it is buffed.
    expect(getClickValue(hands) - plain).toBeCloseTo(10 * getBaseSps(hands));
    const both = { ...hands, buffs: [...hands.buffs, { id: 'remembrance', production: 7, remaining: 50 }] };
    expect(getClickValue(both) - getClickValue({ ...both, buffs: both.buffs.filter(b => b.id !== 'ancientHands') })).toBeCloseTo(10 * getBaseSps(hands));
    expect(tick(hands, 30, () => 0.5).buffs).toEqual([]);
  });

  it('a geode only ever holds a relic already found, and some production with it', () => {
    let state = { ...rich(createState(0)), era: 3, clicks: 100, buildings: { camp: 20 } };
    let seed = 7;
    const noise = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let opened = 0;
    for (let n = 0; n < 6000; n++) {
      const { relic, geode } = state.dig;
      if (geode) expect(state.relics[relic]).toBeGreaterThan(0);
      const reward = getRelicReward(state), plain = getRelicReward({ ...state, dig: { ...state.dig, geode: false } });
      expect(reward - plain).toBeCloseTo(geode ? 90 * getBaseSps(state) : 0, 0);
      const { geodes } = state;
      state = click(state, 1, noise);
      if (state.geodes > geodes) { opened++; expect(geode).toBe(true); }
    }
    expect(state.geodes).toBe(opened);
    expect(opened).toBeGreaterThan(0);
    expect(turnCycle(state).geodes).toBe(opened);
  });

  it('Good Company follows how many of one building there are, up to a point', () => {
    const lone = { ...rich(createState(0)), era: 3, echo: { timer: 0, active: { x: 0.5, y: 0.5, remaining: 5, pair: ['goodCompany', 'cache'] } }, buildings: { scavenger: 14, camp: 20 } };
    const { state, effect } = catchEcho(lone, rng(0));
    expect(effect).toMatchObject({ id: 'goodCompany', building: 'camp' });
    expect(getSps(state) / getBaseSps(state)).toBeCloseTo(1 + 20 * 0.05);
    const more = buyBuilding(state, 'camp', 10);
    expect(getSps(more) / getBaseSps(more)).toBeCloseTo(1 + 30 * 0.05);
    const other = buyBuilding(state, 'scavenger', 10);
    expect(getSps(other) / getBaseSps(other)).toBeCloseTo(1 + 20 * 0.05);
    const crowd = buyBuilding(state, 'camp', 150);
    expect(getSps(crowd) / getBaseSps(crowd)).toBeCloseTo(1 + 80 * 0.05);
    // Nobody to keep company: it isn't among what a glimmer can give.
    const alone = { ...lone, buildings: { scavenger: 14 }, echo: { timer: 0, active: { x: 0.5, y: 0.5, remaining: 5 } } };
    for (let i = 0; i < 100; i++) expect(catchEcho(alone, rng(i / 100)).effect.id).not.toBe('goodCompany');
  });

  it('The Last Crew comes back once there has been one, as many as they left', () => {
    const shining = { timer: 0, active: { x: 0.5, y: 0.5, remaining: 5 } };
    const last = { buildings: { camp: 120, scavenger: 80 }, roads: {}, eraTimes: {}, earned: 1e13, time: 9000 };
    const first = { ...rich(createState(0)), era: 3, buildings: { camp: 10 }, echo: shining };
    const gifts = state => new Set(Array.from({ length: 200 }, (_, i) => catchEcho(state, rng(i / 200)).effect.id));
    expect(gifts(first)).not.toContain('lastCrew');
    expect(gifts({ ...first, last })).toContain('lastCrew');
    // Nobody can come back who has been forgotten.
    expect(gifts({ ...first, last, vow: 'amnesia' })).not.toContain('lastCrew');
    const helped = many => catchEcho({ ...first, last: { ...last, buildings: { camp: many } }, echo: { timer: 0, active: { ...shining.active, pair: ['lastCrew', 'cache'] } } }, rng(0)).state;
    expect(getSps(helped(200)) / getBaseSps(helped(200))).toBeCloseTo(3);
    expect(getSps(helped(5000)) / getBaseSps(helped(5000))).toBeCloseTo(6);
    expect(parseSave(JSON.stringify(helped(200))).buffs[0].production).toBeCloseTo(3);
  });

  it('never grant Ancient Hands before the Digital Age', () => {
    const state = { ...createState(0), echo: { timer: 0, active: { x: 0.5, y: 0.5, remaining: 5 } } };
    expect(catchEcho(state, rng(0.99)).effect.id).not.toBe('ancientHands');
    expect(catchEcho({ ...state, era: 3 }, rng(0.99)).effect.id).toBe('ancientHands');
  });

  it('never appear while the game is closed', () => {
    const state = { ...createState(0), echo: { timer: 1, active: null } };
    expect(advanceOffline(state, 3600).state.echo.active).toBeNull();
  });
});

describe('time away', () => {
  it('produces at the offline efficiency', () => {
    const state = { ...buyBuilding(rich(createState(0), 1000), 'camp'), salvage: 0 };
    const sps = getBaseSps(state);
    expect(advanceOffline(state, 1000).earned).toBeCloseTo(100 * sps);
    const patient = { ...state, memoryUpgrades: { patientRuins: true } };
    expect(advanceOffline(patient, 1000).earned).toBeCloseTo(250 * sps);
  });
});

describe('the cycle', () => {
  it('turns lifetime salvage into memories and keeps what the ruins remember', () => {
    // Memories are the cube root of lifetime salvage over MEMORY_DIVISOR (1e11).
    let state = rich(createState(0), 8e11);
    state = buyBuilding(state, 'camp', 10);
    expect(getPendingMemories(state)).toBe(2);
    expect(getNextMemoryAt(state)).toBe(27e11);
    const next = turnCycle(state);
    expect(next.memories).toBe(2);
    expect(next.cycles).toBe(1);
    expect(next.salvage).toBe(0);
    expect(next.buildings).toEqual({});
    expect(next.totalEarned).toBe(state.totalEarned);
    expect(next.achievements).toEqual(expect.objectContaining(state.achievements));
    expect(getPendingMemories(next)).toBe(0);
  });

  it('memories raise production and pay for lessons', () => {
    let state = { ...createState(0), memories: 10, buildings: { camp: 1 } };
    // Memories multiply production by 1 + 0.5·√memories.
    expect(getBaseSps(state)).toBeCloseTo(1 + 0.5 * Math.sqrt(10));
    state = buyMemoryUpgrade(state, 'starterKit');
    expect(getSpentMemories(state)).toBe(3);
    expect(getAvailableMemories(state)).toBe(7);
    // Spending memories never lowers their production bonus.
    expect(getBaseSps({ ...state, achievements: {} })).toBeCloseTo(1 + 0.5 * Math.sqrt(10));
    expect(buyMemoryUpgrade(state, 'starterKit')).toBe(state);
    expect(buyMemoryUpgrade(state, 'lingeringEcho')).toBe(state);
    const next = turnCycle(state);
    expect(next.buildings).toEqual({ scavenger: 10, camp: 10, foundry: 5 });
  });

  it('lessons change how a cycle plays', () => {
    const base = { ...createState(0), buildings: { camp: 10 }, memories: 100000 };
    const learn = (...ids) => ({ ...base, memoryUpgrades: Object.fromEntries(ids.map(id => [id, true])) });
    // Remembered Hands: double clicks plus a share of production.
    expect(getClickValue(learn('rememberedHands'))).toBeCloseTo(2 + getSps(base) * 0.01);
    // Discounts on buildings and on building upgrades.
    expect(getBuildingCost(learn('ancestralDiscount'), 'camp')).toBe(Math.ceil(100 * 1.15 ** 10 * 0.9));
    const tier = getUpgradeCost(base, 'camp:1');
    expect(getUpgradeCost(learn('rememberedBlueprints'), 'camp:1')).toBe(Math.ceil(tier * 0.5));
    expect(getUpgradeCost(learn('rememberedBlueprints'), 'callousedHands')).toBe(100);
    expect(getUpgradeCost(learn('thePattern', 'rememberedBlueprints'), 'camp:1')).toBe(Math.ceil(tier * 0.375));
    // Deeper memories and resonance raise what memories and achievements are worth.
    const noAch = s => ({ ...s, achievements: {} });
    const root = Math.sqrt(100000);
    expect(getGlobalMultiplier(noAch(learn('deepMemory'))) / getGlobalMultiplier(noAch(base))).toBeCloseTo((1 + 0.75 * root) / (1 + 0.5 * root));
    expect(getGlobalMultiplier(noAch(learn('deeperMemory'))) / getGlobalMultiplier(noAch(base))).toBeCloseTo((1 + root) / (1 + 0.5 * root));
    const achieved = { ...base, achievements: Object.fromEntries(ACHIEVEMENTS.slice(0, 50).map(a => [a.id, true])) };
    expect(getGlobalMultiplier({ ...achieved, memoryUpgrades: { resonance: true } }) / getGlobalMultiplier(achieved)).toBeCloseTo(2 / 1.5);
    expect(getGlobalMultiplier(learn('unbrokenChain')) / getGlobalMultiplier(base)).toBeCloseTo(1.5);
    // Head Start and Inheritance: a cycle starts with 0.1% or 1% of what the last one recovered.
    expect(turnCycle({ ...learn('headStart'), runEarned: 5e12, totalEarned: 5e12 }).salvage).toBe(5e9);
    const inherited = turnCycle({ ...learn('headStart', 'inheritance'), runEarned: 5e12, totalEarned: 5e12 });
    expect(inherited.salvage).toBe(5e10);
    expect(inherited.runEarned).toBe(5e10);
    expect(inherited.era).toBeGreaterThan(1);
  });
});

describe('archivists', () => {
  it('multiply production by achievements and wait for enough of them', () => {
    const achievements = n => Object.fromEntries(ACHIEVEMENTS.slice(0, n).map(a => [a.id, true]));
    let state = rich({ ...createState(0), era: 3, achievements: achievements(14) });
    expect(getAvailableUpgrades(state).some(u => u.id === 'archivist:3')).toBe(false);
    state = { ...state, achievements: achievements(40) };
    expect(getAvailableUpgrades(state).some(u => u.id === 'archivist:3')).toBe(true);
    state = buyUpgrade(state, 'archivist:3');
    expect(state.upgrades['archivist:3']).toBe(true);
    const { 'archivist:3': _, ...without } = state.upgrades;
    const count = Object.keys(state.achievements).length;
    expect(getGlobalMultiplier(state) / getGlobalMultiplier({ ...state, upgrades: without })).toBeCloseTo(1 + ARCHIVE_RATE * count);
  });
});

describe('the midwinter parcel', () => {
  it('holds ten minutes of production, once a year, in any cycle', () => {
    const state = { ...createState(0), buildings: { camp: 10 }, runEarned: 2e13, totalEarned: 2e13 };
    const opened = openParcel(state, 2026);
    expect(opened.salvage).toBeCloseTo(getBaseSps(state) * 600);
    expect(opened.log.some(entry => entry.kind === 'parcel')).toBe(true);
    expect(openParcel(opened, 2026)).toBe(opened);
    expect(openParcel(opened, null)).toBe(opened);
    expect(turnCycle(opened).parcel).toBe(2026);
    expect(openParcel(opened, 2027).parcel).toBe(2027);
  });
});

describe('a civilization with a name', () => {
  it('is remembered by it, tidied, in the ground and in saves', () => {
    const ended = { ...createState(0), totalEarned: 2e13, runEarned: 2e13, buildings: { camp: 3 } };
    const named = turnCycle(ended, null, null, '  The  Goat\nPeople of the Far Too Long Name ');
    expect(named.strata[0].name).toBe('The Goat People of the Far T');
    expect(parseSave(JSON.stringify(named)).strata).toEqual(named.strata);
    expect(turnCycle(ended, null, null, '   ').strata[0]).not.toHaveProperty('name');
    expect(parseSave(JSON.stringify({ ...named, strata: [{ ...named.strata[0], name: { evil: 1 } }] })).strata[0]).not.toHaveProperty('name');
  });
});

describe('the dog and the cat', () => {
  it('are befriended once, for good', () => {
    const met = petAnimal(createState(0), 'dog');
    expect([met.pets, met.achievements['pet:dog'], met.log.some(entry => entry.kind === 'pet')]).toEqual([{ dog: true }, true, true]);
    expect(petAnimal(met, 'dog')).toBe(met);
    expect(petAnimal(met, 'toString')).toBe(met);
    expect(turnCycle({ ...petAnimal(met, 'cat'), totalEarned: 2e13, runEarned: 2e13 }).pets).toEqual({ dog: true, cat: true });
    expect(parseSave(JSON.stringify({ ...met, pets: { dog: true, goat: true } })).pets).toEqual({ dog: true });
  });

  it('learns each tune once, where one has been', () => {
    const state = { ...createState(), highestEra: 2, era: 2, buildings: { scavenger: 10 } };
    expect(learnSong(state, 3)).toBe(state);
    expect(learnSong(state, 'x')).toBe(state);
    const known = learnSong(state, 2);
    expect(known.songs).toEqual({ 2: true });
    expect(known.salvage - state.salvage).toBeCloseTo(getSps(state) * 180);
    expect(known.achievements['songs:1']).toBe(true);
    expect(learnSong(known, 2)).toBe(known);
    expect(turnCycle({ ...known, runEarned: 1e15, totalEarned: 1e15 }).songs).toEqual({ 2: true });
  });

  it('has a tune for every place, on four stones', () => {
    for (let era = 1; era <= ERA_COUNT; era++) {
      expect(TUNES[era].notes.length).toBeGreaterThanOrEqual(3);
      expect(TUNES[era].notes.every(stone => Number.isInteger(pitch(stone)))).toBe(true);
    }
    expect(TUNES[10].notes.slice(0, 3)).toEqual(TUNES[1].notes);
  });
});

describe('crossroads', () => {
  const state = { ...createState(0), cycles: 1, era: 4, highestEra: 4, runEarned: 2e8, totalEarned: 2e13, buildings: { camp: 10 } };

  it('asks one question per era, oldest first, once a cycle has turned', () => {
    expect(getCrossroads({ ...state, cycles: 0 })).toBe(null);
    expect(takeRoad({ ...state, cycles: 0 }, 2, 0).roads).toEqual({});
    expect(getCrossroads(state)).toBe(2);
    const later = takeRoad(takeRoad(takeRoad(state, 2, 0), 3, 1), 4, 0);
    expect(later.roads).toEqual({ 2: 0, 3: 1, 4: 0 });
    expect(getCrossroads(later)).toBe(null);
  });

  it('closes the road not taken until the cycle turns', () => {
    const taken = takeRoad(state, 2, 0);
    expect(takeRoad(taken, 2, 1)).toBe(taken);
    expect(takeRoad(state, 5, 0)).toBe(state);
    expect(takeRoad(state, 2, 2)).toBe(state);
    const next = turnCycle({ ...taken, runEarned: 2e13 });
    expect(next.roads).toEqual({});
    expect(next.last.roads).toEqual({ 2: 0 });
    const again = { ...next, era: 2, runEarned: 2e4 };
    expect(takeRoad(again, 2, 0).achievements.otherWay).toBe(undefined);
    expect(takeRoad(again, 2, 1).achievements.otherWay).toBe(true);
  });

  it('asks something else later on, each question two cycles running', () => {
    const asked = (era, cycles) => getQuestion(era, cycles).answers[0] / 2;
    for (const era of Object.keys(CROSSROADS)) expect([asked(era, 1), CROSSROADS[era].questions.length, CROSSROADS[era].roads.length]).toEqual([0, 2, 4]);
    expect([1, 2, 3, 4, 5, 6].map(cycles => asked(2, cycles))).toEqual([0, 0, 1, 1, 0, 0]);
    expect([1, 2, 3, 4, 5, 6].map(cycles => asked(3, cycles))).toEqual([0, 1, 1, 0, 0, 1]);
    // Only this cycle's answers can be given, and the other way is an answer to the same question.
    const third = { ...state, salvage: 1e6, cycles: 3, last: { buildings: {}, roads: { 2: 1 }, eraTimes: {}, earned: 1, time: 1 } };
    expect(takeRoad(third, 2, 0)).toBe(third);
    expect(takeRoad(third, 2, 2).achievements.otherWay).toBe(undefined);
    expect(takeRoad({ ...third, last: { ...third.last, roads: { 2: 3 } } }, 2, 2).achievements.otherWay).toBe(true);
    expect(parseSave(JSON.stringify(takeRoad(third, 2, 3))).roads).toEqual({ 2: 3 });
    // Every road taken is remembered, in older saves as far as they know.
    expect(Object.keys(turnCycle({ ...takeRoad(third, 2, 3), runEarned: 2e13 }).walked)).toEqual(['2:3']);
    expect(parseSave(JSON.stringify({ ...third, walked: undefined, roads: { 2: 3 } })).walked).toEqual({ '2:1': true, '2:3': true });
    expect(getCacheAmount(takeRoad(third, 3, 3))).toBeGreaterThan(getCacheAmount(third));
    expect(getEchoLifetime(takeRoad(third, 2, 2))).toBeCloseTo(getEchoLifetime(third) * 1.5);
  });

  it('gives something and takes something', () => {
    // Taking a road also settles any achievements due, so take one first.
    const settled = { ...takeRoad(state, 2, 0), roads: {} };
    expect(getBaseSps(takeRoad(settled, 2, 0))).toBeCloseTo(getBaseSps(settled) * 1.06);
    expect(getRelicDigs(takeRoad(state, 2, 0))).toBeGreaterThan(getRelicDigs(state));
    expect(getRelicDigs(takeRoad(state, 2, 1))).toBeLessThan(getRelicDigs(state));
    expect(getOfflineEfficiency(takeRoad(state, 3, 0))).toBeCloseTo(getOfflineEfficiency(state) + 0.25);
    expect(getBuildingCost(takeRoad(state, 3, 1), 'camp')).toBeGreaterThan(getBuildingCost(state, 'camp'));
    expect(getBuffDuration(takeRoad({ ...state, era: 6 }, 6, 0), 10)).toBeCloseTo(13);
  });
});
