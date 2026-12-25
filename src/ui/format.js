// Shared number formatting for the UI: short suffixes everywhere, and whole
// words for the counter. Each scale is a thousand of the one before it.
const SCALES = [
  ['K', 'thousand'], ['M', 'million'], ['B', 'billion'], ['T', 'trillion'], ['Qa', 'quadrillion'], ['Qi', 'quintillion'], ['Sx', 'sextillion'],
  ['Sp', 'septillion'], ['O', 'octillion'], ['N', 'nonillion'], ['D', 'decillion'], ['Ud', 'undecillion'], ['Dd', 'duodecillion'], ['Td', 'tredecillion'],
  ['Qad', 'quattuordecillion'], ['Qid', 'quindecillion'], ['Sxd', 'sexdecillion'], ['Sd', 'septendecillion'], ['Od', 'octodecillion'], ['Nd', 'novemdecillion'], ['Vg', 'vigintillion'],
];

let scientific = false;
export function setScientific(on) { scientific = !!on; }

// How many thousands deep a number is, or 0 beyond the last scale that has a
// name. `limit` is where rounding would show 1000 instead of the next scale.
function scaleOf(n, limit) {
  const scale = SCALES.findIndex((_, i) => n < limit * 1000 ** (i + 1));
  return scale + 1;
}

// The counter's number and the word after it. Below a million every digit is
// there to be watched, and above it three decimals keep moving.
export function formatCount(n) {
  if (n < 1e6) return [Math.floor(n).toLocaleString('en-US'), ''];
  const scale = scientific ? 0 : scaleOf(n, 999.9995);
  return scale ? [(n / 1000 ** scale).toFixed(3), SCALES[scale - 1][1]] : [formatNumber(n), ''];
}

export function formatNumber(n) {
  if (n !== n) return '0'; // NaN guard
  if (n === 0) return '0';
  if (!isFinite(n)) return 'Infinity';
  if (n < 0) return '-' + formatNumber(-n);
  if (scientific && n >= 999.95e3) return n.toExponential(2).replace('e+', 'e');
  if (n >= 999.95) {
    const scale = scaleOf(n, 999.95);
    return scale ? (n / 1000 ** scale).toFixed(1) + SCALES[scale - 1][0] : n.toExponential(1);
  }
  if (n < 0.01 && n > 0) return n.toExponential(1);
  if (n < 0.1) return n.toFixed(2);
  return n.toFixed(1).replace('.0', '');
}

export function formatTime(seconds) {
  if (seconds < 60) return `${Math.floor(seconds)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${Math.floor(seconds % 60)}s`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h >= 24) {
    const d = Math.floor(h / 24);
    return `${d}d ${h % 24}h`;
  }
  return `${h}h ${m}m`;
}

// Whole amounts (salvage, prices, memories): no decimals below a thousand.
export function formatAmount(n) {
  if (!Number.isFinite(n)) return formatNumber(n);
  return Math.abs(n) < 1000 ? String(Math.floor(n)) : formatNumber(n);
}

// A share of everything, in percent. Something that works never reads as nothing.
export const formatShare = percent => percent > 0 && percent < 0.05 ? 'under 0.1%' : `${percent.toFixed(1)}%`;
