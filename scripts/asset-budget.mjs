import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const files = readdirSync('dist/assets').filter(name => /\.(js|css)$/.test(name));
const totals = { javascript: 0, css: 0, gzip: 0 };
for (const name of files) {
  const bytes = readFileSync(`dist/assets/${name}`);
  totals[name.endsWith('.js') ? 'javascript' : 'css'] += bytes.length;
  totals.gzip += gzipSync(bytes).length;
}
// Raised from 450000/30000/150000 for the scenes, sounds, relics and story added
// in the December 2026 polish, then gzip from 180000 for the people
// around the ring, CSS from 36000 for what the counter and the new
// glimmer needed, and JavaScript from 520000 for geodes, charts and wandering. CSS went from 38000 for the building cards. React is a third of it. Everything is authored in code: no image or audio downloads.
const limits = { javascript: 560000, css: 42000, gzip: 200000 };
for (const key of Object.keys(limits)) if (totals[key] > limits[key]) throw new Error(`${key}: ${totals[key]} bytes exceeds ${limits[key]}`);
console.log(`Asset budgets pass: ${JSON.stringify(totals)} bytes`);
