import { useCallback, useEffect, useRef, useState } from 'react';
import { advanceOffline, createState, tick } from '../game/engine.js';
import { BACKUP_KEY, SAVE_KEY, exportSave, importSave, loadSave, writeSave } from '../game/save.js';

// Gaps longer than this (a sleeping laptop, a frozen tab) count as time away.
const AWAY_AFTER = 300;
// Reloading the page is not going away, and needs no report.
const WORTH_TELLING = 60;
const SAVE_EVERY = 10000;

// A browser told to block site data refuses even to be asked for its storage.
// The ruins can still be played then, and say that nothing will be kept.
const refused = () => { throw new Error('Storage is blocked'); };
const BLOCKED = { getItem: refused, setItem: refused, removeItem: refused };
const store = (() => { try { return window.localStorage ?? BLOCKED; } catch { return BLOCKED; } })();

// Only one tab may own the save, so two tabs can never overwrite each other. A
// tab forgotten in the background can be asked to hand it over: it saves and
// lets go, or, if the browser has frozen it, has it taken away. `parting` is
// called when this tab loses the save, with whether it may still write.
const LOCK = `${SAVE_KEY}:writer`;
// How long the other tab may take to answer, in milliseconds.
const MANNERS = 1000;

function useSaveOwnership(parting) {
  const [owned, setOwned] = useState(false);
  const [warning, setWarning] = useState(null);
  const [takeOver, setTakeOver] = useState(null);
  useEffect(() => {
    if (!navigator.locks || store === BLOCKED) { setOwned(true); return undefined; }
    let alive = true;
    let release;
    const channel = window.BroadcastChannel ? new BroadcastChannel(LOCK) : null;
    const controller = new AbortController();
    let waited = false;
    const wait = text => {
      waited = true;
      setWarning(text);
      setTakeOver(() => () => {
        if (!release) request({});
        channel?.postMessage('hand over');
        setTimeout(() => { if (alive) request({ steal: true }); }, MANNERS);
      });
    };
    const lose = mayWrite => {
      if (!release) return;
      parting(mayWrite);
      release(); release = null;
      setOwned(false);
      wait('The ruins carried on in another tab.');
    };
    const timeout = setTimeout(() => { if (alive) wait('The ruins are open in another tab. Close it, and this one will carry on.'); }, 2000);
    const request = options => navigator.locks.request(LOCK, options, async () => {
      clearTimeout(timeout);
      if (!alive) return;
      // What this tab loaded is out of date by now, so start from the save again.
      if (waited) { window.location.reload(); return; }
      setOwned(true);
      await new Promise(resolve => { release = resolve; });
    }).catch(error => {
      clearTimeout(timeout);
      if (!alive) return;
      if (error.name === 'AbortError') lose(false);
      else setWarning('Save ownership could not be established. Reload to try again.');
    });
    if (channel) channel.onmessage = () => lose(true);
    request({ signal: controller.signal });
    return () => { alive = false; clearTimeout(timeout); channel?.close(); controller.abort(); release?.(); };
  }, [parting]);
  return { owned, warning, takeOver };
}

