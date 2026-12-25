import { useEffect, useRef, useState, useCallback } from 'react';
import { ECHO_EFFECTS } from '../game/data.js';
import { getCacheAmount, getLeft, createBuff, getRelicDigs } from '../game/engine.js';
import { createDigSite, drawDigSite, hitDigSite, seamAt, strikeDigSite, updateDigSite } from './relicDig.js';
import { CHAPTERS } from '../game/lore.js';
import { VOW_BY_ID } from '../game/vows.js';
import { pitch } from '../game/tunes.js';
import { playHowl, playStone, playTune } from './AudioManager.js';
import { createMoods } from './scenes/moods.js';
import { createPassage } from './scenes/passage.js';
import { animalsInView, shownInView, createSceneRenderer, crewInView, parcelInView, sceneCounts, sightInView, stoneInView, visitorInView } from './scenes/index.js';
import { forgetGlows } from './scenes/kit.js';
import { createStones } from './scenes/stones.js';
import { Icon } from './icons.jsx';
import { createPacer } from './pacer.js';
import { formatAmount, formatNumber } from './format.js';

const STILL = { x: 0, y: 0 };
// How long the pointer rests before the view starts to wander, in seconds.
const IDLE = 5;
const CHAT_EVERY = 33000;
// Between digs while the button or the key is held, for those who ask for it.
const HOLD_EVERY = 200;
const MAX_FLOATERS = 24;
// A browser may throw painted pictures away while nobody looks. After a break
// this long, in milliseconds, whatever was painted once is painted again.
const REPAINT_AFTER = 5000;
// Filling a large window is work: past this the scene is painted a little softer.
const MAX_PIXELS = 2.8e6;
// How often a place hums a tune once it has been learned there, in milliseconds:
// while somebody is at work, and while they sit and listen.
const HUM_WORKING = 240000, HUM_SITTING = 48000;
// How near a tap must land to strike a seam, in CSS pixels.
const SEAM_REACH = 30;
// Dust falls as it would there: slowly on a moon, hardly at all between galaxies.
const FALL = { 4: 0.22, 5: 0.45, 6: 0.6, 9: 0.06 };

// Over the ruins the pointer is a pick, raised until the button goes down.
// What it touches is under its left tip.
const pick = (color, down) => {
  const art = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g transform="translate(0 4) scale(.85) rotate(${down ? -24 : 0} 4 13)" stroke="#14121a" stroke-linejoin="round"><path d="M13 9l3-2 12 20-3 2z" fill="#a77c50"/><path d="M4 13Q8 4 17 3q5-1 9 2-6 0-11 3-6 3-11 5z" fill="${color}"/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(art)}") 3 15, pointer`;
};

