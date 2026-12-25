import { ACHIEVEMENTS, ACHIEVEMENT_GROUPS, BUILDINGS } from '../game/data.js';
import { getAchievementBonus, getStats } from '../game/engine.js';
import { formatAmount } from './format.js';
import { Icon } from './icons.jsx';

const OWNED_GOALS = [1, 50, 100, 150, 200];

// The unearned achievements closest to being earned.
function nearest(state, stats) {
  return ACHIEVEMENTS.filter(a => !state.achievements[a.id] && a.group !== 'eras')
    .map(a => ({ ...a, have: a.measure(state, stats) }))
    .map(a => ({ ...a, share: Math.min(1, a.have / a.goal) }))
    .filter(a => a.share > 0)
    .sort((a, b) => b.share - a.share)
    .slice(0, 4);
}

function Group({ id, state }) {
  const all = ACHIEVEMENTS.filter(a => a.group === id);
  const earned = all.filter(a => state.achievements[a.id]).length;
  return (
    <section>
      <h3>{ACHIEVEMENT_GROUPS[id]} <small className="muted">{earned} of {all.length}</small></h3>
      <ul className="achievement-grid">
        {all.map(a => {
          const has = !!state.achievements[a.id];
          return <li key={a.id} className={has ? 'earned' : ''}><strong>{has ? a.name : '???'}</strong><span>{a.description}</span></li>;
        })}
      </ul>
    </section>
  );
}

export function Achievements({ state }) {
  const earned = Object.keys(state.achievements).length;
  const close = nearest(state, getStats(state));
  return (
    <div className="achievements">
      <p><strong>{earned} of {ACHIEVEMENTS.length}</strong> achievements. Each adds {Math.round(getAchievementBonus(state) * 100)}% to all production, and Archivist improvements multiply production further for every achievement.</p>
      <div className="bar" aria-hidden="true"><span style={{ width: `${earned / ACHIEVEMENTS.length * 100}%` }} /></div>
      {close.length > 0 && (
        <section>
          <h3>Closest</h3>
          <ul className="closest">
            {close.map(a => (
              <li key={a.id}>
                <span>{a.description}</span><small>{formatAmount(a.have)} / {formatAmount(a.goal)}</small>
                <span className="bar" aria-hidden="true"><span style={{ width: `${a.share * 100}%` }} /></span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h3>Collections <small className="muted">own 1, 50, 100, 150 and 200 of each</small></h3>
        <ul className="collections">
          {BUILDINGS.map(b => {
            const known = !!state.achievements[`own:${b.id}:1`];
            const count = OWNED_GOALS.filter(goal => state.achievements[`own:${b.id}:${goal}`]).length;
            return (
              <li key={b.id} className={`era-${b.era}${known ? '' : ' unknown'}`} aria-label={`${known ? b.plural : 'Undiscovered building'}: ${count} of ${OWNED_GOALS.length} earned`}>
                <Icon id={b.id} />
                <span>{known ? b.plural : '???'}</span>
                <span className="pips" aria-hidden="true">{OWNED_GOALS.map(goal => <i key={goal} className={state.achievements[`own:${b.id}:${goal}`] ? 'on' : ''} title={`Own ${goal}`} />)}</span>
              </li>
            );
          })}
        </ul>
      </section>
      {Object.keys(ACHIEVEMENT_GROUPS).map(id => <Group key={id} id={id} state={state} />)}
    </div>
  );
}
