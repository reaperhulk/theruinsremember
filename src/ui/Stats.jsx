import { ACHIEVEMENTS, BUILDINGS, ERA_NAMES, UPGRADES } from '../game/data.js';
import {
  getBuildingCount, getBuildingUnitSps, getClickValue, getGlobalMultiplier, getMultiplierParts, getOfflineEfficiency, getRelicDigBonus, getSps,
} from '../game/engine.js';
import { RELICS } from '../game/relics.js';
import { VOWS } from '../game/vows.js';
import { formatAmount, formatNumber, formatTime } from './format.js';
import { Icon } from './icons.jsx';

const PART_NAMES = { memories: 'Memories', lessons: 'Lessons', achievements: 'Achievements', archivists: 'Archivists', improvements: 'Improvements and discoveries' };

function Rows({ rows }) {
  return <dl className="stat-list">{rows.map(([k, v]) => <div key={k} className="stat-row"><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

// Which buildings the salvage comes from, largest first.
function Production({ state }) {
  const lines = BUILDINGS.map(b => ({ ...b, owned: state.buildings[b.id] || 0, made: (state.buildings[b.id] || 0) * getBuildingUnitSps(state, b.id) }))
    .filter(b => b.made > 0).sort((a, b) => b.made - a.made);
  if (!lines.length) return null;
  const total = lines.reduce((sum, b) => sum + b.made, 0);
  // What rounds to nothing is gathered into one line at the end.
  const shown = lines.filter(b => b.made / total >= 0.0005);
  const rest = lines.slice(shown.length);
  const restShare = rest.reduce((sum, b) => sum + b.made, 0) / total * 100;
  return (
    <section>
      <h3>Where it comes from</h3>
      <ul className="production">
        {shown.map(b => (
          <li key={b.id} className={`era-${b.era}`}>
            <Icon id={b.id} />
            <span>{b.plural}</span>
            <span className="bar" aria-hidden="true"><span style={{ width: `${b.made / lines[0].made * 100}%` }} /></span>
            <small>{(b.made / total * 100).toFixed(1)}%</small>
          </li>
        ))}
      </ul>
      {rest.length > 0 && <p className="muted">Everything else makes {restShare < 0.1 ? 'less than 0.1' : restShare.toFixed(1)}%.</p>}
    </section>
  );
}

// How this cycle is going against the last one, era by era.
function Pace({ state }) {
  const { eraTimes, last } = state;
  const eras = Object.keys(ERA_NAMES).map(Number).filter(era => eraTimes[era] !== undefined || last?.eraTimes[era] !== undefined);
  if (!eras.length) return null;
  const cell = time => (time === undefined ? '–' : time < 1 ? 'at once' : formatTime(time));
  return (
    <section>
      <h3>When each era began</h3>
      <table className="pace">
        <thead><tr><th scope="col">Era</th><th scope="col">This cycle</th>{last && <th scope="col">Last cycle</th>}</tr></thead>
        <tbody>
          {eras.map(era => (
            <tr key={era} className={`era-${era}`}>
              <th scope="row">{ERA_NAMES[era]}</th>
              <td className={eraTimes[era] < last?.eraTimes[era] ? 'sooner' : ''}>{cell(eraTimes[era])}</td>
              {last && <td>{cell(last.eraTimes[era])}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function Stats({ state }) {
  const parts = Object.entries(getMultiplierParts(state)).filter(([, value]) => value > 1.0001);
  return (
    <div className="stats">
      <Rows rows={[
        ['Per second', formatNumber(getSps(state))],
        ['Per dig', formatNumber(getClickValue(state))],
        ['Recovered this cycle', formatAmount(state.runEarned)],
        ['Recovered in total', formatAmount(state.totalEarned)],
        ['Dug by hand', `${formatAmount(state.clickEarned)} in ${state.clicks.toLocaleString('en-US')} digs`],
        ['Buildings', getBuildingCount(state).toLocaleString('en-US')],
        ['Improvements', `${Object.keys(state.upgrades).length} of ${UPGRADES.length}`],
      ]} />
      <Pace state={state} />
      <Production state={state} />
      {parts.length > 0 && (
        <section>
          <h3>What multiplies it</h3>
          <Rows rows={[
            ...parts.map(([id, value]) => [PART_NAMES[id], `×${formatNumber(value)}`]),
            ['All together', `×${formatNumber(getGlobalMultiplier(state))}`],
          ]} />
        </section>
      )}
      <section>
        <h3>The long view</h3>
        <Rows rows={[
          ['Achievements', `${Object.keys(state.achievements).length} of ${ACHIEVEMENTS.length}`],
          ['Relics found', `${Object.keys(state.relics).length} of ${RELICS.length} (digs ×${getRelicDigBonus(state).toFixed(2)})`],
          ['Glimmers caught', state.echoesCaught.toLocaleString('en-US')],
          ['Passers-by noticed', `${Object.keys(state.sights).length} of ${Object.keys(ERA_NAMES).length}`],
          ['Vows kept', `${Object.keys(state.vows).length} of ${VOWS.length}`],
          ['Cycles', state.cycles.toLocaleString('en-US')],
          ['Highest era', `${state.highestEra} · ${ERA_NAMES[state.highestEra]}`],
          ['While away', `${Math.round(getOfflineEfficiency(state) * 100)}% production`],
          ['This cycle', formatTime(state.runTime)],
          ['All cycles', formatTime(state.totalTime)],
        ]} />
      </section>
    </div>
  );
}
