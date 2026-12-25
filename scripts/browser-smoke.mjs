#!/usr/bin/env node
// Plays the first minutes through real browser input on desktop and phone
// sizes: dig, buy, catch an echo, reload, and carry over an original-game save.
// Start the dev server first: npm run dev -- --host 127.0.0.1
//   node scripts/browser-smoke.mjs [--url http://127.0.0.1:5173/] [--screenshots]
import { TUNES } from '../src/game/tunes.js';
import puppeteer, { PUPPETEER_REVISIONS } from 'puppeteer';
import { Browser, computeExecutablePath, detectBrowserPlatform } from '@puppeteer/browsers';
import { existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const url = args.includes('--url') ? args[args.indexOf('--url') + 1] : 'http://127.0.0.1:5173/';
const screenshots = args.includes('--screenshots');
const shotDir = 'test-results';
if (screenshots) mkdirSync(shotDir, { recursive: true });

const cached = computeExecutablePath({ browser: Browser.CHROMEHEADLESSSHELL, buildId: PUPPETEER_REVISIONS['chrome-headless-shell'], cacheDir: process.env.PUPPETEER_CACHE_DIR || join(homedir(), '.cache', 'puppeteer'), platform: detectBrowserPlatform() });
const browser = await puppeteer.launch({
  headless: true,
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
  executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || (existsSync(cached) ? cached : undefined),
});

const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };

// A dialog is deaf for its first half second, so read it as a player would.
const read = () => new Promise(resolve => setTimeout(resolve, 600));

async function session(name, viewport, setup, setupArg) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.setViewport(viewport);
  if (setup) await page.evaluateOnNewDocument(setup, setupArg);
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__game, { timeout: 10000 });
  const state = () => page.evaluate(() => window.__game.getState());
  const shot = async label => { if (screenshots) await page.screenshot({ path: `${shotDir}/${name}-${label}.png` }); };
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  return { page, errors, state, shot, overflow, close: () => context.close() };
}

