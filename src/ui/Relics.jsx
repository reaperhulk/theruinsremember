import { useState } from 'react';
import { ERA_NAMES } from '../game/data.js';
import { getFullShelves, getRelicDigBonus, getRelicDigs, getRelicsFound } from '../game/engine.js';
import { RELICS, RELIC_BY_ID, RELIC_DIG_BONUS, SHELF_BONUS, SHELVES } from '../game/relics.js';
import { playHandle } from './AudioManager.js';
import { Icon } from './icons.jsx';

// The shelf of everything dug out of the ruins, one row for each era.
export function Relics({ state }) {
  const [selected, setSelected] = useState(null);
  const relic = state.relics[selected] ? RELIC_BY_ID[selected] : null;
  const eras = Object.entries(ERA_NAMES).filter(([era]) => Number(era) <= state.highestEra);
  const full = getFullShelves(state);
  const left = getRelicDigs(state) - state.dig.progress;
  return (
    <div className="relics">
      <p>{getRelicsFound(state)} of {RELICS.length} relics found. Only digging by hand frees them. Each different one makes every dig {Math.round(RELIC_DIG_BONUS * 100)}% stronger, forever (now +{Math.round((getRelicDigBonus(state) - 1) * 100)}%). With a shelf full, finding its relics again is worth ×{SHELF_BONUS}.</p>
      <p className="muted">{state.dig.geode ? 'Something is buried in a geode' : 'Something is buried here'}: {left} more {left === 1 ? 'dig' : 'digs'}.</p>
      <div className="relic-detail" aria-live="polite">
        {relic ? <><strong>{relic.name}</strong><span>{relic.text}</span><small className="muted">{ERA_NAMES[relic.era]} · found {state.relics[relic.id]} {state.relics[relic.id] === 1 ? 'time' : 'times'}</small></>
          : <span className="muted">Choose a relic to look at it again.</span>}
      </div>
      {eras.map(([era, name]) => (
        <section key={era} className={`shelf era-${era}`} aria-label={name}>
          <h3>{name}{full.has(Number(era)) && <small>{SHELVES[era].name}</small>}</h3>
          <div className="shelf-row">
            {RELICS.filter(r => r.era === Number(era)).map(r => state.relics[r.id] ? (
              <button key={r.id} type="button" className={`relic${selected === r.id ? ' selected' : ''}`} aria-label={r.name} aria-pressed={selected === r.id}
                onClick={() => { setSelected(r.id); playHandle(r.id); }}>
                <Icon id={r.id} />
              </button>
            ) : <span key={r.id} className="relic missing" role="img" aria-label="Not found yet">?</span>)}
          </div>
          {full.has(Number(era)) && <p>{SHELVES[era].text}</p>}
        </section>
      ))}
    </div>
  );
}
