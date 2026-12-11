// Fails if any internal / private string leaks into the site. Usage: node scripts/check-content.mjs <dir> [<dir>...]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

// The patterns are private, so they live in a git-ignored file (one regex per line). Without it there is nothing to check.
const LIST = new URL('./forbidden.local.txt', import.meta.url);
if (!existsSync(LIST)) { console.log('content check: skipped (no local list)'); process.exit(0); }
const FORBIDDEN = readFileSync(LIST, 'utf8').split(/\r?\n/).filter(Boolean).map((p) => new RegExp(p, 'i'));
const TEXT = new Set(['.html', '.js', '.mjs', '.css', '.xml', '.txt', '.json', '.md', '.ts', '.astro', '.svg']);

const hits = [];
const walk = (p) => {
  if (statSync(p).isDirectory()) return readdirSync(p).forEach((f) => f !== 'node_modules' && walk(join(p, f)));
  if (!TEXT.has(extname(p)) || p.endsWith('check-content.mjs') || p.endsWith('forbidden.local.txt')) return;
  readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
    for (const re of FORBIDDEN) if (re.test(line)) hits.push(`${p}:${i + 1}  ${re}  ${line.trim().slice(0, 100)}`);
  });
};
const dirs = process.argv.slice(2);
if (!dirs.length) { console.error('usage: node scripts/check-content.mjs <dir>...'); process.exit(2); }
dirs.forEach(walk);
if (hits.length) { console.error(`FORBIDDEN content (${hits.length}):\n` + hits.join('\n')); process.exit(1); }
console.log('content check: clean');