async function play(name, viewport, setup) {
  const s = await session(name, viewport, setup);
  const { page } = s;
  // Below 1100px the store and journal share a column behind section buttons.
  // A tablet held upright shows the store and the journal at once.
  const mobile = viewport.width <= 1100 && !(viewport.width > 700 && viewport.height > 900 && viewport.height >= viewport.width);
  await page.evaluate(() => window.__game.setSpeed(0));
  await s.shot('start');

  // Dig by hand with real pointer input, low in the scene where no seam opens.
  const target = await page.$('.dig-target');
  const box = await target.boundingBox();
  check(box && box.width >= 200 && box.height >= 120, `${name}: the dig target is too small (${JSON.stringify(box)})`);
  for (let i = 0; i < 20; i++) await page.mouse.click(box.x + box.width * (0.3 + (i % 5) * 0.1), box.y + box.height * 0.93);
  let state = await s.state();
  check(state.clicks === 20 && state.salvage === 20, `${name}: 20 digs gave ${state.clicks} clicks and ${state.salvage} salvage`);
  const counter = await page.$eval('.salvage span', el => el.textContent);
  check(counter === '20', `${name}: counter shows ${counter}`);

  // A seam in the crust is worth more when the tap lands on it.
  const strikeAt = await page.evaluate(() => {
    window.__game.setState(s => ({ ...s, dig: { ...s.dig, seam: { x: 0.3, y: 0.3, age: 0 } } }));
    const stage = document.querySelector('.ruins-stage').getBoundingClientRect();
    const radius = Math.min(stage.height * 0.175, stage.width * 0.155);
    return { x: stage.x + stage.width / 2 + 0.3 * radius, y: stage.y + stage.height * 0.635 + 0.3 * radius };
  });
  // Two frames on, the page knows about the seam, however slow the machine.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await new Promise(resolve => setTimeout(resolve, 100));
  await page.mouse.click(strikeAt.x, strikeAt.y);
  state = await s.state();
  check(state.strikes === 1 && state.salvage === 22, `${name}: striking a seam gave ${state.strikes} strikes and ${state.salvage} salvage`);
  await page.evaluate(() => window.__game.setState(s => ({ ...s, salvage: 20 })));

  // Buy the first building from the store.
  if (mobile) await page.click('.mobile-nav button:first-child');
  await page.click('.buildings .building.affordable');
  state = await s.state();
  check(state.buildings.scavenger === 1 && state.salvage === 5, `${name}: buying a Scavenger left ${JSON.stringify(state.buildings)} and ${state.salvage} salvage`);

  // Buy an upgrade by clicking its tile (touch needs a second tap).
  await page.evaluate(() => window.__game.setState(s => ({ ...s, salvage: s.salvage + 200, runEarned: s.runEarned + 200, totalEarned: s.totalEarned + 200 })));
  const tile = await page.waitForSelector('.upgrade-tile.affordable');
  if (viewport.hasTouch) {
    // The first tap only shows what the improvement does.
    await tile.tap();
    const detail = await page.$eval('.upgrade-detail', el => el.textContent);
    check(Object.keys((await s.state()).upgrades).length === 0 && /twice|produce|All production/.test(detail), `${name}: the first tap bought the improvement instead of showing it (${detail})`);
    await tile.tap();
  } else await tile.click();
  state = await s.state();
  check(Object.keys(state.upgrades).length >= 1, `${name}: no upgrade was bought from the tile`);

  // Production runs in real time.
  await page.evaluate(() => window.__game.setSpeed(1));
  const before = (await s.state()).totalEarned;
  await new Promise(resolve => setTimeout(resolve, 1500));
  check((await s.state()).totalEarned > before, `${name}: buildings did not produce`);

  // An echo appears in the ruins and can be caught.
  await page.evaluate(() => window.__game.setState(s => ({ ...s, echo: { timer: 0, active: { x: 0.4, y: 0.4, remaining: 12 } } })));
  await page.waitForSelector('.echo-orb');
  await page.click('.echo-orb');
  state = await s.state();
  // One glimmer in fourteen starts a trail, which lights the next one at once.
  check(state.echoesCaught === 1 && (!state.echo.active || state.echo.active.trail === 1), `${name}: the echo was not caught (${JSON.stringify([state.echoesCaught, state.echo])})`);
  await s.shot('playing');

  // Every journal tab opens without errors.
  if (mobile) await page.click('.mobile-nav button:last-child');
  for (const label of ['The Cycle', 'Achievements', 'Stats', 'Options', 'Chronicle']) {
    const [tab] = await page.$$(`xpath/.//button[@role="tab"][contains(., "${label}")]`);
    check(!!tab, `${name}: missing ${label} tab`);
    if (tab) await tab.click().catch(async error => {
      throw new Error(`${label}: ${error.message} ${JSON.stringify(await tab.evaluate(el => ({ connected: el.isConnected, rect: el.getBoundingClientRect().toJSON(), top: document.elementFromPoint(el.getBoundingClientRect().x + 5, el.getBoundingClientRect().y + 5)?.outerHTML.slice(0, 120) })))}`);
    });
  }
  await s.shot('journal');
  check(await s.overflow() <= 0, `${name}: page scrolls horizontally by ${await s.overflow()}px`);

  // Rapid clicking and double- or triple-clicking text never selects it, and zoom is locked.
  for (const selector of ['.salvage', '.ticker', '.tab-body', '.building-name', '.dig-target']) {
    const box = await (await page.$(selector))?.boundingBox();
    if (!box) continue;
    const y = box.y + Math.min(10, box.height / 2);
    await page.mouse.click(box.x + box.width / 2, y, { count: 3 });
    let selected = await page.evaluate(() => window.getSelection().toString());
    check(selected === '', `${name}: triple-clicking ${selector} selected "${selected.slice(0, 60)}"`);
    // Dragging across it, as a finger or mouse does when a press slips.
    await page.mouse.move(box.x + 2, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width - 2, y, { steps: 8 });
    await page.mouse.up();
    selected = await page.evaluate(() => window.getSelection().toString());
    check(selected === '', `${name}: dragging across ${selector} selected "${selected.slice(0, 60)}"`);
  }
  const saveBoxSelectable = await page.evaluate(() => {
    const box = document.createElement('textarea');
    document.body.append(box);
    const style = getComputedStyle(box);
    const ok = (style.userSelect || style.webkitUserSelect) === 'text';
    box.remove();
    return ok;
  });
  check(saveBoxSelectable, `${name}: the save text box cannot be selected`);
  if (mobile) {
    // However far down the store you are, the dig stays in reach.
    const pinned = await page.evaluate(() => {
      const panels = document.querySelectorAll('.store, .journal');
      for (const panel of panels) panel.style.minHeight = '3000px';
      window.scrollTo(0, 1200);
      const stage = document.querySelector('.ruins-stage').getBoundingClientRect();
      const nav = document.querySelector('.mobile-nav').getBoundingClientRect();
      const found = { scroll: window.scrollY, top: stage.top, bottom: stage.bottom, nav: nav.bottom, height: window.innerHeight };
      for (const panel of panels) panel.style.minHeight = '';
      window.scrollTo(0, 0);
      return found;
    });
    check(pinned.scroll > 1000 && pinned.top >= 0 && pinned.bottom < pinned.height, `${name}: the scene scrolls away (${JSON.stringify(pinned)})`);
    if (viewport.width <= 700) check(Math.abs(pinned.nav - pinned.height) < 2, `${name}: the section buttons scroll away (${JSON.stringify(pinned)})`);
  }
  const viewportMeta = await page.$eval('meta[name=viewport]', el => el.content);
  check(/user-scalable=no/.test(viewportMeta) && /maximum-scale=1/.test(viewportMeta), `${name}: zoom is not locked (${viewportMeta})`);

  // Progress survives a reload.
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  const saved = await s.state();
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__game);
  state = await s.state();
  check(state.buildings.scavenger === saved.buildings.scavenger && state.clicks === saved.clicks, `${name}: reload lost progress`);
  check(s.errors.length === 0, `${name}: console errors: ${s.errors.join(' | ')}`);
  await s.close();
}

