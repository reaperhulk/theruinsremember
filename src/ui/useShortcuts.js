import { useEffect, useRef } from 'react';

export const SHORTCUTS = [
  ['Space', 'Dig'],
  ['F', 'Strike the bright seam'],
  ['G', 'Catch the glimmer (the left one of a pair)'],
  ['H', 'Catch the right one of a pair'],
  ['L', 'Look up at whatever is passing'],
  ['1 – 0', 'Buy a building, newest first'],
  ['U', 'Buy every improvement you can afford'],
  ['B', 'Change how many buildings you buy at once'],
  ['M', 'Music on or off'],
  ['Z', 'Sit a while with only the ruins; Z or Escape to get up'],
];

// Keys that work anywhere in the game, except while typing or in a dialog.
// `actions` maps a key to what it does; digits arrive as `building(index)`.
export function useShortcuts(actions) {
  const latest = useRef(actions);
  useEffect(() => { latest.current = actions; });
  useEffect(() => {
    const onKey = event => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
      if (event.target.closest?.('input, textarea, [role="dialog"]') || document.querySelector('[role="dialog"]')) return;
      // Space and Enter still press whatever button has the focus.
      if (event.key === ' ' && event.target.closest?.('button')) return;
      const { building, ...keys } = latest.current;
      const action = /^\d$/.test(event.key) ? () => building((Number(event.key) + 9) % 10) : keys[event.key.toLowerCase()];
      if (!action) return;
      event.preventDefault();
      action();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