export function useGame() {
  const [loaded] = useState(() => {
    const result = loadSave(store);
    return { ...result, loadedAt: Date.now() };
  });
  const [state, setState] = useState(() => loaded.state || createState());
  const [loadWarning] = useState(loaded.warning || null);
  const [warning, setWarning] = useState(null);
  const [away, setAway] = useState(null);
  const [welcome, setWelcome] = useState(loaded.legacy ? loaded.state.bonusMemories : null);
  const stateRef = useRef(state);
  const ownsRef = useRef(false);
  const blocked = useRef(!!loaded.blocked);
  const speed = useRef(1);
  const caughtUp = useRef(false);

  const commit = useCallback(next => { stateRef.current = next; setState(next); }, []);
  const save = useCallback(() => {
    if (!ownsRef.current || blocked.current) return;
    setWarning(writeSave(store, stateRef.current));
  }, []);
  const parting = useCallback(mayWrite => { if (mayWrite) save(); ownsRef.current = false; }, [save]);
  const ownership = useSaveOwnership(parting);
  const update = useCallback(fn => {
    if (!ownsRef.current || blocked.current) return;
    const previous = stateRef.current;
    const next = fn(previous);
    if (next && next !== previous) commit(next);
  }, [commit]);

  const catchUp = useCallback(seconds => {
    if (seconds <= 0 || blocked.current) return;
    const before = stateRef.current;
    const result = advanceOffline(before, seconds);
    commit(result.state);
    if (seconds >= WORTH_TELLING && result.earned > 0) setAway({ seconds, earned: result.earned, eraBefore: before.era, eraAfter: result.state.era });
  }, [commit]);

  useEffect(() => { ownsRef.current = ownership.owned; }, [ownership.owned]);

  useEffect(() => {
    if (!ownership.owned) return undefined;
    if (loaded.state && !caughtUp.current) catchUp(Math.max(0, (loaded.loadedAt - loaded.state.lastSaved) / 1000));
    caughtUp.current = true;

    let last = performance.now(), lastDate = Date.now();
    let raf;
    const advance = () => {
      const now = performance.now(), date = Date.now();
      let elapsed = (now - last) / 1000;
      if (elapsed < 0.05) return;
      // On many computers the page's own clock stops while they sleep. The date doesn't.
      const slept = (date - lastDate) / 1000;
      if (slept - elapsed > AWAY_AFTER) elapsed = slept;
      last = now; lastDate = date;
      if (blocked.current) return;
      if (elapsed > AWAY_AFTER) catchUp(elapsed);
      else commit(tick(stateRef.current, elapsed * speed.current));
    };
    const frame = () => { advance(); raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame);
    // Background tabs get no animation frames; keep the ruins working anyway.
    const backgroundTimer = setInterval(() => { if (document.hidden) advance(); }, 1000);
    const saveTimer = setInterval(save, SAVE_EVERY);
    const onHide = () => { if (document.hidden) save(); };
    const onForeignSave = event => {
      if (event.storageArea !== store || event.key !== SAVE_KEY) return;
      blocked.current = true;
      setWarning('Another tab changed this save. Reload to continue; this tab has stopped saving.');
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', save);
    window.addEventListener('storage', onForeignSave);
    window.__game = {
      getState: () => stateRef.current,
      setState: fn => update(fn),
      fastForward: seconds => update(s => tick(s, seconds)),
      setSpeed: value => { speed.current = Number.isFinite(value) ? Math.max(0, value) : 1; },
      getSpeed: () => speed.current,
    };
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(backgroundTimer);
      clearInterval(saveTimer);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', save);
      window.removeEventListener('storage', onForeignSave);
      delete window.__game;
      save();
    };
  }, [ownership.owned, loaded, commit, catchUp, save, update]);

  // Whatever an import or a reset takes the place of can be had back until the page closes.
  const [replaced, setReplaced] = useState(null);
  const replace = useCallback(next => {
    if (!blocked.current) setReplaced(stateRef.current.totalEarned > 0 ? exportSave(stateRef.current) : null);
    blocked.current = false;
    commit(next);
  }, [commit]);

  // A save goes on working while it is carried from one place to another.
  const importText = useCallback(text => {
    const next = importSave(text), now = Date.now();
    replace({ ...next, lastSaved: now });
    catchUp((now - next.lastSaved) / 1000);
    save();
  }, [replace, catchUp, save]);

  const reset = useCallback(() => {
    try { store.removeItem(SAVE_KEY); store.removeItem(BACKUP_KEY); } catch { /* reported on the next save */ }
    replace(createState());
    save();
  }, [replace, save]);

  return {
    state,
    update,
    save,
    importText,
    reset,
    replaced,
    away,
    dismissAway: () => setAway(null),
    welcome,
    dismissWelcome: () => setWelcome(null),
    warning: ownership.warning || warning || loadWarning,
    takeOver: ownership.owned ? null : ownership.takeOver,
    ready: ownership.owned,
  };
}