async function legacy() {
  const old = JSON.stringify({ era: 7, lifetimeHighestEra: 9, prestigeCount: 2, resources: { labor: { amount: 1 } } });
  const t = await session('legacy', { width: 1280, height: 800 }, text => {
    if (!localStorage.getItem('the-ruins-remember-save')) localStorage.setItem('incremental-game-save', text);
  }, old);
  await t.page.waitForSelector('.modal');
  const text = await t.page.$eval('.modal', el => el.textContent);
  check(/65 memories/.test(text), `legacy: welcome said "${text}"`);
  check((await t.state()).bonusMemories === 65, 'legacy: memories were not granted');
  await t.shot('welcome');
  await read();
  await t.page.click('.modal button');
  check(!(await t.page.$('.modal')), 'legacy: welcome did not close');
  check(t.errors.length === 0, `legacy: console errors: ${t.errors.join(' | ')}`);
  await t.close();
}

// The story beats: the first turn of the cycle, then the ending and its message.
async function story() {
  const s = await session('story', { width: 1280, height: 800 });
  const { page } = s;
  const byText = async (selector, text) => (await page.$$(`xpath/.//${selector}[contains(., "${text}")]`))[0];
  await page.evaluate(() => window.__game.setState(st => ({ ...st, totalEarned: 8e12, runEarned: 8e12 })));
  await (await byText('button[@role="tab"]', 'The Cycle')).click();
  await (await byText('button', 'Let the cycle turn')).click();
  await (await byText('div[@class="confirm"]//button', 'Let the cycle turn')).click();
  await page.waitForSelector('.modal.story');
  const first = await page.$eval('.modal.story', el => el.textContent);
  check(/The cycle turns/.test(first), `story: first cycle showed "${first.slice(0, 80)}"`);
  await s.shot('first-cycle');
  await read();
  await page.click('.modal.story > button');
  check(!(await page.$('.modal')), 'story: first cycle story did not close');

  await page.evaluate(() => window.__game.setState(st => ({ ...st, era: 10, runEarned: 1e22, totalEarned: 1e22, buildings: { ...st.buildings, echo: 1 } })));
  await page.waitForSelector('.message-choices');
  const ending = await page.$eval('.modal.story', el => el.textContent);
  check(/The final truth/.test(ending) && /choose what it says/.test(ending), 'story: the ending did not appear');
  await s.shot('ending');
  await read();
  await (await byText('div[@class="message-choices"]/button', 'Guide them')).click();
  check((await s.state()).message === 'guide', 'story: choosing a message did not record it');
  // The epilogue follows: the message's ending, a look back, and the last turn.
  await page.waitForSelector('.epilogue-message');
  const epilogue = await page.$eval('.modal.story', el => el.textContent);
  check(epilogue.split('turns on purpose').length === 2, 'story: the epilogue repeats itself');
  check(/What the ruins will say/.test(epilogue) && /Time in the ruins/.test(epilogue), `story: epilogue showed "${epilogue.slice(0, 80)}"`);
  await s.shot('epilogue');
  const cycles = (await s.state()).cycles;
  await read();
  await (await byText('div[@class="modal-actions"]/button', 'Let the cycle turn')).click();
  const after = await s.state();
  check(after.cycles === cycles + 1 && after.message === 'guide' && !after.buildings.echo, 'story: the epilogue did not turn the cycle with the message');
  check(!(await page.$('.modal')), 'story: the epilogue stayed open after turning');
  await (await byText('button[@role="tab"]', 'Chronicle')).click();
  const card = await page.$eval('.message-card', el => el.textContent);
  // An older place can be visited without leaving the present.
  const era = (await s.state()).era;
  await page.click('.pager button');
  await (await byText('span[@class="back"]/button', 'Go back there')).click();
  await page.waitForSelector('.visiting');
  check((await s.state()).era === era, 'story: visiting an older era changed the game');
  await s.shot('visiting');
  await page.click('.visiting');
  check(!(await page.$('.visiting')), 'story: could not return to the present');
  check(/Everything you need is already buried here/.test(card), `story: chronicle shows "${card}"`);
  check(s.errors.length === 0, `story: console errors: ${s.errors.join(' | ')}`);
  await s.close();
}

