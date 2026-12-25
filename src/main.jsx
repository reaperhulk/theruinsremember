import { Component, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App.jsx';
import { surviveTranslation } from './ui/translated.js';
import { countBothThumbs } from './ui/twoThumbs.js';
import './index.css';

// Lock zoom and stray text selection while playing. iOS Safari ignores
// user-scalable=no for pinches, so its gesture events are cancelled here;
// the save text box keeps normal selection.
const editable = target => target instanceof Element && !!target.closest('input, textarea');
for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
  document.addEventListener(type, event => event.preventDefault(), { passive: false });
}
document.addEventListener('touchmove', event => { if (event.touches.length > 1) event.preventDefault(); }, { passive: false });
document.addEventListener('selectstart', event => { if (!editable(event.target)) event.preventDefault(); });
document.addEventListener('contextmenu', event => { if (event.target instanceof Element && event.target.closest('.ruins-stage, .store')) event.preventDefault(); });

// If drawing the page ever fails, say so instead of leaving it blank. The save
// is written every few seconds, so reloading loses next to nothing.
class Shelter extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <p className="warning" role="alert">Something gave way. Your progress is saved. <button type="button" onClick={() => location.reload()}>Dig out</button></p>;
  }
}

surviveTranslation();
countBothThumbs();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Shelter><App /></Shelter>
  </StrictMode>,
);

// Playable offline once it has loaded; see public/sw.js.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* offline play is a bonus */ }); });
}
