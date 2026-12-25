// Scroll to a question that has just been asked, if any of it is out of sight.
// On a phone the scene stays put above the page, and may be covering it.
export function uncover(box) {
  const { left, top, bottom } = box.getBoundingClientRect();
  const seen = y => box.contains(document.elementFromPoint(left + 9, y));
  if (!seen(top + 9) || !seen(bottom - 9)) box.scrollIntoView({ block: 'end' });
}
