import { useCallback, useLayoutEffect, useState } from 'react';

export const BUY_MODES = [1, 10, 100, 'next', 'max'];

const SETTINGS_KEY = 'the-ruins-remember-settings';
const DEFAULT_SETTINGS = { music: true, muted: false, background: false, musicVolume: 0.45, effectsVolume: 0.7, ambienceVolume: 0.5, lowPower: false, numbers: true, vibration: true, hold: false, scientific: false, largeText: false, buyMode: 1 };

function loadSettings() {
  try {
    const saved = { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') };
    return BUY_MODES.includes(saved.buyMode) ? saved : { ...saved, buyMode: 1 };
  } catch { return DEFAULT_SETTINGS; }
}

export function useSettings() {
  const [settings, setSettings] = useState(loadSettings);
  const change = useCallback(patch => setSettings(current => {
    const next = { ...current, ...patch };
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(next)); } catch { /* settings are a convenience */ }
    return next;
  }), []);
  useLayoutEffect(() => { document.documentElement.classList.toggle('large-text', settings.largeText); }, [settings.largeText]);
  return [settings, change];
}

// A short buzz where the device has one: phones, mostly Android.
export const canVibrate = typeof navigator !== 'undefined' && 'vibrate' in navigator && window.matchMedia?.('(hover: none)').matches;
