import { useEffect, useRef, useState, useCallback } from 'react';
import { getRelicDigs } from '../game/engine.js';
import { createDigSite, drawDigSite, hitDigSite, updateDigSite } from './relicDig.js';
import { CHAPTERS } from '../game/lore.js';
import { createPassage } from './scenes/passage.js';
import { createSceneRenderer, sceneCounts } from './scenes/index.js';
import { Icon } from './icons.jsx';
import { formatNumber } from './format.js';

const STILL = { x: 0, y: 0 };
const MAX_FLOATERS = 24;

export function RuinsCanvas({ children, state, clickValue, showNumbers, onDig, onCatchEcho, lowPower }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const sceneRef = useRef(sceneCounts(state));
  const pointerRef = useRef({ x: 0, y: 0 });
  const burstsRef = useRef([]);
  const siteRef = useRef(createDigSite());
  const calmRef = useRef(false);
  const cyclesRef = useRef(state.cycles);
  const [floaters, setFloaters] = useState([]);
  const [pressed, setPressed] = useState(false);
  const floaterId = useRef(0);

  useEffect(() => { sceneRef.current = sceneCounts(state); cyclesRef.current = state.cycles; }, [state.era, state.buildings]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const finds = Object.values(state.relics).reduce((sum, n) => sum + n, 0);
    updateDigSite(siteRef.current, { relic: state.dig.relic, finds, progress: Math.min(1, state.dig.progress / getRelicDigs(state)) }, performance.now() / 1000);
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
      const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    };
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
    const drawScene = createSceneRenderer();
    const passage = createPassage();
    let shown = sceneRef.current;
    let cycle = cyclesRef.current;
    const frame = now => {
      raf = requestAnimationFrame(frame);
      if (now - last < interval || document.hidden) return;
      last = now;
      const t = now / 1000;
      const scene = sceneRef.current;
      if (scene.era !== shown.era && canvas.width > 1 && !calmRef.current) passage.begin(canvas, t, cyclesRef.current !== cycle);
      shown = scene; cycle = cyclesRef.current;
      try { drawScene(ctx, canvas.width, canvas.height, t, scene, calmRef.current ? STILL : pointerRef.current); } catch (error) { if (import.meta.env.DEV) console.error(error); /* a scene glitch must never stop the game */ }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const vignette = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, canvas.height * 0.2, canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.7);
      vignette.addColorStop(0, 'rgba(0,0,0,0)');
      vignette.addColorStop(1, 'rgba(0,0,0,0.38)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawDigSite(ctx, canvas.width, canvas.height, t, siteRef.current, scene.era, { calm: calmRef.current });
      passage.draw(ctx, canvas.width, canvas.height, t, CHAPTERS[scene.era].color);
      // Dust kicked up by digging.
      const bursts = burstsRef.current;
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        const age = t - b.start;
        if (age > 0.7) { bursts.splice(i, 1); continue; }
        for (const p of b.particles) {
          const x = b.x + p.vx * age * canvas.width;
          const y = b.y + (p.vy * age + 0.9 * age * age) * canvas.height;
          ctx.fillStyle = `rgba(255, 214, 150, ${1 - age / 0.7})`;
          ctx.fillRect(x, y, p.size, p.size);
        }
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [lowPower]);

  const dig = useCallback((clientX, clientY) => {
    const rect = wrapRef.current.getBoundingClientRect();
    const x = clientX == null ? rect.width / 2 : clientX - rect.left;
    const y = clientY == null ? rect.height / 2 : clientY - rect.top;
    const freed = onDig();
    hitDigSite(siteRef.current, performance.now() / 1000, x < rect.width / 2 ? 1 : -1);
    const canvas = canvasRef.current;
    const ratio = canvas ? canvas.width / rect.width : 1;
    if (burstsRef.current.length < 12) {
      burstsRef.current.push({
        x: x * ratio, y: y * ratio, start: performance.now() / 1000,
        particles: Array.from({ length: lowPower ? 4 : 9 }, () => ({ vx: (Math.random() - 0.5) * 0.25, vy: -0.15 - Math.random() * 0.25, size: (1 + Math.random() * 2) * ratio })),
      });
    }
    if (!showNumbers) return;
    const float = (floater, life) => {
      const id = ++floaterId.current;
      setFloaters(list => [...list.slice(-(MAX_FLOATERS - 1)), { id, ...floater }]);
      setTimeout(() => setFloaters(list => list.filter(f => f.id !== id)), life);
    };
    float({ x: x + (Math.random() - 0.5) * 18, y, text: `+${formatNumber(clickValue)}` }, 900);
    if (freed) float({ x: rect.width / 2, y: rect.height * 0.38, text: `+${formatNumber(freed.amount)}`, big: true }, 1600);
  }, [onDig, clickValue, showNumbers, lowPower]);

  const echo = state.echo.active;
  return (
    <div className="ruins-stage" ref={wrapRef}
      onPointerMove={e => {
        const rect = wrapRef.current.getBoundingClientRect();
        pointerRef.current = { x: (e.clientX - rect.left) / rect.width - 0.5, y: (e.clientY - rect.top) / rect.height - 0.5 };
      }}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <button
        type="button"
        className={`dig-target${pressed ? ' pressed' : ''}`}
        aria-label={`Dig in the ruins for ${formatNumber(clickValue)} salvage`}
        onPointerDown={e => {
          if (e.button !== 0) return;
          e.preventDefault();
          setPressed(true);
          dig(e.clientX, e.clientY);
        }}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        onKeyDown={e => {
          if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); dig(); }
        }}
        onClick={e => {
          // Pointer presses are handled on pointerdown; detail 0 means a
          // keyboard or assistive activation that did not come through above.
          if (e.detail === 0 && !e.nativeEvent.pointerType) dig();
        }}
      >
        {state.clicks < 40 && <span className="dig-hint">Dig</span>}
      </button>
      {floaters.map(f => (
        <span key={f.id} className={`floater${f.big ? ' floater-big' : ''}`} style={{ left: f.x, top: f.y }} aria-hidden="true">{f.text}</span>
      ))}
      {children}
      {echo && (
        <button key={echo.trail || 0} type="button" className={`echo-orb${echo.trail ? ' echo-trail' : ''}`} style={{ left: `${echo.x * 100}%`, top: `${echo.y * 100}%` }}
          aria-label={echo.trail ? `Follow the light, ${echo.trail} of 7` : 'Catch the glimmer'} onClick={onCatchEcho}>
          <Icon id="glimmer" />
          {echo.trail && <span className="trail-step" aria-hidden="true">{echo.trail}</span>}
        </button>
      )}
    </div>
  );
}
