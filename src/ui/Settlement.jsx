import { memo } from 'react';
import { BUILDINGS, ERA_NAMES } from '../game/data.js';
import { Icon } from './icons.jsx';

// What you have built, drawn as rows of the things themselves. Past this many
// a row is full and only the count keeps growing.
const PER_ROW = 14;

const Row = memo(function Row({ building, owned, together }) {
  return (
    <li className={`plot era-${building.era}${together ? ' together' : ''}`} title={`${owned} ${owned === 1 ? building.name : building.plural} · ${ERA_NAMES[building.era]}`}>
      <span className="plot-name">{owned === 1 ? building.name : building.plural}</span>
      <span className="plot-icons" aria-hidden="true">
        {Array.from({ length: Math.min(PER_ROW, owned) }, (_, i) => <Icon key={i} id={building.id} />)}
      </span>
      <span className="plot-count">{owned}</span>
    </li>
  );
});

export const Settlement = memo(function Settlement({ buildings, together }) {
  const owned = BUILDINGS.filter(b => buildings[b.id]).reverse();
  if (!owned.length) return null;
  return (
    <section className="settlement" aria-label="What you have built">
      <ul>{owned.map(b => <Row key={b.id} building={b} owned={buildings[b.id]} together={b.id === together} />)}</ul>
    </section>
  );
});
