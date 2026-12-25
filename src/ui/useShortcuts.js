import { useEffect, useRef, useState } from 'react';

export const SHORTCUTS = [
  ['Space', 'Dig'],
  ['F', 'Strike the bright seam'],
  ['G', 'Catch the glimmer (the left one of a pair)'],
  ['H', 'Catch the right one of a pair'],
  ['L', 'Look up at whatever is passing'],
  ['P', 'Pet the dog, or the cat the next time'],
  ['E R T Y', 'Strike the standing stones, left to right'],
  ['1 – 0', 'Buy a building, newest first'],
  ['Shift', 'Hold to buy ten at a time instead of one'],
  ['C', 'Walk up to a crossroads'],
  ['U', 'Buy every improvement you can afford'],
  ['B', 'Change how many buildings you buy at once'],
  ['M', 'Music on or off'],
  ['N', 'All sound on or off'],
  ['Z', 'Sit a while with only the ruins; Z or Escape to get up'],
  ['W', 'While sitting, wander through the ages'],
];

const STONE_KEYS = ['e', 'r', 't', 'y'];

// Keys that work anywhere in the game, except while typing or in a dialog.
// `actions` maps a key to what it does; digits arrive as
// `building(index)` and the four stones' keys as `stone(index)`.
export function useShortcuts(actions) {
  const latest = useRef(actions);
  useEffect(() => { latest.current = actions; });
  useEffect(() => {
    const onKey = event => {
      // Only digging may go on while its key is held, and only if asked to.
      if ((event.repeat && event.key !== ' ') || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
      if (event.target.closest?.('input, textarea, [role="dialog"]') || document.querySelector('[role="dialog"]')) return;
      // Space and Enter still press whatever button has the focus.
      if (event.key === ' ' && event.target.closest?.('button')) return;
      const { building, stone, ...keys } = latest.current;
      // By where the key is, so that it works with Shift and where digits need it.
      const digit = /^(?:Digit|Numpad)(\d)$/.exec(event.code)?.[1] ?? (/^\d$/.test(event.key) ? event.key : null);
      const which = STONE_KEYS.indexOf(event.key.toLowerCase());
      const action = digit ? () => building((Number(digit) + 9) % 10) : keys[event.key.toLowerCase()] ?? (which >= 0 ? () => stone(which) : null);
      if (!action) return;
      event.preventDefault();
      action(event.repeat);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

// Whether Shift is down. Leaving the window lets go of it.
export function useShift() {
  const [held, setHeld] = useState(false);
  useEffect(() => {
    const onKey = event => setHeld(event.shiftKey && !event.target.closest?.('input, textarea'));
    const release = () => setHeld(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', release);
    };
  }, []);
  return held;
}
