import { TUNES, pitch } from '../game/tunes.js';
import { createAmbience } from './ambience.js';
import { createEffects } from './effects.js';
import { createMusicPlayer } from './MusicPlayer.js';
let audioCtx = null;
let muted = false;
let inBackground = false;
// Out of sight is out of hearing, unless the player asked to hear it anyway.
const asleep = () => document.hidden && !inBackground;
let effectsVolume = 0.7;
let ambienceVolume = 0.5;
const DEFAULT_AUDIO_LEVELS = { effects: 0.7, music: 0.45 };
let musicVolume = DEFAULT_AUDIO_LEVELS.music;
let effectsBus;
let musicBus;
let musicPlayer;
let effects;
let ambienceBus;
let ambience;
let musicEnabled = true;
let ambientRequested = false;
let playbackStatus = 'waiting';
const musicListeners = new Set();
export const getMusicStatus = () => playbackStatus;
export function subscribeMusic(listener) { musicListeners.add(listener); return () => musicListeners.delete(listener); }
function reportMusic(status) {
  if (playbackStatus === status) return;
  playbackStatus = status;
  for (const listener of musicListeners) listener();
}
function syncPlayback() {
  const wanted = ambientRequested && musicEnabled && !muted && musicVolume > 0 && !asleep();
  if (wanted && audioCtx?.state === 'running' && musicPlayer) { musicPlayer.start(); reportMusic('playing'); }
  else {
    musicPlayer?.stop();
    reportMusic(!musicEnabled || muted || musicVolume === 0 || asleep() ? 'paused' : 'waiting');
  }
  if (ambientRequested && !muted && ambienceVolume > 0 && !asleep() && audioCtx?.state === 'running') ambience?.start();
  else ambience?.stop();
}
let musicEra = 1;
let musicCycle = 0;
let musicActivity = 0;
const cueTimes = new Map();
function allowCue(id, interval) {
  if (muted || asleep() || effectsVolume === 0) return false;
  const now = performance.now();
  if (now - (cueTimes.get(id) ?? -Infinity) < interval) return false;
  cueTimes.set(id, now); return true;
}
// Play one of the effects, at most once per `interval` milliseconds.
function cue(id, interval, ...args) {
  if (!allowCue(id, interval)) return;
  try { getCtx(); effects[id](...args); } catch { /* sound is optional */ }
}
export const playDig = (era, progress, geode) => cue('dig', 45, era, progress, geode);
export const playRelic = (era, first) => cue('relic', 300, era, first);
export const playStrike = (era, chain) => cue('strike', 60, era, chain);
export const playBuild = (era, owned) => cue('build', 70, era, owned);
export const playImprove = era => cue('improve', 120, era);
export const playGlimmer = (era, pair) => cue('glimmer', 1000, era, pair);
export const playCaught = (era, gift) => cue('caught', 300, era, gift);
export const playTrail = (era, step) => cue('trail', 60, era, step);
export const playSpeak = (era, who, words) => cue('speak', 1500, era, who, words);
export const playPet = who => cue(who, 1200);
export const playStone = (era, height, answer) => cue('stone', 40, era, height, answer);
// A tune learned from the standing stones, note by note, from the journal.
let humming = [];
export function playLearned(era) {
  humming.forEach(clearTimeout);
  humming = TUNES[era].notes.map((note, i) => setTimeout(() => playStone(era, pitch(note), true), i * 430));
}
export const playHowl = era => cue('howl', 1500, era);
export const playTune = era => cue('tune', 1500, era);
export const playHandle = id => cue('handle', 120, id);
export const playRefused = () => cue('refused', 200);
export const playFaded = era => cue('faded', 1000, era);
export const playAchievement = era => cue('achievement', 2500, era);
export const playDiscovery = () => cue('discovery', 2500);
export const playEra = era => cue('era', 2500, era);
export const playStory = () => cue('story', 1500);
export const playCycle = () => cue('cycle', 2500);

