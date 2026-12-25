import { memo } from 'react';
import { BUILDINGS, ERA_NAMES } from '../game/data.js';
import { Icon } from './icons.jsx';

// What you have built, drawn as rows of the things themselves. Past this many
// they crowd together, more and more slowly, until CROWDED makes a row twice as full.
const perRow = () => (window.innerWidth >= 1900 ? 24 : 14);
const CROWDED = 200;
const shown = (owned, most) => owned <= most ? owned : most + Math.floor(most * Math.min(1, Math.log(owned / most) / Math.log(CROWDED / most)));

const Row = memo(function Row({ building, owned, most, together }) {
  const icons = shown(owned, most);
  return (
    <li className={`plot era-${building.era}${together ? ' together' : ''}`} title={`${owned} ${owned === 1 ? building.name : building.plural} · ${ERA_NAMES[building.era]}`}>
      <span className="plot-name">{owned === 1 ? building.name : building.plural}</span>
      <span className="plot-icons" aria-hidden="true" style={{ '--n': Math.max(2, icons) }}>
        {Array.from({ length: icons }, (_, i) => <Icon key={i} id={building.id} place={i} />)}
      </span>
      <span className="plot-count">{owned}</span>
    </li>
  );
});

export const Settlement = memo(function Settlement({ buildings, together }) {
  const owned = BUILDINGS.filter(b => buildings[b.id]).reverse();
  if (!owned.length) return null;
  const most = perRow();
  return (
    <section className="settlement" aria-label="What you have built">
      <ul>{owned.map(b => <Row key={b.id} building={b} owned={buildings[b.id]} most={most} together={b.id === together} />)}</ul>
    </section>
  );
});
