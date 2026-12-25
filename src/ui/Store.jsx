import { Fragment, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BUILDINGS, BUILDING_BY_ID, ERA_NAMES, UPGRADES } from '../game/data.js';
import {
  getAvailableUpgrades, getBuildingCost, getBuildingRoom, getBuildingUnitSps, getBuyAmount, getClickValue, getNextTier, getSps,
  getUpgradeCost, isBuildingRevealed, previewUpgrade,
} from '../game/engine.js';
import { playRefused } from './AudioManager.js';
import { formatAmount, formatNumber, formatShare, formatTime } from './format.js';
import { QUICK } from './useShortcuts.js';
import { upgradeIcon } from './iconArt.js';
import { BUY_MODES } from './settings.js';
import { Icon } from './icons.jsx';

const TILES_SHOWN = 12;
// How long a finger rests on a building before it is reading, in milliseconds.
const READING = 450;

// Not enough for it: the price shakes its head.
function refuse(price) {
  playRefused();
  if (!price || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  price.animate([0, -4, 4, -3, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 260 });
}

function upgradeEra(upgrade) {
  return upgrade.kind === 'building' ? BUILDING_BY_ID[upgrade.building].era : upgrade.era || 1;
}

// How long until the current production alone covers a price.
function timeToAfford(cost, state, sps) {
  if (cost <= state.salvage) return null;
  if (!(sps > 0)) return null;
  const seconds = (cost - state.salvage) / sps;
  return seconds < 100 * 86400 ? formatTime(Math.ceil(seconds)) : null;
}

// How long what is bought takes to earn back its price, buffs aside.
function paybackTime(cost, gain) {
  const seconds = cost / gain;
  return seconds < 100 * 86400 ? formatTime(Math.ceil(seconds)) : null;
}

function Upgrades({ state, sps, onBuy, onBuyAll }) {
  const [selected, setSelected] = useState(null);
  const [showAll, setShowAll] = useState(false);
  // How the current press began. Taps also fire hover and focus before the
  // click, and Safari's click events carry no pointer type, so decide at
  // pointerdown whether this is a first tap (show it) or a second (buy it).
  const press = useRef(null);
  // Bought from the keyboard, a tile leaves the focus to the one that takes its place.
  const grid = useRef(null);
  const vacated = useRef(null);
  // The list depends on these fields only, not on the ever-changing salvage.
  const { buildings, upgrades, clicks, runEarned, era, echoesCaught, achievements, memoryUpgrades, vow, vows, roads } = state;
  const available = useMemo(() => getAvailableUpgrades({ buildings, upgrades, clicks, runEarned, era, echoesCaught, achievements, memoryUpgrades, vow, vows, roads }),
    [buildings, upgrades, clicks, runEarned, era, echoesCaught, achievements, memoryUpgrades, vow, vows, roads]);
  useEffect(() => {
    if (vacated.current === null) return;
    const tiles = grid.current?.querySelectorAll('.upgrade-tile') ?? [];
    tiles[Math.min(vacated.current, tiles.length - 1)]?.focus();
    vacated.current = null;
  }, [available]);
  const affordableCount = available.filter(u => getUpgradeCost(state, u.id) <= state.salvage).length;
  const shown = showAll ? available : available.slice(0, TILES_SHOWN);
  // With nothing chosen, players who know how this works see the cheapest one.
  const taught = Object.keys(upgrades).length >= 3;
  const chosen = available.find(u => u.id === selected);
  const focus = chosen || (taught && available[0]) || null;
  const focusCost = focus ? getUpgradeCost(state, focus.id) : 0;
  // What it would add right now, once that is more than a rounding error.
  const gain = focus && (() => {
    const next = previewUpgrade(state, focus.id);
    const more = getSps(next) - sps, dig = getClickValue(next) - getClickValue(state);
    return more > sps * 1e-6 ? `+${formatNumber(more)}/s` : dig > 0 ? `+${formatNumber(dig)}/dig` : null;
  })();
  const wait = focus && timeToAfford(focusCost, state, sps);
  return (
    <>
      <div className="store-heading">
        <h2>Improvements</h2>
        {affordableCount > 1 && (
          <button type="button" className="buy-all" onClick={() => { onBuyAll(); setSelected(null); }}>Buy all {affordableCount}</button>
        )}
      </div>
      {!available.length ? <p className="store-empty">{state.vow === 'bareHands' ? 'You vowed to live simply. Improvements can’t be bought until the vow is kept.' : 'Keep digging, and the ruins will show you.'}</p> : (
        <div className="upgrades">
          <div className="upgrade-grid" ref={grid} role="group" aria-label="Improvements">
            {shown.map((upgrade, i) => {
              const cost = getUpgradeCost(state, upgrade.id);
              const affordable = cost <= state.salvage;
              return (
                <button key={upgrade.id} type="button" aria-disabled={!affordable}
                  className={`upgrade-tile era-${upgradeEra(upgrade)} kind-${upgrade.kind}${affordable ? ' affordable' : ''}${selected === upgrade.id ? ' selected' : ''}`}
                  aria-label={`${upgrade.name}: ${upgrade.description} Costs ${formatAmount(cost)}.`}
                  onPointerDown={event => { press.current = { id: upgrade.id, touch: event.pointerType !== 'mouse', wasSelected: selected === upgrade.id }; }}
                  onPointerEnter={event => { if (event.pointerType === 'mouse') setSelected(upgrade.id); }}
                  onFocus={() => setSelected(upgrade.id)}
                  onClick={event => {
                    const tap = press.current?.id === upgrade.id ? press.current : null;
                    press.current = null;
                    // Touch: the first tap shows what it does, the second buys it.
                    if (tap?.touch && !tap.wasSelected) { setSelected(upgrade.id); return; }
                    if (affordable) { if (event.detail === 0 && document.activeElement === event.currentTarget) vacated.current = i; onBuy(upgrade.id); setSelected(null); } else { setSelected(upgrade.id); refuse(event.currentTarget.closest('.upgrades').querySelector('.cost')); }
                  }}>
                  {upgrade.pair ? upgrade.pair.map(id => <Icon key={id} id={id} />) : <Icon id={upgradeIcon(upgrade)} />}
                  {upgrade.requires.owned && <span className="tier" aria-hidden="true">{upgrade.requires.owned}</span>}
                </button>
              );
            })}
            {available.length > TILES_SHOWN && (
              <button type="button" className="upgrade-more" onClick={() => setShowAll(v => !v)}>
                {showAll ? 'Less' : `+${available.length - TILES_SHOWN}`}
              </button>
            )}
          </div>
          <div className={`upgrade-detail${chosen || !taught ? '' : ' idle'}`} aria-live={chosen ? 'polite' : 'off'}>
            {focus ? (
              <>
                <span className="detail-head">
                  <strong>{focus.name}</strong>
                  <span className={wait == null && focusCost <= state.salvage ? 'cost ok' : 'cost'}>{formatAmount(focusCost)}{wait ? <small> · in {wait}</small> : null}</span>
                </span>
                {/* A discovery keeps its story until it is made. */}
                {focus.text && focus.kind !== 'discovery' && <em>{focus.text}</em>}
                <span className="detail-buy">
                  <span>{focus.description}{gain && <small className="gain"> {gain}</small>}</span>
                  <button type="button" className="primary" disabled={focusCost > state.salvage}
                    onClick={() => { onBuy(focus.id); setSelected(null); }}>Buy</button>
                </span>
              </>
            ) : <span className="muted"><span className="for-mouse">Point at an improvement to see what it does. Click to buy.</span><span className="for-touch">Tap one to see what it does, again to buy.</span></span>}
          </div>
        </div>
      )}
    </>
  );
}

// Only strings and numbers go in, so a row renders again only when something
// it shows has changed.
const BuildingRow = memo(function BuildingRow({ id, owned, amount, cost, affordable, unit, total, share, wait, payback, tier, tierProgress, planned, together, onBuy, onPoint }) {
  const building = BUILDING_BY_ID[id];
  return (
    <li>
      <button type="button" data-id={id} className={`building era-${building.era}${affordable ? ' affordable' : ''}${together ? ' together' : ''}`}
        aria-disabled={!affordable}
        onClick={event => {
          if (affordable) { onBuy(id, amount); return; }
          refuse(event.currentTarget.querySelector('.building-cost'));
          // With nothing to point with, a tap that can't buy shows what there is to know.
          if (event.nativeEvent.pointerType === 'touch' || window.matchMedia('(hover: none)').matches) onPoint(id, event.currentTarget, true);
        }}
        onPointerEnter={event => event.pointerType === 'mouse' && onPoint(id, event.currentTarget)} onPointerLeave={() => onPoint(null)}
        onFocus={event => event.currentTarget.matches(':focus-visible') && onPoint(id, event.currentTarget)} onBlur={() => onPoint(null)}
        aria-description={`${building.description} Each produces ${unit}/s.${owned ? ` ${owned} produce ${total}/s (${share} of total).` : ''}${tier ? ` The next improvement needs ${tier} owned.` : ''}`}>
        <span className="building-icon"><Icon id={id} /></span>
        <span className="building-name">
          {building.name}
          <small>{planned && <span className="planned">Half price · </span>}{owned ? `${total}/s · ${share}` : `${ERA_NAMES[building.era]} · ${unit}/s each`}</small>
        </span>
        <span className="building-cost">{amount > 1 ? `×${amount} ` : ''}{cost}{wait ? <small> · in {wait}</small> : payback ? <small> · pays back in {payback}</small> : null}</span>
        <span key={owned} className="building-owned" aria-label={`${owned} owned`}>{owned || ''}</span>
        {!owned && <span className="building-story">{building.description}</span>}
        {owned > 0 && tier && <span className="tier-bar" aria-hidden="true"><span style={{ width: `${tierProgress}%` }} /></span>}
      </button>
    </li>
  );
});

// Everything there is to say about a building, beside the store for as long as
// it is pointed at, or above or below the one that was tapped.
function BuildingCard({ state, id, unit, share, keyName, spot }) {
  const building = BUILDING_BY_ID[id];
  const owned = state.buildings[id] || 0;
  const tier = getNextTier(state, id);
  const kin = UPGRADES.filter(u => u.kind === 'kin' && u.pair.includes(id) && state.upgrades[u.id]);
  const high = spot.top < window.innerHeight / 2;
  const place = spot.tapped
    ? { left: spot.left, width: spot.width, ...(high ? { top: spot.bottom + 6 } : { bottom: window.innerHeight - spot.top + 6 }) }
    : { right: window.innerWidth - spot.left + 12, ...(high ? { top: Math.max(8, spot.top) } : { bottom: Math.max(8, window.innerHeight - spot.bottom) }) };
  return createPortal(
    <aside className={`building-card era-${building.era}`} aria-hidden="true" style={place}>
      <header><Icon id={id} /><div><strong>{building.name}</strong><small>{ERA_NAMES[building.era]}</small></div></header>
      <p>{building.description}</p>
      <dl>
        <dt>Each makes</dt><dd>{formatNumber(unit)}/s</dd>
        {owned > 0 && <><dt>{owned === 1 ? 'Yours makes' : `Your ${owned} make`}</dt><dd>{formatNumber(owned * unit)}/s · {formatShare(share)}</dd></>}
        {tier && <><dt>Next improvement</dt><dd>at {tier.next}{owned > 0 ? `, ${tier.next - owned} more` : ''}</dd></>}
        {kin.map(u => <Fragment key={u.id}><dt>{u.name}</dt><dd>with {BUILDING_BY_ID[u.pair.find(other => other !== id)].plural}</dd></Fragment>)}
        {keyName && !spot.tapped && <><dt>Buy it with</dt><dd><kbd>{keyName}</kbd></dd></>}
      </dl>
    </aside>, document.body);
}

function Buildings({ state, sps, mode, slow, onBuy }) {
  const [pointed, setPointed] = useState(null);
  const point = useCallback((id, row, tapped = false) => {
    // What was tapped stays until the next touch: the button it was on has let go of the focus already.
    if (!id) { setPointed(now => (now?.spot.tapped ? now : null)); return; }
    const { left, top, bottom, width } = row.getBoundingClientRect();
    // Beside the store only where there is room for it.
    setPointed(tapped || left > 340 ? { id, spot: { left, top, bottom, width, tapped } } : null);
  }, []);
  useEffect(() => {
    if (!pointed) return undefined;
    const hide = () => setPointed(null);
    window.addEventListener('scroll', hide, { capture: true, passive: true });
    if (pointed.spot.tapped) window.addEventListener('pointerdown', hide);
    return () => { window.removeEventListener('scroll', hide, { capture: true }); window.removeEventListener('pointerdown', hide); };
  }, [pointed]);
  // A finger that rests on a building reads about it, and lifting it buys
  // nothing. For whoever chose to hold instead of tapping, every press buys.
  const reading = useRef(null);
  const letGo = () => clearTimeout(reading.current?.timer);
  const rest = event => {
    letGo();
    reading.current = null;
    const row = event.target.closest('[data-id]');
    if (!row || slow || event.pointerType !== 'touch') return;
    const now = { x: event.clientX, y: event.clientY, shown: false };
    now.timer = setTimeout(() => { now.shown = true; point(row.dataset.id, row, true); }, READING);
    reading.current = now;
  };
  const drift = event => { if (reading.current && Math.hypot(event.clientX - reading.current.x, event.clientY - reading.current.y) > 10) letGo(); };
  useEffect(() => () => clearTimeout(reading.current?.timer), []);
  // The list moves down when something is discovered. Quick clicks from a
  // pointer that hasn't moved still mean the building they began on.
  const run = useRef({ id: null, at: -Infinity });
  const steady = event => {
    if (reading.current?.shown) { reading.current = null; event.stopPropagation(); return; }
    if (!event.detail) return;
    const { id, x, y, at: before } = run.current;
    const under = event.target.closest('[data-id]')?.dataset.id ?? null;
    const now = performance.now();
    const goesOn = id && now - before < QUICK && Math.hypot(event.clientX - x, event.clientY - y) < 5;
    run.current = { id: goesOn ? id : under, x: event.clientX, y: event.clientY, at: now };
    if (!goesOn || under === id) return;
    event.stopPropagation();
    event.currentTarget.querySelector(`[data-id="${id}"]`)?.click();
  };
  // Newest first: what's worth buying next should never need scrolling to.
  const revealed = BUILDINGS.filter(b => isBuildingRevealed(state, b.id)).reverse();
  const next = BUILDINGS.find(b => !isBuildingRevealed(state, b.id));
  const buffed = state.buffs.reduce((mult, buff) => mult * (buff.production || 1), 1);
  const shareOf = (owned, unit) => (sps > 0 ? owned * unit * buffed / sps * 100 : 0);
  const at = pointed ? revealed.findIndex(b => b.id === pointed.id) : -1;
  const undiscovered = next && (
    <li>
      <div className={`building locked era-${next.era}`} aria-label="An undiscovered building">
        <span className="building-icon silhouette"><Icon id={next.id} /></span>
        <span className="building-name">???<small>Revealed after {formatAmount(next.cost * 0.5)} salvage this cycle</small></span>
        <span className="building-cost">{formatAmount(next.cost)}</span>
        <span className="tier-bar" aria-hidden="true"><span style={{ width: `${Math.min(100, Math.round(state.runEarned / (next.cost * 0.5) * 100))}%` }} /></span>
      </div>
    </li>
  );
  return (
    <ul className="buildings" onClickCapture={steady} onPointerDown={rest} onPointerMove={drift} onPointerUp={letGo} onPointerCancel={letGo}>
      {revealed.length > 1 && undiscovered}
      {revealed.map(building => {
        const owned = state.buildings[building.id] || 0;
        const amount = getBuyAmount(state, building.id, mode);
        const full = getBuildingRoom(state, building.id) < amount;
        const cost = getBuildingCost(state, building.id, amount);
        const unit = getBuildingUnitSps(state, building.id);
        const tier = getNextTier(state, building.id);
        return (
          <BuildingRow key={building.id} id={building.id} owned={owned} amount={amount} cost={full ? (state.vow === 'onePath' ? 'Not on this path' : 'No more under this vow') : formatAmount(cost)} affordable={cost <= state.salvage}
            unit={formatNumber(unit)} total={formatNumber(owned * unit)} share={formatShare(shareOf(owned, unit))}
            wait={timeToAfford(cost, state, sps)} payback={!full && cost <= state.salvage ? paybackTime(cost, unit * amount) : null} tier={tier?.next} planned={state.plans === building.id} together={state.buffs.some(buff => buff.building === building.id)}
            tierProgress={tier ? Math.round((owned - tier.previous) / (tier.next - tier.previous) * 100) : 0} onBuy={onBuy} onPoint={point} />
        );
      })}
      {/* The very first building comes first, where a phone shows it without scrolling. */}
      {revealed.length === 1 && undiscovered}
      {at >= 0 && <BuildingCard state={state} id={pointed.id} spot={pointed.spot} keyName={at < 10 ? String((at + 1) % 10) : null}
        unit={getBuildingUnitSps(state, pointed.id)} share={shareOf(state.buildings[pointed.id] || 0, getBuildingUnitSps(state, pointed.id))} />}
    </ul>
  );
}

export function Store({ state, mode, slow, onMode, onBuyBuilding, onBuyUpgrade, onBuyAll }) {
  const sps = getSps(state);
  const buy = useCallback((id, amount) => onBuyBuilding(id, amount), [onBuyBuilding]);
  return (
    <section className="store" aria-label="Store">
      <Upgrades state={state} sps={sps} onBuy={onBuyUpgrade} onBuyAll={onBuyAll} />
      <div className="store-heading">
        <h2>Buildings</h2>
        <div className="buy-mode" role="radiogroup" aria-label="Buy amount">
          {BUY_MODES.map(m => (
            <button key={m} type="button" role="radio" aria-checked={mode === m} title={m === 'next' ? 'As many as the next improvement needs' : undefined} className={mode === m ? 'active' : ''} onClick={() => onMode(m)}>
              {m === 'max' ? 'Max' : m === 'next' ? 'Next' : `×${m}`}
            </button>
          ))}
        </div>
      </div>
      {mode === 'next' && <p className="for-touch mode-told muted">Buys as many as the next improvement needs.</p>}
      <Buildings state={state} sps={sps} mode={mode} slow={slow} onBuy={buy} />
    </section>
  );
}