function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.addEventListener('statechange', syncPlayback);
  }
  if (!effectsBus) {
    effectsBus = audioCtx.createGain(); effectsBus.connect(audioCtx.destination);
    musicBus = audioCtx.createGain(); musicBus.connect(audioCtx.destination);
    effects = createEffects(audioCtx, effectsBus);
    musicPlayer = createMusicPlayer(audioCtx, musicBus);
    ambienceBus = audioCtx.createGain(); ambienceBus.connect(audioCtx.destination);
    ambience = createAmbience(audioCtx, ambienceBus);
    ambience.setEra(musicEra, musicCycle > 0);
    musicPlayer.setScene(musicEra, musicCycle, musicActivity);
    setVolumes(effectsVolume, musicVolume, ambienceVolume);
  }
  if (audioCtx.state !== 'running' && audioCtx.state !== 'closed' && !asleep()) audioCtx.resume().then(syncPlayback).catch(() => reportMusic('waiting'));
  return audioCtx;
}

export function setMuted(on) { muted = on; updateAudioSession(); setVolumes(effectsVolume, musicVolume); }
export function setBackground(on) { inBackground = on; setVolumes(effectsVolume, musicVolume); }
export function setMusicEnabled(enabled) { musicEnabled = enabled; updateAudioSession(); setVolumes(effectsVolume, musicVolume); }
// On iOS, Web Audio follows the ringer switch unless the page asks for a
// playback session (Safari 16.4+). Only claim it while music is wanted, so
// sound effects alone never interrupt the player's own audio.
function updateAudioSession() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = musicEnabled && !muted && musicVolume > 0 ? 'playback' : 'ambient';
  } catch { /* older browsers have no audio session API */ }
}

export function setVolumes(effects, music, ambient = ambienceVolume) {
  effectsVolume = Math.max(0, Math.min(1, Number(effects) || 0));
  musicVolume = Math.max(0, Math.min(1, Number(music) || 0));
  ambienceVolume = Math.max(0, Math.min(1, Number(ambient) || 0));
  if (ambienceBus) ambienceBus.gain.setTargetAtTime(muted || asleep() ? 0 : ambienceVolume, audioCtx.currentTime, 0.12);
  if (effectsBus) effectsBus.gain.setTargetAtTime(muted || asleep() ? 0 : effectsVolume, audioCtx.currentTime, 0.04);
  if (musicBus) musicBus.gain.setTargetAtTime(muted || !musicEnabled || asleep() ? 0 : musicVolume, audioCtx.currentTime, 0.12);
  syncPlayback();
}
export function setMusicEra(era, cycle = 0, activity = 0) {
  musicEra = era; musicCycle = cycle; musicActivity = activity;
  musicPlayer?.setScene(era, cycle, activity);
  ambience?.setEra(era, cycle > 0);
}
export function startAmbient() {
  ambientRequested = true;
  if (muted || asleep()) return;
  try { getCtx(); setVolumes(effectsVolume, musicVolume); } catch { reportMusic('unavailable'); }
}
// Must be called synchronously from a user gesture. Safari only lets audio
// start from certain gestures (click, touchend, keydown — not pointerdown or
// touchstart), and on iOS it suspends or interrupts the context again after
// the app is backgrounded, so callers keep calling this on every gesture.
export function unlockAudio() {
  ambientRequested = true;
  if (asleep()) return;
  updateAudioSession();
  if (audioCtx?.state === 'running') { syncPlayback(); return; }
  try {
    const ctx = getCtx();
    // Starting a buffer inside the gesture is what finally unlocks output on
    // older iOS releases; resume() alone is not always enough.
    const source = ctx.createBufferSource();
    source.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    source.connect(ctx.destination);
    source.start(0);
    setVolumes(effectsVolume, musicVolume);
  } catch { reportMusic('unavailable'); }
}

export function syncAudioVisibility() {
  setVolumes(effectsVolume, musicVolume);
  if (!asleep() && ambientRequested) startAmbient();
}
