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
// glimmer needed, and JavaScript from 520000 for geodes, charts and wandering. CSS went from 38000 for the building cards,
// and JavaScript from 560000 and gzip from 200000 for the second passers-by.
// JavaScript from 600000 and gzip from 215000 for the crossroads, the animals, the
// standing stones, the festivals and eighty more lines for the ticker, then from 620000,
// and CSS from 42000, for telling a dig from a click meant for something else.
// JavaScript from 626000 and gzip from 226000 for a relic on show, handing the game from
// one tab to another, and surviving being translated.
// React is a third of it. Everything is authored in code: no image or audio downloads.
const limits = { javascript: 632000, css: 43000, gzip: 229000 };
for (const key of Object.keys(limits)) if (totals[key] > limits[key]) throw new Error(`${key}: ${totals[key]} bytes exceeds ${limits[key]}`);
console.log(`Asset budgets pass: ${JSON.stringify(totals)} bytes`);
