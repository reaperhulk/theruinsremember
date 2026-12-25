// Decides how sharply the scene is painted. Where frames take longer than
// SLOW on average, in milliseconds, it is painted softer, for as long as that
// turns out to help; where they come easily again it is sharpened. Phones saving
// power hold every page to 30 frames a second, which is not slowness.
const SLOW = 36, EASY = 19;
const FRAMES_WATCHED = 150;
// The first frames are spent loading, and say nothing about the ones after.
const FRAMES_SETTLING = 90;
const STEP = 0.75, SOFTEST = 0.4;
// Watches to wait before sharpening. Each attempt that fails doubles it, so a
// screen on the edge doesn't keep changing.
const PATIENCE = 6, MOST_PATIENCE = 96;
// Watches before trying again to soften, where it didn't help last time. This
// doubles as well.
const RETRY = 24;

export function createPacer(quality, apply) {
  let frames = -FRAMES_SETTLING, spent = 0;
  let before = 0, wait = 0, easy = 0, patience = PATIENCE, retry = RETRY, sharpened = false;
  const set = value => { quality.current = Math.min(1, value); apply(); };
  return function pace(took) {
    // A pause is not a slow frame.
    if (took > 400) return;
    if (++frames <= 0) return;
    spent += took;
    if (frames < FRAMES_WATCHED) return;
    const average = spent / frames;
    frames = 0; spent = 0;
    if (wait > 0) wait--;
    if (before && average > before * 0.85) {
      before = 0; easy = 0; wait = retry; retry *= 2;
      set(quality.current / STEP);
      return;
    }
    before = 0;
    if (average > SLOW) {
      easy = 0;
      if (sharpened) { patience = Math.min(MOST_PATIENCE, patience * 2); sharpened = false; wait = 0; }
      if (wait || quality.current * STEP < SOFTEST) return;
      before = average;
      set(quality.current * STEP);
      return;
    }
    sharpened = false;
    easy = average < EASY ? easy + 1 : 0;
    if (easy < patience || quality.current >= 1) return;
    easy = 0; sharpened = true;
    set(quality.current / STEP);
  };
}
