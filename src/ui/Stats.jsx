import { useState } from 'react';
import { ACHIEVEMENTS, BUILDINGS, ERA_COUNT, ERA_NAMES, UPGRADES } from '../game/data.js';
import {
  SIGHT_COUNT,
  getBuildingCount, getBuildingUnitSps, getClickValue, getGlobalMultiplier, getMultiplierParts, getOfflineEfficiency, getRelicDigBonus, getSps,
} from '../game/engine.js';
import { CHAPTERS, peopleOf } from '../game/lore.js';
import { RELICS } from '../game/relics.js';
import { ROADS } from '../game/roads.js';
import { VOWS } from '../game/vows.js';
import { formatAmount, formatNumber, formatTime } from './format.js';
import { Icon } from './icons.jsx';

const PART_NAMES = { memories: 'Memories', lessons: 'Lessons', achievements: 'Achievements', archivists: 'Archivists', improvements: 'Improvements and discoveries', roads: 'Roads taken' };

function Rows({ rows }) {
  return <dl className="stat-list">{rows.filter(Boolean).map(([k, v]) => <div key={k} className="stat-row"><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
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

// The climb through the eras, this cycle over the last. A line steps up as an
// era begins and runs on until the next, or until now. The table below it has
// the same numbers.
const RACE = { w: 340, h: 150, left: 16, right: 8, top: 8, bottom: 18 };
function Race({ state }) {
  const { last, runTime, eraTimes } = state;
  if (!last || !Object.keys(last.eraTimes).length) return null;
  const top = Math.max(2, state.era, ...Object.keys(last.eraTimes).map(Number));
  const span = Math.max(60, runTime, last.time);
  const x = time => RACE.left + Math.min(1, time / span) * (RACE.w - RACE.left - RACE.right);
  const y = era => RACE.h - RACE.bottom - (era - 1) / (top - 1) * (RACE.h - RACE.top - RACE.bottom);
  const climb = (times, end) => Object.entries(times).map(([era, time]) => [Number(era), time]).filter(([, time]) => time <= end).sort((a, b) => a[0] - b[0])
    .reduce((path, [era, time]) => `${path}H${x(time).toFixed(1)}V${y(era).toFixed(1)}`, `M${x(0)} ${y(1)}`) + `H${x(end).toFixed(1)}`;
  const eras = Array.from({ length: top }, (_, i) => i + 1);
  return (
    <figure className="race" style={{ '--chapter': CHAPTERS[state.era].color }}>
      <svg viewBox={`0 0 ${RACE.w} ${RACE.h}`} role="img" aria-label={`This cycle is in era ${state.era} after ${formatTime(runTime)}. The last one reached era ${top} in ${formatTime(last.time)}. The table below has every era.`}>
        {eras.map(era => <g key={era}><line className="grid" x1={RACE.left} x2={RACE.w - RACE.right} y1={y(era)} y2={y(era)} /><text x={RACE.left - 5} y={y(era) + 3} textAnchor="end">{era}</text></g>)}
        <text x={RACE.left} y={RACE.h - 4}>0</text>
        <text x={RACE.w - RACE.right} y={RACE.h - 4} textAnchor="end">{formatTime(span)}</text>
        <path className="then" d={climb(last.eraTimes, last.time)} />
        <path className="now" d={climb(eraTimes, runTime)} />
        <circle className="now" cx={x(runTime)} cy={y(state.era)} r="4" />
        {[[last.eraTimes, 'Last cycle'], [eraTimes, 'This cycle']].map(([times, name]) => Object.entries(times).map(([era, time]) => (
          <circle key={name + era} className="hit" cx={x(time)} cy={y(Number(era))} r="9"><title>{`${name}: ${ERA_NAMES[era]} at ${formatTime(time)}`}</title></circle>
        )))}
      </svg>
      <figcaption><i className="now" /> This cycle <i /> Last cycle</figcaption>
    </figure>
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
      <Race state={state} />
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

// Every civilization so far, one on top of another, as a cut through the ground.
const LAYERS_SHOWN = 8;
function Strata({ state }) {
  const [all, setAll] = useState(false);
  const { strata, cycles } = state;
  if (!cycles) return null;
  const first = cycles - strata.length;
  const layers = strata.map((layer, i) => ({ ...layer, n: first + i + 1 })).reverse();
  const shown = all ? layers : layers.slice(0, LAYERS_SHOWN);
  const below = all ? first : cycles - shown.length;
  return (
    <section>
      <h3>Under your feet</h3>
      <ol className="strata" reversed>
        {shown.map(({ n, era, time, earned, best, name }) => (
          <li key={n} style={{ '--chapter': CHAPTERS[era].color }}>
            {best && <Icon id={best} />}
            <strong>{peopleOf({ best, name })}</strong>
            <span>Cycle {n} · {ERA_NAMES[era]} · {formatTime(time)} · {formatAmount(earned)} salvage</span>
          </li>
        ))}
        {below > 0 && all && <li className="deep"><span>{below} more below, pressed too thin to read.</span></li>}
        <li className="deep"><span>{below > 0 && !all ? `${below} more below that.` : 'And under that, more. Nobody has counted.'}</span></li>
      </ol>
      {layers.length > LAYERS_SHOWN && <button type="button" onClick={() => setAll(v => !v)}>{all ? 'Fill it in again' : 'Dig deeper'}</button>}
    </section>
  );
}

export function Stats({ state }) {
  const parts = Object.entries(getMultiplierParts(state)).filter(([, value]) => Math.abs(value - 1) > 1e-4);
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
      <Strata state={state} />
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
          ['Passers-by noticed', `${Object.keys(state.sights).length} of ${state.cycles ? SIGHT_COUNT : ERA_COUNT}`],
          state.highestEra > 1 && ['Tunes learned', `${Object.keys(state.songs).length} of ${ERA_COUNT}`],
          state.cycles > 0 && ['Roads taken', `${Object.keys(state.walked).length} of ${Object.keys(ROADS).length}`],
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
