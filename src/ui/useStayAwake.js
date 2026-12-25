import { useEffect } from 'react';

// Keeps the screen from sleeping while `on`. The browser lets go whenever the
// page is hidden, so it is asked again on every return. It may refuse, on a low
// battery for one, and then the screen sleeps as usual.
export function useStayAwake(on) {
  useEffect(() => {
    if (!on || !navigator.wakeLock) return;
    let lock = null, over = false;
    const ask = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const granted = await navigator.wakeLock.request('screen');
        if (over) granted.release(); else lock = granted;
      } catch { /* Refused. */ }
    };
    ask();
    document.addEventListener('visibilitychange', ask);
    return () => {
      over = true;
      document.removeEventListener('visibilitychange', ask);
      lock?.release();
    };
  }, [on]);
}