// The people around the ring speak when pointed at, and the visitor advises.
async function people() {
  const s = await session('people', { width: 1280, height: 800 });
  const { page } = s;
  await page.evaluate(() => window.__game.setState(st => ({ ...st, era: 2, highestEra: 2, visitor: 1, totalEarned: 3e4, runEarned: 3e4, clicks: 50, buildings: { scavenger: 200, camp: 120 } })));
  await page.waitForFunction(() => window.__game.getState().visitor === 2);
  // She takes a moment to arrive.
  await new Promise(resolve => setTimeout(resolve, 2500));
  const { x, y, width, height } = await (await page.$('.ruins-stage')).boundingBox();
  const spoke = () => page.evaluate(() => [/“/.test(document.querySelector('.ticker').textContent), /She looks at the camp/.test(document.querySelector('.toasts').textContent)]);
  let voice = false, advice = false;
  for (const down of [0.76, 0.88]) {
    for (let across = 0.15; across < 0.5; across += 0.025) {
      await page.mouse.move(x + width * across, y + height * down);
      const [said, advised] = await spoke();
      voice ||= said; advice ||= advised;
    }
  }
  check((await s.state()).pets.cat, 'people: the cat did not notice being petted');
  check(voice, 'people: nobody around the ring spoke when pointed at');
  check(advice, 'people: the visitor gave no advice when pointed at');
  check(s.errors.length === 0, `people: console errors: ${s.errors.join(' | ')}`);
  await s.close();
}

// Shift to buy ten, holding to dig, sitting and wandering, muting, and the
// line about whoever the new cycle is built over.
async function comforts() {
  const s = await session('comforts', { width: 1280, height: 800 });
  const { page } = s;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const text = selector => page.$eval(selector, el => el.textContent).catch(() => '');
  const button = async name => {
    for (const el of await page.$$('button')) if ((await el.evaluate(b => b.textContent.trim())) === name) return el;
    return null;
  };
  await page.evaluate(() => {
    localStorage.setItem('the-ruins-remember-settings', JSON.stringify({ hold: true }));
    window.__game.setState(st => ({ ...st, cycles: 2, era: 3, highestEra: 4, visitor: 4, clicks: 50, salvage: 1e6, runEarned: 2e13, totalEarned: 9e13, runTime: 900, buildings: { camp: 20 }, sights: { 1: true } }));
    window.dispatchEvent(new Event('pagehide'));
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__game);
  await wait(400);
  check(!(await page.$('.modal')), 'comforts: reloading was taken for going away');

  await page.keyboard.down('Shift');
  await page.evaluate(() => [...document.querySelectorAll('button.building')].find(b => /Scavenger/.test(b.textContent)).click());
  await page.keyboard.up('Shift');
  check((await s.state()).buildings.scavenger === 10, 'comforts: Shift did not buy ten');

  const { x, y, width, height } = await (await page.$('.ruins-stage')).boundingBox();
  const { clicks } = await s.state();
  await page.mouse.move(x + width / 2, y + height * 0.9);
  await page.mouse.down();
  await page.waitForFunction(before => window.__game.getState().clicks >= before + 3, { timeout: 5000 }, clicks).catch(() => failures.push('comforts: holding did not keep digging'));
  await page.mouse.up();
  await wait(100);
  const after = (await s.state()).clicks;
  await wait(500);
  check((await s.state()).clicks === after, 'comforts: digging went on after letting go');

  await page.evaluate(() => document.activeElement.blur());
  await page.keyboard.press('KeyZ');
  await page.waitForSelector('.sitting');
  const wander = await button('Wander');
  check(wander, 'comforts: nowhere to wander while sitting');
  await wander?.click();
  check(await button('Stay here'), 'comforts: wandering did not begin');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('.sitting'));
  check(!(await page.$('.visiting')), 'comforts: getting up did not return to the present');

  await page.keyboard.press('KeyN');
  check(/muted/.test(await text('.music-toggle')), 'comforts: N did not mute');
  await (await page.$('.music-toggle')).click();
  check(/on/.test(await text('.music-toggle')), 'comforts: the button did not bring the sound back');

  // The old stones play a tune, and know when it is played back.
  await page.evaluate(() => document.activeElement.blur());
  const { era } = await s.state();
  for (const stone of TUNES[era].notes) await page.keyboard.press(['KeyE', 'KeyR', 'KeyT', 'KeyY'][stone]);
  await page.waitForFunction(at => window.__game.getState().songs[at], { timeout: 5000 }, era).catch(() => failures.push('comforts: the tune was not learned'));

  // Two answers, one question at a time, and no way back to the other.
  await page.click('.signpost');
  await page.waitForSelector('.crossroads .message-choices button');
  await read();
  await page.$eval('.crossroads .message-choices button', el => el.click());
  check((await s.state()).roads[2] === 0, 'comforts: the road was not taken');
  await page.waitForFunction(() => /old machine|stay awake/.test(document.querySelector('.crossroads')?.textContent), { timeout: 5000 }).catch(() => check(false, 'comforts: the next question did not follow'));
  await page.keyboard.press('Escape');
  check(await page.$('.signpost'), 'comforts: the next question is missing');

  await (await page.$$('[role=tab]'))[1].click();
  await page.$eval('.cycle > button.primary', el => el.click());
  await page.waitForSelector('.confirm');
  await page.$eval('.confirm button.primary', el => el.click());
  await page.waitForFunction(() => /begins, over/.test(document.querySelector('.chapter-card')?.textContent), { timeout: 6000 }).catch(() => failures.push('comforts: nobody was named when the cycle turned'));
  check(s.errors.length === 0, `comforts: console errors: ${s.errors.join(' | ')}`);
  await s.close();
}

