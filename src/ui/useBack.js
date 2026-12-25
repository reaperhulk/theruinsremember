import { useEffect, useRef } from 'react';

// On Android, Back means "close this", and with nothing to close it leaves the
// game. Where the browser says when it is pressed, whatever is open closes.
export function useBack(open, onBack) {
  const latest = useRef(onBack);
  useEffect(() => { latest.current = onBack; });
  useEffect(() => {
    if (!open || !window.CloseWatcher) return undefined;
    const watcher = new window.CloseWatcher();
    watcher.onclose = () => latest.current();
    return () => { watcher.onclose = null; watcher.destroy(); };
  }, [open]);
}
