import { describe, expect, it } from 'vitest';
import { CHAPTERS, CYCLE_DISCOVERIES, DISCOVERIES, LATER_VOICES, VOICES, MESSAGES, FESTIVAL_LINES, MESSAGE_DISCOVERIES, MIDWINTER_LINES, SIGHTS, getSight, pickDiscovery, pickVoice } from '../lore.js';
import { CROSSROADS } from '../roads.js';
import { festivalOf } from '../../ui/scenes/seasons.js';
import { buyBuilding, createState, getClickValue, getInheritanceRate, getMemoryMultiplier, getSps, SIGHT_COUNT, leaveMessage, noticeSight, turnCycle } from '../engine.js';
import { parseSave, serializeSave } from '../save.js';

const sequence = (...values) => { let i = 0; return () => values[i++ % values.length]; };
const all = Object.values(DISCOVERIES).flat();
const withEcho = () => buyBuilding({ ...createState(0), salvage: 1e30, runEarned: 1e30, totalEarned: 1e30 }, 'echo');

describe('the story', () => {
  it('has a chapter, discoveries and personal cycle lines for every era', () => {
    for (let era = 1; era <= 10; era++) {
      expect(CHAPTERS[era].title && CHAPTERS[era].entry && CHAPTERS[era].leaving).toBeTruthy();
      expect(DISCOVERIES[era].length).toBeGreaterThan(0);
      expect(CYCLE_DISCOVERIES[era].length).toBeGreaterThanOrEqual(3);
    }
  });

  it('never announces events, rewards or systems the game does not have', () => {
    const stale = /!|destroys|corrupted|damaged|cache of supplies|production (halved|doubled)|[+×]\d/i;
    expect([...all, ...Object.values(CYCLE_DISCOVERIES).flat()].filter(line => stale.test(line))).toEqual([]);
  });

  it('has a festival for every season, on its own days, and something to say at each', () => {
    const on = (month, day) => festivalOf(new Date(2027, month - 1, day, 12));
    expect([on(3, 16), on(3, 17), on(3, 26), on(3, 27)]).toEqual([null, 'planting', 'planting', null]);
    expect([on(6, 20), on(7, 1)]).toEqual(['midsummer', null]);
    expect([on(10, 24), on(10, 31), on(11, 2), on(11, 3)]).toEqual([null, 'lanterns', 'lanterns', null]);
    expect([on(12, 18), on(1, 3), on(1, 4)]).toEqual(['midwinter', 'midwinter', null]);
    for (const [festival, lines] of Object.entries(FESTIVAL_LINES)) {
      expect(lines.length).toBeGreaterThanOrEqual(5);
      expect(lines).toContain(pickDiscovery({ era: 3, festival }, sequence(0.9, 0)));
    }
  });

  it('keeps personal lines for later cycles and carved messages for after the ending', () => {
    // A roll that would pick a personal line or a carved message.
    expect(Object.values(CYCLE_DISCOVERIES).flat()).not.toContain(pickDiscovery({ era: 3, cycles: 0 }, sequence(0.1, 0)));
    expect(CYCLE_DISCOVERIES[3]).toContain(pickDiscovery({ era: 3, cycles: 1 }, sequence(0.1, 0)));
    const carved = pickDiscovery({ era: 3, cycles: 2, message: 'guide' }, sequence(0.05, 0, 0));
    expect(carved).toBe(MESSAGE_DISCOVERIES[1].replace('{message}', MESSAGES.guide.text));
    expect(pickDiscovery({ era: 3, festival: 'midwinter' }, sequence(0.9, 0))).toBe(MIDWINTER_LINES[0]);
    expect(MIDWINTER_LINES).not.toContain(pickDiscovery({ era: 3 }, sequence(0.9, 0, 0)));
    expect(pickDiscovery({ era: 5, cycles: 1 }, sequence(0.6, 0))).toBe(DISCOVERIES[5][0]);
  });
});

describe('sights', () => {
  it('are noticed once each, only in eras reached, and stay noticed through cycles and saves', () => {
    const state = { ...createState(0), highestEra: 3 };
    expect(noticeSight(state, 4)).toBe(state);
    expect(noticeSight(state, 'x')).toBe(state);
    const seen = noticeSight(state, 2);
    expect(seen.sights).toEqual({ 2: true });
    expect(seen.log[0]).toMatchObject({ kind: 'sight', era: 2 });
    expect(seen.achievements['sights:1']).toBe(true);
    expect(noticeSight(seen, 2)).toBe(seen);
    expect(parseSave(serializeSave(seen)).sights).toEqual({ 2: true });
    expect(turnCycle({ ...seen, runEarned: 1e13, totalEarned: 1e13 }).sights).toEqual({ 2: true });
    for (let id = 1; id <= SIGHT_COUNT; id++) expect(SIGHTS[id].name && SIGHTS[id].text).toBeTruthy();
    // Each era's second passer-by is only there for those who have been before.
    expect(noticeSight(seen, 12)).toBe(seen);
    const again = noticeSight({ ...seen, cycles: 1 }, 12);
    expect(again.sights).toEqual({ 2: true, 12: true });
    expect(getSight(again.log.find(entry => entry.later))).toBe(SIGHTS[12]);
    expect(parseSave(serializeSave(again)).sights).toEqual(again.sights);
    expect(noticeSight({ ...seen, cycles: 1 }, 15)).toEqual({ ...seen, cycles: 1 });
  });
});

