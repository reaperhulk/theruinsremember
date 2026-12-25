import { useState } from 'react';
import { ERA_COUNT, ERA_NAMES } from '../game/data.js';
import { getFullShelves, getRelicDigBonus, getRelicDigs, getRelicsFound } from '../game/engine.js';
import { RELICS, RELIC_BY_ID, RELIC_DIG_BONUS, SHELF_BONUS, SHELVES } from '../game/relics.js';
import { SIGHTS } from '../game/lore.js';
import { TUNES } from '../game/tunes.js';
import { playHandle, playLearned } from './AudioManager.js';
import { Icon } from './icons.jsx';

// What else a place has to show: who passes by, someone stranger once a cycle
// has turned, and its tune.
function marksOf(state, era) {
  return [
    ['sight', state.sights[era] && SIGHTS[era].name, 'Something passes here'],
    state.cycles > 0 && ['sight', state.sights[era + ERA_COUNT] && SIGHTS[era + ERA_COUNT].name, 'Something stranger passes here'],
    ['song', state.songs[era] && TUNES[era].name, 'There is a tune to learn here'],
  ].filter(Boolean);
}

// The shelf of everything dug out of the ruins, one row for each era.
export function Relics({ state, onShow }) {
  const [selected, setSelected] = useState(null);
  // The era whose small marks are spelled out.
  const [spelled, setSpelled] = useState(null);
  const relic = state.relics[selected] ? RELIC_BY_ID[selected] : null;
  const eras = Object.entries(ERA_NAMES).filter(([era]) => Number(era) <= state.highestEra);
  const full = getFullShelves(state);
  const left = getRelicDigs(state) - state.dig.progress;
  return (
    <div className="relics">
      <p>{getRelicsFound(state)} of {RELICS.length} relics found. Only digging by hand frees them. Each different one makes every dig {Math.round(RELIC_DIG_BONUS * 100)}% stronger, forever (now +{Math.round((getRelicDigBonus(state) - 1) * 100)}%). With a shelf full, finding its relics again is worth ×{SHELF_BONUS}.</p>
      <p className="muted">{state.dig.geode ? 'Something is buried in a geode' : 'Something is buried here'}: {left} more {left === 1 ? 'dig' : 'digs'}.</p>
      {state.highestEra > 1 && <p className="muted">Under each name are the passers-by you have noticed there, and its tune once you know it. Choose them to read what they are.</p>}
      <p className="muted">Choose a relic to look at it again.</p>
      {eras.map(([era, name]) => (
        <section key={era} className={`shelf era-${era}`} aria-label={name}>
          <h3>{name}{full.has(Number(era)) && <small>{SHELVES[era].name}</small>}{state.highestEra > 1 && (
            <button type="button" className="marks" aria-expanded={spelled === era} aria-label={`What there is to notice in ${name}`} onClick={() => setSpelled(spelled === era ? null : era)}>
              {marksOf(state, Number(era)).map(([icon, found, hint], i) => <span key={i} className={found ? '' : 'unfound'} title={found || hint}><Icon id={icon} /></span>)}
            </button>
          )}</h3>
          {spelled === era && (
            <ul className="marks-told">{marksOf(state, Number(era)).map(([icon, found, hint], i) => <li key={i} className={found ? '' : 'unfound'}><Icon id={icon} />{found || `${hint}.`}{icon === 'song' && found && <button type="button" className="hear" aria-label={`Hear ${found}`} onClick={() => playLearned(Number(era))}>♪ Hear it</button>}</li>)}</ul>
          )}
          <div className="shelf-row">
            {RELICS.filter(r => r.era === Number(era)).map(r => state.relics[r.id] ? (
              <button key={r.id} type="button" className={`relic${selected === r.id ? ' selected' : ''}`} aria-label={r.name} aria-pressed={selected === r.id}
                onClick={() => { setSelected(r.id); playHandle(r.id); }}>
                <Icon id={r.id} />
              </button>
            ) : <span key={r.id} className="relic missing" role="img" aria-label="Not found yet">?</span>)}
          </div>
          {/* Under its own shelf, or on a phone it would open out of sight. */}
          <div className={relic?.era === Number(era) ? 'relic-detail' : 'sr-only'} aria-live="polite">
            {relic?.era === Number(era) && <><strong>{relic.name}</strong><span>{relic.text}</span><small className="muted">Found {state.relics[relic.id]} {state.relics[relic.id] === 1 ? 'time' : 'times'}</small>
              <button type="button" onClick={() => onShow(state.shown === relic.id ? null : relic.id)}>{state.shown === relic.id ? 'Put it back on the shelf' : 'Stand it by the ring'}</button></>}
          </div>
          {full.has(Number(era)) && <p>{SHELVES[era].text}</p>}
        </section>
      ))}
    </div>
  );
}
