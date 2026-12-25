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

// The longest pause between quick clicks or presses, in milliseconds.
export const QUICK = 600;

const STONE_KEYS = ['e', 'r', 't', 'y'];

// A keyboard for another alphabet is read by where its keys are.
const letterOf = event => ((event.key.length === 1 && event.key > '\u024f' && /^Key([A-Z])$/.exec(event.code)?.[1]) || event.key).toLowerCase();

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
      if (event.target.closest?.('input:not([type="checkbox"], [type="range"]), textarea, [role="dialog"]') || document.querySelector('[role="dialog"]')) return;
      // Space and Enter still press whatever button has the focus.
      if (event.key === ' ' && event.target.closest?.('button, input')) return;
      const { building, stone, ...keys } = latest.current;
      // By where the key is, so that it works with Shift and where digits need it.
      const digit = /^(?:Digit|Numpad)(\d)$/.exec(event.code)?.[1] ?? (/^\d$/.test(event.key) ? event.key : null);
      const key = letterOf(event);
      const which = STONE_KEYS.indexOf(key);
      const action = digit ? () => building((Number(digit) + 9) % 10) : keys[key] ?? (which >= 0 ? () => stone(which) : null);
      if (!action) return;
      event.preventDefault();
      action(event.repeat);
    };
    // A button pressed with the pointer doesn't keep the focus, or Space would
    // go on buying what was bought last. `detail` is 0 for a key press.
    const onClick = event => {
      const button = event.detail > 0 && event.target.closest?.('button');
      if (button && button === document.activeElement && !button.closest('[role="dialog"]')) button.blur();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('click', onClick);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('click', onClick); };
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