describe('the ending', () => {
  it('lets the builder of an Echo of Yourself leave a message that outlasts the cycle', () => {
    expect(leaveMessage(createState(0), 'warn').message).toBeNull();
    let state = withEcho();
    expect(leaveMessage(state, 'nonsense')).toBe(state);
    state = leaveMessage(state, 'warn');
    expect(state.message).toBe('warn');
    expect(state.log.slice(-2)).toMatchObject([{ kind: 'message', id: 'warn' }, { kind: 'achievement', id: 'message' }]);
    expect(leaveMessage(state, 'warn')).toBe(state);
    const next = turnCycle(state);
    expect(next.message).toBe('warn');
    expect(next.buildings.echo).toBeUndefined();
    // It can be rewritten once another Echo of Yourself is built.
    expect(leaveMessage(next, 'welcome')).toBe(next);
    expect(leaveMessage(withEcho(), 'welcome').message).toBe('welcome');
  });

  it('gives every message a lasting, different effect on later cycles', () => {
    const base = { ...withEcho(), memories: 100 };
    const [warn, welcome, guide] = ['warn', 'welcome', 'guide'].map(id => turnCycle(leaveMessage(base, id)));
    const none = turnCycle(base);
    for (const id of Object.keys(MESSAGES)) expect(MESSAGES[id].effect && MESSAGES[id].epilogue.length).toBeTruthy();
    // A warning makes memories stronger.
    expect(getMemoryMultiplier(warn) - 1).toBeCloseTo((getMemoryMultiplier(none) - 1) * 1.25);
    expect(getMemoryMultiplier(welcome)).toBe(getMemoryMultiplier(none));
    // A welcome makes each dig worth 5% of a second's production.
    const producing = s => ({ ...s, buildings: { scavenger: 50 } });
    expect(getClickValue(producing(welcome)) - getClickValue(producing(none))).toBeCloseTo(getSps(producing(welcome)) * 0.05);
    // A guide hands each new cycle 1% of the last one's salvage.
    expect(getInheritanceRate(guide)).toBe(0.01);
    expect(guide.runEarned).toBe(Math.floor(base.runEarned * 0.01));
    expect(none.runEarned).toBe(0);
  });

  it('is saved, and an unknown message is dropped', () => {
    const state = leaveMessage(withEcho(), 'guide');
    expect(parseSave(serializeSave(state)).message).toBe('guide');
    expect(parseSave(JSON.stringify({ ...JSON.parse(serializeSave(state)), message: 'forged' })).message).toBeNull();
  });
});

describe('voices', () => {
  it('move on once the cycle has turned, everyone in their own words', () => {
    for (const era of Object.keys(VOICES)) expect(LATER_VOICES[era]).toHaveLength(VOICES[era].length);
    for (const era of Object.keys(VOICES)) {
      const second = VOICES[era].map((_, who) => pickVoice({ era, who, again: true }, () => 0.1));
      second.forEach((line, who) => {
        expect(line.slice(0, line.indexOf(':'))).toBe(VOICES[era][who].slice(0, VOICES[era][who].indexOf(':')));
        expect(line.length).toBeLessThanOrEqual(120);
      });
      expect(new Set([...second, ...VOICES[era]]).size).toBe(12);
    }
    const lines = Object.values(LATER_VOICES).flat();
    expect(new Set(lines).size).toBe(lines.length);
    expect(pickVoice({ era: 1, who: 2 }, () => 0.1)).toBe(VOICES[1][2]);
    expect(pickVoice({ era: 1, who: 2, cycles: 1 }, () => 0.1)).toBe(`Bo: “${LATER_VOICES[1][2]}”`);
    expect(pickVoice({ era: 1, who: 2, cycles: 1 }, sequence(0.5, 0.9))).toBe(VOICES[1][2]);
  });


  it('come from the last civilization while it is back', () => {
    expect(pickVoice({ era: 6, who: 8, cycles: 1, back: { best: 'cosmicLoom' } }, sequence(0))).toMatch(/^One of the Weavers: “.+”$/);
    expect(pickVoice({ era: 6, who: 8, cycles: 1, back: { best: 'camp', name: 'Lowtown' } }, sequence(0))).toMatch(/^Someone from Lowtown: “.+”$/);
  });

  it('bring up the roads people were sent down', () => {
    const { voices } = CROSSROADS[2].roads[1];
    const said = pickVoice({ era: 3, who: 1, cycles: 1, roads: { 2: 1 } }, sequence(0.5, 0, 0.9));
    expect(voices.some(line => said.endsWith(`: “${line}”`))).toBe(true);
    for (const { roads } of Object.values(CROSSROADS)) for (const road of roads) expect(road.voices.length).toBeGreaterThan(1);
  });
});
