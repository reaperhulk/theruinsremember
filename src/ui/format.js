// Shared number formatting for the UI
// Handles numbers up to 10^33+ with short suffixes
// Thresholds use 999.95*10^N instead of 10^(N+3) to prevent toFixed(1)
// rounding up to "1000.0" at tier boundaries (e.g., 999.96 → "1000.0" vs "1.0K")

let scientific = false;
export function setScientific(on) { scientific = !!on; }

export function formatNumber(n) {
  if (n !== n) return '0'; // NaN guard
  if (n === 0) return '0';
  if (!isFinite(n)) return 'Infinity';
  if (n < 0) return '-' + formatNumber(-n);
  if (scientific && n >= 999.95e3) return n.toExponential(2).replace('e+', 'e');
  if (n >= 999.95e60) return n.toExponential(1);              // beyond vigintillion, use scientific
  if (n >= 999.95e57) return (n / 1e60).toFixed(1) + 'Vg';   // vigintillion
  if (n >= 999.95e54) return (n / 1e57).toFixed(1) + 'Od';   // octodecillion
  if (n >= 999.95e51) return (n / 1e54).toFixed(1) + 'Sd';   // septendecillion
  if (n >= 999.95e48) return (n / 1e51).toFixed(1) + 'Sxd';  // sexdecillion
  if (n >= 999.95e45) return (n / 1e48).toFixed(1) + 'Qid';  // quindecillion
  if (n >= 999.95e42) return (n / 1e45).toFixed(1) + 'Qad';  // quattuordecillion
  if (n >= 999.95e39) return (n / 1e42).toFixed(1) + 'Td';   // tredecillion
  if (n >= 999.95e36) return (n / 1e39).toFixed(1) + 'Dd';   // duodecillion
  if (n >= 999.95e33) return (n / 1e36).toFixed(1) + 'Ud';   // undecillion
  if (n >= 999.95e30) return (n / 1e33).toFixed(1) + 'D';    // decillion
  if (n >= 999.95e27) return (n / 1e30).toFixed(1) + 'N';    // nonillion
  if (n >= 999.95e24) return (n / 1e27).toFixed(1) + 'O';    // octillion
  if (n >= 999.95e21) return (n / 1e24).toFixed(1) + 'Sp';   // septillion
  if (n >= 999.95e18) return (n / 1e21).toFixed(1) + 'Sx';   // sextillion
  if (n >= 999.95e15) return (n / 1e18).toFixed(1) + 'Qi';   // quintillion
  if (n >= 999.95e12) return (n / 1e15).toFixed(1) + 'Qa';   // quadrillion
  if (n >= 999.95e9) return (n / 1e12).toFixed(1) + 'T';
  if (n >= 999.95e6) return (n / 1e9).toFixed(1) + 'B';
  if (n >= 999.95e3) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 999.95) return (n / 1e3).toFixed(1) + 'K';
  if (n < 0.01 && n > 0) return n.toExponential(1);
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