export function RuinsCanvas({ children, digRef, lookRef, petRef, stoneRef, state, era, clickValue, showNumbers, onDig, onCatchEcho, onSight, onParcel, onVisitor, onVoice, onPet, onShown, onSong, rising, sitting, hold, lowPower }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const sceneRef = useRef(sceneCounts(state, era));
  const qualityRef = useRef(1);
  const resizeRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, at: -Infinity });
  const burstsRef = useRef([]);
  const siteRef = useRef(createDigSite());
  const calmRef = useRef(false);
  const cyclesRef = useRef(state.cycles);
  const risingRef = useRef(false);
  useEffect(() => { risingRef.current = rising; }, [rising]);
  const buffsRef = useRef([]);
  // What the crew around the ring can see happening.
  const doingRef = useRef({ digs: 0, hitAt: -Infinity, freedAt: -Infinity, glimmer: false, cameAt: -Infinity });
  const pointedRef = useRef(null);
  const heardRef = useRef(null);
  const visitorRef = useRef(state.visitor);
  const [floaters, setFloaters] = useState([]);
  const [pressed, setPressed] = useState(false);
  const floaterId = useRef(0);

  useEffect(() => { sceneRef.current = sceneCounts(state, era); cyclesRef.current = state.cycles; }, [era, state.buildings, state.vow, state.roads]); // eslint-disable-line react-hooks/exhaustive-deps

  const { limit } = VOW_BY_ID[state.vow] ?? {};
  const left = limit ? Math.max(0, 1 - state.runTime / limit) : 1;
  useEffect(() => { doingRef.current.left = left; }, [left]);

  // She is there to be seen the moment she is noticed.
  useEffect(() => {
    if (state.visitor > visitorRef.current) doingRef.current.cameAt = performance.now() / 1000;
    visitorRef.current = state.visitor;
    sceneRef.current = sceneCounts(state, era);
  }, [state.visitor, state.whole, state.parcel, state.shown]); // eslint-disable-line react-hooks/exhaustive-deps

  // A first of its kind, or an achievement, gets a cheer as a relic does.
  const firsts = Object.keys(state.buildings).length + Object.keys(state.achievements).length;
  const firstsRef = useRef(firsts);
  useEffect(() => {
    if (firsts > firstsRef.current) doingRef.current.freedAt = performance.now() / 1000;
    firstsRef.current = firsts;
  }, [firsts]);

  const glimmer = !!state.echo.active;
  useEffect(() => { doingRef.current.glimmer = glimmer; }, [glimmer]);

  useEffect(() => { buffsRef.current = state.buffs.map(buff => buff.id); }, [state.buffs]);

  useEffect(() => {
    const finds = Object.values(state.relics).reduce((sum, n) => sum + n, 0);
    updateDigSite(siteRef.current, { relic: state.dig.relic, geode: state.dig.geode, finds, progress: Math.min(1, state.dig.progress / getRelicDigs(state)), seam: state.dig.seam }, performance.now() / 1000);
  }, [state.dig, state.relics]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { calmRef.current = query.matches; };
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return undefined;
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 2, Math.sqrt(MAX_PIXELS / Math.max(1, rect.width * rect.height))) * (lowPower ? 1 : qualityRef.current);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    };
    resizeRef.current = resize;
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [lowPower]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;
    let raf;
    let last = 0;
    const interval = lowPower ? 100 : 0;
    const pace = createPacer(qualityRef, () => resizeRef.current());
    let drawScene, seen = Date.now();
    const repaint = () => { drawScene = createSceneRenderer(); forgetGlows(); siteRef.current.crustKey = null; };
    repaint();
    canvas.addEventListener('contextrestored', repaint);
    const passage = createPassage();
    const drawMoods = createMoods();
    let shown = sceneRef.current;
    let cycle = cyclesRef.current;
    const view = { x: 0, y: 0 };
    const frame = now => {
      raf = requestAnimationFrame(frame);
      if (now - last < interval || document.hidden) return;
      if (!lowPower) pace(now - last);
      const step = Math.min(0.25, (now - last) / 1000);
      last = now;
      if (Date.now() - seen > REPAINT_AFTER) repaint();
      seen = Date.now();
      const t = now / 1000;
      const scene = sceneRef.current;
      if (scene.era !== shown.era && canvas.width > 1 && !calmRef.current) passage.begin(canvas, t, cyclesRef.current !== cycle, risingRef.current);
      shown = scene; cycle = cyclesRef.current;
      // The view follows the pointer, and wanders a little when nobody points.
      const pointer = pointerRef.current;
      const target = t - pointer.at < IDLE || lowPower ? pointer : { x: Math.sin(t * 0.07) * 0.4, y: Math.sin(t * 0.043) * 0.25 };
      const follow = 1 - Math.exp(-step * (target === pointer ? 9 : 0.5));
      view.x += (target.x - view.x) * follow; view.y += (target.y - view.y) * follow;
      try { drawScene(ctx, canvas.width, canvas.height, t, scene, calmRef.current ? STILL : view, calmRef.current, doingRef.current); } catch (error) { if (import.meta.env.DEV) console.error(error); /* a scene glitch must never stop the game */ }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      drawMoods(ctx, canvas.width, canvas.height, t, buffsRef.current, calmRef.current, sceneRef.current.before);
      drawDigSite(ctx, canvas.width, canvas.height, t, siteRef.current, scene.era, { calm: calmRef.current });
      passage.draw(ctx, canvas.width, canvas.height, t, CHAPTERS[scene.era].color);
      // Dust kicked up by digging.
      const bursts = burstsRef.current;
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        const age = t - b.start;
        const fall = 0.9 * (FALL[scene.era] ?? 1);
        const life = fall < 0.5 ? 1.2 : 0.7;
        if (age > life) { bursts.splice(i, 1); continue; }
        ctx.globalAlpha = 1 - age / life;
        // Half of it is the crust, half of it light.
        for (const [j, p] of b.particles.entries()) {
          ctx.fillStyle = j % 2 ? '#ffe2ab' : CHAPTERS[scene.era].color;
          ctx.fillRect(b.x + p.vx * age * canvas.width, b.y + (p.vy * age + fall * age * age) * canvas.height, p.size, p.size);
        }
        ctx.globalAlpha = 1;
      }
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); canvas.removeEventListener('contextrestored', repaint); };
  }, [lowPower]);

  // Point at whatever is passing, or tap it, to have noticed it. With no place
  // given, look up at whatever is there.
  const look = useCallback((x, y) => {
    const { width, height } = wrapRef.current.getBoundingClientRect();
    const t = performance.now() / 1000;
    const seen = place => place && place.x >= 0 && place.x <= width && (x == null || Math.hypot(x - place.x, y - place.y) <= place.reach);
    const sight = sightInView(width, height, t, era, sceneRef.current.again, calmRef.current);
    if (sight && !state.sights[sight.id] && seen(sight)) onSight(sight.id);
    if (sceneRef.current.parcel && seen(parcelInView(width, height))) { doingRef.current.freedAt = t; onParcel(); }
    // The visitor speaks once each time she comes.
    const visitor = sceneRef.current.visited && visitorInView(width, height, t, doingRef.current.cameAt, calmRef.current, sceneRef.current.whole);
    if (visitor && visitor.id !== heardRef.current && seen(visitor)) { heardRef.current = visitor.id; onVisitor(); }
    // So does anyone else, each time they are pointed at.
    if (x == null) return;
    const near = place => Math.hypot(x - place.x, y - place.y);
    const around = [...crewInView(width, height, t, sceneRef.current, calmRef.current, buffsRef.current.includes('lastCrew')), ...animalsInView(width, height, t, sceneRef.current, calmRef.current), ...(sceneRef.current.shown ? [shownInView(width, height)] : [])];
    const [someone] = around.filter(seen).sort((a, b) => near(a) - near(b));
    const who = someone?.who ?? someone?.i ?? null;
    if (who === pointedRef.current) return;
    pointedRef.current = who;
    if (who === 'relic') onShown();
    else if (someone?.who) { doingRef.current.petted = { who, at: t }; onPet(who, someone.find); }
    else if (someone) { doingRef.current.spoke = { i: someone.i, at: t }; onVoice(someone.era, someone.i, someone.back); }
  }, [state.sights, era, onSight, onParcel, onVisitor, onVoice, onPet, onShown]);
  // To someone who has sat down, people talk without being asked.
  useEffect(() => {
    if (!sitting) return undefined;
    const timer = setInterval(() => {
      const t = performance.now() / 1000;
      const people = crewInView(1, 1, t, sceneRef.current, calmRef.current, buffsRef.current.includes('lastCrew'));
      const someone = people[Math.floor(Math.random() * people.length)];
      if (!someone || document.hidden) return;
      doingRef.current.spoke = { i: someone.i, at: t };
      onVoice(someone.era, someone.i, someone.back);
    }, CHAT_EVERY);
    return () => clearInterval(timer);
  }, [sitting, onVoice]);
  useEffect(() => { lookRef.current = look; }, [lookRef, look]);
  useEffect(() => {
    petRef.current = () => {
      if (!sceneRef.current.animals) return;
      const who = doingRef.current.petted?.who === 'dog' ? 'cat' : 'dog';
      const t = performance.now() / 1000;
      doingRef.current.petted = { who, at: t };
      onPet(who, animalsInView(1, 1, t, sceneRef.current, calmRef.current).find(animal => animal.who === who)?.find);
    };
  }, [petRef, onPet]);

  // The standing stones ring when struck, and light up as they do.
  const known = !!state.songs[era];
  const stonesRef = useRef(null);
  useEffect(() => {
    const doing = doingRef.current;
    doing.ringing = {}; doing.tuned = -Infinity;
    let howl = null;
    const stones = createStones({
      onNote: (stone, answer) => { doing.ringing[stone] = performance.now() / 1000; playStone(era, pitch(stone), answer); },
      onTune: () => { doing.tuned = doing.freedAt = performance.now() / 1000; playTune(era); onSong(era, sceneRef.current.animals); howl = sceneRef.current.animals && setTimeout(() => playHowl(era), 550); },
    });
    stonesRef.current = stones;
    return () => { stones.hush(); clearTimeout(howl); };
  }, [era, onSong]);
  // A place hums the tune learned there now and then, and more to someone sitting.
  useEffect(() => {
    if (!known) return undefined;
    const every = sitting ? HUM_SITTING : HUM_WORKING;
    const recall = () => { if (!document.hidden) stonesRef.current.recall(era); };
    const first = sitting ? setTimeout(recall, 6000) : null, timer = setInterval(recall, every);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [sitting, known, era]);
  useEffect(() => { stoneRef.current = stone => stonesRef.current.strike(stone, era, known); }, [stoneRef, era, known]);

  const dig = useCallback((clientX, clientY, aimed = false) => {
    const rect = wrapRef.current.getBoundingClientRect();
    const seam = seamAt(siteRef.current, rect.width, rect.height);
    const x = clientX == null ? (aimed && seam ? seam.x : rect.width / 2) : clientX - rect.left;
    const y = clientY == null ? (aimed && seam ? seam.y : rect.height / 2) : clientY - rect.top;
    const { freed, strike } = onDig(!!seam && (aimed || (clientX != null && Math.hypot(x - seam.x, y - seam.y) <= SEAM_REACH)));
    if (strike) strikeDigSite(siteRef.current, performance.now() / 1000);
    doingRef.current.digs++;
    doingRef.current.hitAt = performance.now() / 1000;
    if (freed) doingRef.current.freedAt = doingRef.current.hitAt;
    hitDigSite(siteRef.current, performance.now() / 1000, x < rect.width / 2 ? 1 : -1);
    const canvas = canvasRef.current;
    const ratio = canvas ? canvas.width / rect.width : 1;
    if (burstsRef.current.length < 12) {
      burstsRef.current.push({
        x: x * ratio, y: y * ratio, start: performance.now() / 1000,
        particles: Array.from({ length: (lowPower ? 4 : 9) * (strike ? 2 : 1) }, () => ({ vx: (Math.random() - 0.5) * (strike ? 0.45 : 0.25), vy: -0.15 - Math.random() * (strike ? 0.4 : 0.25), size: (1 + Math.random() * 2) * ratio })),
      });
    }
    // Under the Vow of Stillness there is nothing to count.
    if (!showNumbers || !clickValue) return;
    const float = (floater, life) => {
      const id = ++floaterId.current;
      setFloaters(list => [...list.slice(-(MAX_FLOATERS - 1)), { id, ...floater }]);
      setTimeout(() => setFloaters(list => list.filter(f => f.id !== id)), life);
    };
    if (strike) float({ x, y: y - 14, text: `×${strike.digs}  +${formatNumber(strike.amount)}`, strike: true }, 1100);
    else float({ x: x + (Math.random() - 0.5) * 34, y: y - Math.random() * 16, drift: (Math.random() - 0.5) * 70, text: `+${formatNumber(clickValue)}` }, 900);
    if (freed) float({ x: rect.width / 2, y: rect.height * 0.38, text: `+${formatNumber(freed.amount)}`, big: true }, 1600);
  }, [onDig, clickValue, showNumbers, lowPower]);

  // Lets a key press dig as if the center had been tapped.
  const heldRef = useRef({ at: 0 });
  const digAgain = useRef(null);
  useEffect(() => {
    digAgain.current = (x, y) => {
      if (!hold || performance.now() - heldRef.current.at < HOLD_EVERY - 10) return;
      heldRef.current.at = performance.now();
      dig(x, y);
    };
    digRef.current = (aimed, repeat) => (repeat ? digAgain.current(null, null) : dig(null, null, aimed));
  }, [digRef, dig, hold]);
  useEffect(() => {
    if (!pressed || !hold) return undefined;
    const timer = setInterval(() => digAgain.current(heldRef.current.x, heldRef.current.y), HOLD_EVERY);
    return () => clearInterval(timer);
  }, [pressed, hold]);

  const echo = state.echo.active;
  return (
    <div className="ruins-stage" ref={wrapRef}
      onPointerMove={e => {
        const rect = wrapRef.current.getBoundingClientRect();
        pointerRef.current = { x: (e.clientX - rect.left) / rect.width - 0.5, y: (e.clientY - rect.top) / rect.height - 0.5, at: performance.now() / 1000 };
        look(e.clientX - rect.left, e.clientY - rect.top);
      }}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <button
        type="button"
        className={`dig-target${pressed ? ' pressed' : ''}`}
        style={{ cursor: pick(CHAPTERS[era].color, pressed) }}
        aria-label={`Dig in the ruins for ${formatNumber(clickValue)} salvage`}
        onPointerDown={e => {
          if (e.button !== 0) return;
          e.preventDefault();
          setPressed(true);
          heldRef.current = { x: e.clientX, y: e.clientY, at: performance.now() };
          dig(e.clientX, e.clientY);
          const rect = wrapRef.current.getBoundingClientRect();
          look(e.clientX - rect.left, e.clientY - rect.top);
          const stone = stoneInView(rect.width, rect.height, e.clientX - rect.left, e.clientY - rect.top);
          if (stone !== null) stoneRef.current(stone);
        }}
        onPointerMove={e => { heldRef.current.x = e.clientX; heldRef.current.y = e.clientY; }}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        onContextMenu={e => { if (hold) e.preventDefault(); }}
        onKeyDown={e => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          if (e.repeat) digAgain.current(); else dig();
        }}
        onClick={e => {
          // Pointer presses are handled on pointerdown; detail 0 means a
          // keyboard or assistive activation that did not come through above.
          if (e.detail === 0 && !e.nativeEvent.pointerType) dig();
        }}
      >
        {state.clicks < 12 ? <span className="dig-hint">Dig</span>
          : state.strikes < 3 && state.dig.seam && <span className="dig-hint">Strike the seam</span>}
      </button>
      {floaters.map(f => (
        <span key={f.id} className={`floater${f.big ? ' floater-big' : f.strike ? ' floater-strike' : ''}`} style={{ left: f.x, top: f.y, '--drift': `${f.drift || 0}px` }} aria-hidden="true">{f.text}</span>
      ))}
      {children}
      {echo?.pair && (
        <div className="echo-pair" role="group" aria-label="The ruins remember this two ways. Take one.">
          <span className="pair-prompt">Take one</span>
          {echo.pair.map((id, i) => (
            <button key={id} type="button" className="echo-choice" style={{ top: `${echo.y * 100}%` }} onClick={() => onCatchEcho(i)}>
              <span className="echo-orb"><Icon id={id === 'ancientHands' ? 'hand' : id} /></span>
              <strong>{ECHO_EFFECTS[id].name}</strong>
              <small>{id === 'cache' ? `+${formatAmount(getCacheAmount(state))} salvage` : id === 'lastCrew' ? `production ×${createBuff(id, 1, null, {}, getLeft(state)).production.toFixed(1)}` : ECHO_EFFECTS[id].short}</small>
            </button>
          ))}
        </div>
      )}
      {echo && !echo.pair && (
        <button key={echo.trail || 0} type="button" className={`echo-orb${echo.trail ? ' echo-trail' : ''}`} style={{ left: `${echo.x * 100}%`, top: `${echo.y * 100}%` }}
          aria-label={echo.trail ? `Follow the light, ${echo.trail} of 7` : 'Catch the glimmer'} onClick={() => onCatchEcho()}>
          <Icon id="glimmer" />
          {echo.trail && <span className="trail-step" aria-hidden="true">{echo.trail}</span>}
        </button>
      )}
    </div>
  );
}
