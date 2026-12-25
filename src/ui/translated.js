// Browsers translate a page by putting <font> elements where its words were.
// React knows nothing of it: it goes on writing to words that are no longer on
// the page, and fails when it has to take one away. This remembers what took the
// place of each word, and puts the word back, for the browser to translate
// again, once it says something new.
export function surviveTranslation() {
  const stands = new WeakMap(); // the word -> what stands in for it
  const isFont = node => node?.nodeName === 'FONT';
  const standIn = word => { const font = stands.get(word); return font?.parentNode ? font : null; };
  const rewritten = new MutationObserver(changes => {
    for (const { target } of changes) if (!target.parentNode) standIn(target)?.replaceWith(target);
  });
  let patched = false;
  const patch = () => {
    patched = true;
    const { removeChild, insertBefore } = Node.prototype;
    Node.prototype.removeChild = function (child) {
      if (child?.parentNode === this || !stands.has(child)) return removeChild.call(this, child);
      standIn(child)?.remove();
      stands.delete(child);
      return child;
    };
    Node.prototype.insertBefore = function (node, before) {
      const at = before && before.parentNode !== this && stands.has(before) ? standIn(before) : before;
      return insertBefore.call(this, node, at);
    };
  };
  new MutationObserver(changes => {
    for (const { addedNodes, removedNodes, previousSibling, nextSibling } of changes) {
      for (const word of removedNodes) {
        if (word.nodeType !== Node.TEXT_NODE || word.parentNode) continue;
        const font = [...addedNodes, previousSibling, nextSibling].find(isFont);
        if (!font) continue;
        if (!patched) patch();
        stands.set(word, font);
        rewritten.observe(word, { characterData: true });
      }
    }
  }).observe(document.getElementById('root'), { childList: true, subtree: true });
}