// A phone on its side still shows the whole scene, with the store beside it.
async function sideways() {
  const s = await session('sideways', { width: 740, height: 360, isMobile: true, hasTouch: true });
  const { page } = s;
  const box = selector => page.$eval(selector, el => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; });
  const stage = await box('.ruins-stage'), store = await box('.store');
  check(stage.top >= 0 && stage.bottom <= 360, `sideways: the scene runs from ${stage.top} to ${stage.bottom} in a 360px window`);
  check(store.left >= stage.right && store.top < 360, 'sideways: the store is not beside the scene');
  await s.shot('sideways');
  await s.close();
}

// A browser told to block site data: playable, and honest about saving.
async function unsaved() {
  const s = await session('unsaved', { width: 1280, height: 800 });
  const { page } = s;
  await page.evaluateOnNewDocument(() => {
    const deny = () => { throw new DOMException('denied', 'SecurityError'); };
    Object.defineProperty(window, 'localStorage', { get: deny });
    LockManager.prototype.request = async () => deny();
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__game, { timeout: 5000 }).catch(() => failures.push('unsaved: the game does not start without storage'));
  await page.click('.ruins-stage');
  await page.waitForFunction(() => window.__game.getState().clicks === 1, { timeout: 2000 }).catch(() => failures.push('unsaved: nothing can be dug without storage'));
  check(await page.$('.warning'), 'unsaved: no word that nothing will be kept');
  await s.close();
}

// A computer that slept with the game open: the date moves on, the page's own clock doesn't.
async function asleep() {
  const s = await session('asleep', { width: 1280, height: 800 }, () => {
    const now = Date.now.bind(Date);
    window.__slept = 0;
    Date.now = () => now() + window.__slept;
  });
  const { page } = s;
  await page.evaluate(() => { window.__game.setState(state => ({ ...state, buildings: { scavenger: 50 } })); window.__slept = 8 * 3600e3; });
  await page.waitForFunction(() => /8h 0m/.test(document.querySelector('.away')?.textContent), { timeout: 3000 }).catch(() => failures.push('asleep: nothing was made while the computer slept'));
  check(s.errors.length === 0, `asleep: console errors: ${s.errors.join(' | ')}`);
  await s.close();
}

// Buying with the mouse and digging with Space: the button bought from must not keep the key.
async function bothHands() {
  const s = await session('bothHands', { width: 1280, height: 800 });
  const { page } = s;
  await page.evaluate(() => window.__game.setState(state => ({ ...state, salvage: 5000 })));
  await page.waitForSelector('button.building:not(:disabled)');
  await page.click('button.building:not(:disabled)');
  const before = await s.state();
  for (let i = 0; i < 3; i++) await page.keyboard.press('Space');
  const after = await s.state();
  check(Object.keys(before.buildings).length === 1, 'both hands: the click bought nothing');
  check(after.clicks === before.clicks + 3 && JSON.stringify(after.buildings) === JSON.stringify(before.buildings), 'both hands: Space went on buying after a click in the store');
  // Something is discovered in the middle of quick clicks, and the list moves down.
  await page.evaluate(() => window.__game.setState(state => ({ ...state, salvage: 1e5, buildings: { scavenger: 5, camp: 2 } })));
  await page.waitForFunction(() => document.querySelector('[data-id="camp"] .building-owned')?.textContent === '2');
  const row = await (await page.$('[data-id="camp"]')).boundingBox();
  await page.mouse.click(row.x + 60, row.y + 20);
  await page.evaluate(() => window.__game.setState(state => ({ ...state, runEarned: 7000, totalEarned: 7000 })));
  await page.waitForSelector('[data-id="foundry"]');
  await page.mouse.click(row.x + 60, row.y + 20);
  const bought = (await s.state()).buildings;
  check(bought.camp === 4 && bought.scavenger === 5 && !bought.foundry, `both hands: quick clicks went astray (${JSON.stringify(bought)})`);
  await page.evaluate(() => window.__game.setState(state => ({ ...state, runEarned: 100, totalEarned: 100, buildings: { scavenger: 5, camp: 2 } })));
  await page.waitForFunction(() => !document.querySelector('[data-id="foundry"]'));
  await page.keyboard.press('1');
  await page.evaluate(() => window.__game.setState(state => ({ ...state, runEarned: 7000, totalEarned: 7000 })));
  await page.waitForSelector('[data-id="foundry"]');
  await page.keyboard.press('1');
  const keyed = (await s.state()).buildings;
  check(keyed.camp === 4 && !keyed.foundry, `both hands: a key changed its meaning in a run of presses (${JSON.stringify(keyed)})`);
  // The ending opens while the player is still digging, and waits to be read.
  await page.evaluate(() => window.__game.setState(state => ({ ...state, buildings: { ...state.buildings, echo: 1 } })));
  for (let i = 0; i < 12; i++) { await page.keyboard.press('Space'); await new Promise(resolve => setTimeout(resolve, 60)); }
  check(await page.$('[role="dialog"]'), 'both hands: digging dismissed the ending');
  await s.close();
}

// An imported save has been working all along, and whatever it or a reset replaces can be had back.
async function broughtBack() {
  const s = await session('broughtBack', { width: 1280, height: 800 });
  const { page } = s;
  const press = name => page.evaluate(label => { const button = [...document.querySelectorAll('button')].find(b => b.textContent === label); button?.click(); return !!button; }, name);
  await page.evaluate(() => window.__game.setState(state => ({ ...state, salvage: 777, runEarned: 777, totalEarned: 777 })));
  await press('Options');
  check(!(await press('Bring back the game before this one')), 'brought back: an offer to undo nothing');
  const moved = JSON.stringify({ ...await s.state(), salvage: 0, clicks: 5, buildings: { scavenger: 50 }, lastSaved: Date.now() - 8 * 3600e3 });
  await page.type('.options textarea', ' ');
  await page.evaluate(text => {
    const area = document.querySelector('.options textarea');
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(area, text);
    area.dispatchEvent(new Event('input', { bubbles: true }));
  }, moved);
  await press('Import text');
  await page.waitForFunction(() => /8h 0m/.test(document.querySelector('.away')?.textContent), { timeout: 3000 }).catch(() => failures.push('brought back: an imported save had stood still'));
  await new Promise(resolve => setTimeout(resolve, 600));
  await page.click('.away button.primary');
  check((await s.state()).clicks === 5, 'brought back: the save was not imported');
  await press('Bring back the game before this one');
  const back = await s.state();
  check(back.salvage === 777 && !back.buildings.scavenger, 'brought back: the game before the import is gone');
  await press('Hard reset');
  await page.waitForSelector('.confirm');
  await press('Erase');
  await page.waitForFunction(() => window.__game.getState().totalEarned === 0);
  await press('Bring back the game before this one');
  check((await s.state()).salvage === 777, 'brought back: the game before the reset is gone');
  // Every tab opens at its beginning.
  await press('Achievements');
  await page.$eval('.tab-body', body => { body.scrollTop = 900; });
  await press('Relics');
  check(await page.$eval('.tab-body', body => body.scrollTop) === 0, 'brought back: a tab opened partway down');
  check(s.errors.length === 0, `brought back: console errors: ${s.errors.join(' | ')}`);
  await s.close();
}

// A tab forgotten elsewhere hands the game over when asked, and one that can't answer has it taken away.
async function twoTabs() {
  const s = await session('twoTabs', { width: 1280, height: 800 });
  const salvage = page => page.evaluate(() => window.__game?.getState().salvage);
  const next = async (label, from, frozen, amount) => {
    await from.evaluate(value => window.__game.setState(state => ({ ...state, salvage: value })), amount);
    // A frozen tab has saved already, and hears nothing.
    if (frozen) await from.evaluate(() => { window.dispatchEvent(new Event('pagehide')); });
    const page = await from.browserContext().newPage();
    page.on('pageerror', error => s.errors.push(error.message));
    if (frozen) await page.evaluateOnNewDocument(() => { BroadcastChannel.prototype.postMessage = () => {}; });
    await page.goto(url);
    await page.waitForSelector('.warning button', { timeout: 5000 });
    await page.click('.warning button');
    await page.waitForFunction(value => window.__game?.getState().salvage === value && !document.querySelector('.warning'), { timeout: 6000 }, amount)
      .catch(() => failures.push(`two tabs: the game did not come over (${label})`));
    await from.waitForFunction(() => /carried on in another tab/.test(document.querySelector('.warning')?.textContent), { timeout: 3000 })
      .catch(() => failures.push(`two tabs: the old tab does not say where the game went (${label})`));
    return page;
  };
  const second = await next('asked', s.page, false, 1234);
  await next('taken', second, true, 4321);
  // And back again to the first one.
  await s.page.bringToFront();
  await s.page.click('.warning button');
  await s.page.waitForFunction(() => window.__game?.getState().salvage === 4321, { timeout: 6000 }).catch(async () => failures.push(`two tabs: the game did not come back (${await salvage(s.page)})`));
  check(s.errors.length === 0, `two tabs: console errors: ${s.errors.join(' | ')}`);
  await s.close();
}

// A page being translated by the browser, which swaps every word for one in a <font> element.
async function translated() {
  const s = await session('translated', { width: 1280, height: 800 });
  const { page } = s;
  await page.evaluate(() => {
    const settled = node => { for (let el = node.parentElement; el; el = el.parentElement) if (el.tagName === 'FONT' || el.translate === false) return true; return false; };
    const translate = root => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), words = [];
      while (walker.nextNode()) words.push(walker.currentNode);
      for (const word of words) {
        if (!word.data.trim() || settled(word)) continue;
        const font = document.createElement('font');
        font.textContent = `¿${word.data}?`;
        word.replaceWith(font);
      }
    };
    translate(document.body);
    new MutationObserver(changes => { for (const { target } of changes) if (target.isConnected) translate(target.nodeType === 3 ? target.parentNode : target); })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const set = patch => page.evaluate(change => window.__game?.setState(state => ({ ...state, ...change })), patch);
  const tabs = async () => { for (let i = 0; i < 5; i++) { await page.evaluate(n => document.querySelectorAll('.tabs button')[n]?.click(), i); await wait(80); } };
  await set({ salvage: 5e5, runEarned: 5e5, totalEarned: 5e5, clicks: 100 });
  await wait(200);
  for (const key of '1231u12') { await page.keyboard.press(key); await wait(40); }
  await tabs();
  await set({ salvage: 1e9, runEarned: 5e8, totalEarned: 5e8, echo: { timer: 0, active: { x: 0.5, y: 0.4, remaining: 9 } } });
  await page.keyboard.press('g');
  for (const key of '1231u12') { await page.keyboard.press(key); await wait(40); }
  await set({ cycles: 2, era: 5, highestEra: 5, buildings: { scavenger: 7 } });
  await tabs();
  await wait(200);
  const seen = await page.evaluate(() => ({ count: document.querySelector('.salvage .long')?.textContent, row: document.querySelector('[data-id="scavenger"]')?.textContent }));
  check(parseFloat(seen.count) > 0 && /¿Scavenger\?.*¿7\?/.test(seen.row), `translated: the page stopped following the game (${JSON.stringify(seen)})`);
  check(s.errors.length === 0, `translated: console errors: ${s.errors.join(' | ')}`);
  await s.close();
}

// Android's Back closes what is open, one thing at a time, and only then leaves the game.
async function back() {
  const s = await session('back', { width: 390, height: 844, isMobile: true, hasTouch: true }, () => {
    const Real = window.CloseWatcher;
    window.__watchers = new Set();
    window.CloseWatcher = class extends Real {
      constructor() { super(); window.__watchers.add(this); }
      destroy() { window.__watchers.delete(this); super.destroy(); }
    };
  });
  const { page } = s;
  const press = () => page.evaluate(() => { const top = [...window.__watchers].at(-1); if (!top) return false; window.__watchers.delete(top); top.requestClose(); return true; });
  const tap = async selector => { await page.waitForSelector(selector); await page.tap(selector); };
  await page.evaluate(() => window.__game.setState(state => ({ ...state, cycles: 2, era: 3, highestEra: 3 })));
  check(!(await press()), 'back: something would close with nothing open');
  await tap('.mobile-nav button:last-child');
  await page.waitForSelector('.show-journal');
  await tap('.signpost');
  await page.waitForSelector('.crossroads');
  await press();
  await page.waitForFunction(() => !document.querySelector('.crossroads'), { timeout: 2000 }).catch(() => failures.push('back: the dialog stayed open'));
  check(await page.$('.show-journal'), 'back: more than the dialog closed');
  await press();
  await page.waitForSelector('.show-store', { timeout: 2000 }).catch(() => failures.push('back: the journal stayed open'));
  check(!(await press()), 'back: something is still waiting to be closed');
  // A vow is begun from far down the page, and the question it asks must come into view.
  await page.evaluate(() => window.__game.setState(state => ({ ...state, memories: 50, totalEarned: 9e18, memoryUpgrades: { starterKit: true } })));
  await tap('.mobile-nav button:last-child');
  await tap('.tabs button:nth-child(2)');
  await tap('.vow-cards li:last-child button');
  await tap('.vow-cards li:last-child button.primary');
  await page.waitForSelector('.cycle .confirm');
  const asked = await page.$$eval('.cycle .confirm > p, .cycle .confirm > button', parts => parts.every(part => { const r = part.getBoundingClientRect(); return part.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }));
  check(asked, 'back: the question before a vow is out of sight');
  // One thumb digs while the other catches: a browser gives that second tap no click.
  await page.evaluate(() => window.__game.setState(state => ({ ...state, echo: { timer: 0, active: { id: 'cache', effectId: 'cache', x: 0.5, y: 0.2, remaining: 60, duration: 60 } } })));
  const centre = async selector => { const box = await (await page.waitForSelector(selector)).boundingBox(); return [box.x + box.width / 2, box.y + box.height / 2]; };
  const [orbX, orbY] = await centre('button.echo-orb');
  const caught = await page.evaluate(() => window.__game.getState().echoesCaught);
  const digging = await page.touchscreen.touchStart(orbX - 90, orbY + 110);
  const catching = await page.touchscreen.touchStart(orbX, orbY);
  await catching.end();
  await digging.end();
  await page.waitForFunction(n => window.__game.getState().echoesCaught === n + 1, { timeout: 2000 }, caught).catch(() => failures.push('back: the second thumb caught nothing, or caught twice'));
  // A tap on what can't be bought yet says what there is to know about it.
  await tap('.mobile-nav button:first-child');
  await tap('button.building[aria-disabled="true"]');
  await new Promise(resolve => setTimeout(resolve, 200));
  check(await page.$('.building-card'), 'back: a tap on a building too expensive to buy shows nothing');
  // A finger resting on one that could be bought reads about it and buys nothing; a tap still buys.
  await page.evaluate(() => { window.__game.setState(state => ({ ...state, salvage: 1e6 })); document.querySelector('[data-id="scavenger"]').scrollIntoView({ block: 'center' }); });
  await new Promise(resolve => setTimeout(resolve, 400));
  const scavengers = () => page.evaluate(() => window.__game.getState().buildings.scavenger || 0);
  const before = await scavengers();
  const [rowX, rowY] = await centre('[data-id="scavenger"]');
  const finger = await page.touchscreen.touchStart(rowX, rowY);
  await page.waitForSelector('.building-card', { timeout: 2000 }).catch(() => failures.push('back: resting on a building shows nothing'));
  await finger.end();
  await new Promise(resolve => setTimeout(resolve, 200));
  check(await scavengers() === before, 'back: reading about a building bought it');
  await page.touchscreen.tap(rowX, rowY);
  await new Promise(resolve => setTimeout(resolve, 200));
  check(await scavengers() === before + 1, 'back: a tap after reading did not buy');
  check(s.errors.length === 0, `back: console errors: ${s.errors.join(' | ')}`);
  await s.close();
}

// Two at a time: every one has its own profile, and more would crowd a small machine.
const phone = { isMobile: true, hasTouch: true };
// Fonts differ from one machine to the next, so the narrowest layout is tried
// with a wide one: letters set a little apart come to the same.
const wideFont = () => document.addEventListener('DOMContentLoaded', () => {
  const style = document.createElement('style');
  style.textContent = '* { letter-spacing: 0.04em !important; }';
  document.head.append(style);
});
const runs = [
  () => play('desktop', { width: 1366, height: 768 }),
  () => play('tablet', { width: 900, height: 1100, ...phone }),
  () => play('phone', { width: 375, height: 812, ...phone }, wideFont),
  story, legacy, sideways, people, comforts, unsaved, asleep, bothHands, broughtBack, twoTabs, translated, back,
];
const lane = async () => { while (runs.length) await runs.shift()(); };
try {
  await Promise.all([lane(), lane()]);
} catch (error) {
  failures.push(`crashed: ${error.stack}`);
}
await browser.close();
if (failures.length) {
  console.error(`Browser smoke test failed:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('Browser smoke test passed on desktop, tablet and phone, plus the legacy welcome, the story, the people around the ring and the comforts.');
