// A browser gives a tap its click only when no other finger is down. With one
// thumb digging and the other catching glimmers or buying, those taps would do
// nothing, so they are given their click here.
const SLOP = 12;
const LONGEST = 600;

export function countBothThumbs(target = document) {
  const down = new Map();
  let owed = null;
  target.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return;
    // Whatever answers the press itself (the dig) needs no click.
    const button = e.defaultPrevented ? null : e.target.closest?.('button, a, summary, input');
    down.set(e.pointerId, { button, x: e.clientX, y: e.clientY, at: e.timeStamp, shared: down.size > 0 });
    if (down.size > 1) for (const finger of down.values()) finger.shared = true;
  });
  target.addEventListener('pointercancel', e => down.delete(e.pointerId), true);
  target.addEventListener('pointerup', e => {
    const finger = down.get(e.pointerId);
    down.delete(e.pointerId);
    if (!finger?.shared || !finger.button || e.timeStamp - finger.at > LONGEST) return;
    if (Math.hypot(e.clientX - finger.x, e.clientY - finger.y) > SLOP) return;
    const { button } = finger;
    const mine = { button };
    owed = mine;
    // The browser's own click, if there is one, comes at once.
    setTimeout(() => {
      if (owed !== mine) return;
      owed = null;
      if (button.isConnected) button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: e.clientX, clientY: e.clientY }));
    }, 40);
  }, true);
  target.addEventListener('click', e => { if (owed && owed.button.contains(e.target)) owed = null; }, true);
}
