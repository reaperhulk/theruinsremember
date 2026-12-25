import { useEffect, useRef, useState } from 'react';
import { canVibrate } from './settings.js';
import { uncover } from './uncover.js';
import { SHORTCUTS } from './useShortcuts.js';

const VOLUMES = [['musicVolume', 'Music'], ['effectsVolume', 'Effects'], ['ambienceVolume', 'Ambience']];
const TOGGLES = [['largeText', 'Larger text'], ['numbers', 'Floating numbers when digging'], ['scientific', 'Scientific notation (1.2e9)'], ['lowPower', 'Low-power animation'], ['hold', 'Hold to keep digging, five times a second'], ...(canVibrate ? [['vibration', 'Vibrate on strikes and finds']] : [])];

function Toggle({ label, checked, onChange }) {
  return <label className="row"><input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} /> {label}</label>;
}

// Browsers may clear a site's storage when space runs low or, in some, when it
// goes unvisited for a week. They can be asked not to. Asking may open a prompt,
// so it waits for the player. Null where there is nothing to ask.
function useKeptStorage() {
  const [kept, setKept] = useState(null);
  useEffect(() => {
    let alive = true;
    navigator.storage?.persisted?.().then(is => { if (alive) setKept(is); }, () => {});
    return () => { alive = false; };
  }, []);
  const ask = async () => { const granted = await navigator.storage.persist().catch(() => false); setKept(granted); return granted; };
  return [kept, ask];
}

function SaveTools({ onExport, onImport, replaced }) {
  const [text, setText] = useState('');
  const [message, setMessage] = useState(null);
  const [kept, askToKeep] = useKeptStorage();
  const copy = async () => {
    const save = onExport();
    setText(save);
    try { await navigator.clipboard.writeText(save); setMessage('Copied. Keep it somewhere safe.'); } catch { setMessage('Copy this text somewhere safe.'); }
  };
  const download = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([onExport()], { type: 'text/plain' }));
    link.download = `the-ruins-remember-${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    setMessage('Downloaded.');
  };
  const load = (save, done = 'Save imported.') => {
    try { onImport(save); setText(''); setMessage(done); } catch { setMessage('That save could not be read.'); }
  };
  return (
    <>
      <h3>Save</h3>
      <p className="muted">The game saves by itself in this browser. {kept ? 'The browser has agreed not to clear it. ' : ''}Keep a copy to move it or to be safe.</p>
      <div className="row">
        <button type="button" onClick={copy}>Copy save</button>
        <button type="button" onClick={download}>Download</button>
        <label className="file-button">Load a file
          <input type="file" accept=".txt,text/plain" onChange={async e => { const file = e.target.files[0]; e.target.value = ''; if (file) load((await file.text()).trim()); }} />
        </label>
        {kept === false && <button type="button" onClick={async () => setMessage(await askToKeep() ? 'The browser agreed.' : 'The browser would not promise. Keep a copy, or install the game, and ask again.')}>Ask the browser to keep it</button>}
      </div>
      <textarea aria-label="Save text" value={text} onChange={e => setText(e.target.value)} rows={3} placeholder="Or paste a copied save here." />
      <div className="row"><button type="button" onClick={() => load(text)} disabled={!text.trim()}>Import text</button>
        {replaced && <button type="button" onClick={() => load(replaced, 'The game from before is back.')}>Bring back the game before this one</button>}
      </div>
      {message && <p className="muted" role="status">{message}</p>}
    </>
  );
}

export function Options({ audio, settings, onSettings, onExport, onImport, onReset, replaced }) {
  const [confirmReset, setConfirmReset] = useState(false);
  const question = useRef(null);
  useEffect(() => { if (confirmReset) uncover(question.current); }, [confirmReset]);
  return (
    <div className="options">
      <h3>Sound</h3>
      <Toggle label="Mute everything" checked={settings.muted} onChange={muted => onSettings({ muted })} />
      <Toggle label={`Music${audio.status === 'playing' ? ` · ${audio.theme}` : ''}`} checked={settings.music} onChange={music => onSettings({ music })} />
      {VOLUMES.map(([key, label]) => (
        <label key={key} className="row volume"><span>{label}</span>
          <input type="range" min="0" max="1" step="0.05" value={settings[key]} onChange={e => onSettings({ [key]: Number(e.target.value) })} />
          <small className="muted">{Math.round(settings[key] * 100)}%</small>
        </label>
      ))}
      <Toggle label="Keep playing while the game is out of sight" checked={settings.background} onChange={background => onSettings({ background })} />
      <h3>Display</h3>
      {TOGGLES.map(([key, label]) => <Toggle key={key} label={label} checked={settings[key]} onChange={value => onSettings({ [key]: value })} />)}
      <p className="for-touch muted">In the store, rest a finger on a building to read about it without buying.</p>
      <div className="shortcuts">
        <h3>Keyboard</h3>
        <dl>{SHORTCUTS.map(([keys, does]) => <div key={keys}><dt><kbd>{keys}</kbd></dt><dd>{does}</dd></div>)}</dl>
      </div>
      <SaveTools onExport={onExport} onImport={onImport} replaced={replaced} />
      <h3>Start over</h3>
      {confirmReset ? (
        <div className="confirm" ref={question}>
          <p>Erase everything, including memories and achievements?</p>
          <button type="button" className="danger" onClick={() => { setConfirmReset(false); onReset(); }}>Erase</button>
          <button type="button" onClick={() => setConfirmReset(false)}>Keep playing</button>
        </div>
      ) : <button type="button" className="danger" onClick={() => setConfirmReset(true)}>Hard reset</button>}
    </div>
  );
}
