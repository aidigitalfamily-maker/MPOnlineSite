// Contract test (Node only, no dependencies).
// 1. Every hook in the original index.html (the live app) that app.js / i18n.js uses must exist in ui-rebuild/index.html (new design).
// 2. index.html and every other original file must match the last commit before the rebuild (BASE), apart from README.md
//    (updated on request); classic.html must be an exact copy of the original; nothing else new may exist outside ui-rebuild/.
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const ui = path.resolve(here, '..');
const root = path.resolve(ui, '..');
const read = f => readFileSync(path.join(root, f), 'utf8');
const BASE = 'c6c5d22';
const orig = read('index.html'), next = read('ui-rebuild/index.html'), app = read('app.js'), i18n = read('i18n.js');
let fail = 0; const ok = m => console.log('  ✓ ' + m), bad = m => { fail++; console.log('  ✗ ' + m); };

console.log('DOM contract');
const ids = s => new Set([...s.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const origIds = ids(orig), newIds = ids(next);
const used = id => new RegExp(`\\$\\('${id}'\\)|getElementById\\('${id}'\\)|#${id}\\b`).test(app + i18n);
const needIds = [...origIds].filter(used);
const missingIds = needIds.filter(id => !newIds.has(id));
missingIds.length ? bad('missing IDs: ' + missingIds.join(', ')) : ok(`${needIds.length} IDs used by the engine are all present`);

const attrs = (s, a) => new Set([...s.matchAll(new RegExp(`\\s${a}="([^"]*)"`, 'g'))].map(m => m[1]));
for (const a of ['data-wtab', 'data-wpanel', 'data-otab', 'data-opanel', 'data-top', 'data-tool', 'data-filter', 'data-gfilter']) {
  const o = attrs(orig, a), n = attrs(next, a), miss = [...o].filter(v => !n.has(v));
  miss.length ? bad(`${a}: missing ${miss.join(', ')}`) : ok(`${a}: all ${o.size} values present`);
}
// Counts matter for panels (several sections share one data-opanel / data-wpanel value)
for (const a of ['data-opanel', 'data-wpanel']) {
  const count = s => { const c = {}; [...s.matchAll(new RegExp(`\\s${a}="([^"]*)"`, 'g'))].forEach(m => (c[m[1]] = (c[m[1]] || 0) + 1)); return c; };
  const o = count(orig), n = count(next), diff = Object.keys(o).filter(k => o[k] !== n[k]);
  diff.length ? bad(`${a} section counts differ: ${diff.join(', ')}`) : ok(`${a} section counts match`);
}
const cls = (s, c) => (s.match(new RegExp(`class="[^"]*\\b${c}\\b`, 'g')) || []).length;
for (const c of ['tab', 'gtab', 'paste']) cls(orig, c) === cls(next, c) ? ok(`.${c} elements: ${cls(next, c)}`) : bad(`.${c} count differs (${cls(orig, c)} → ${cls(next, c)})`);
const scriptOrderOk = /\.\.\/config\.js[\s\S]*\.\.\/i18n\.js[\s\S]*supabase-js@2[\s\S]*\.\.\/app\.js/.test(next);
scriptOrderOk ? ok('engine scripts load in order: config → i18n → supabase → app') : bad('script order wrong');

// Static text must still match i18n keys so Hindi keeps working.
const keys = new Set([...i18n.matchAll(/'((?:[^'\\]|\\.)+)'\s*:/g)].map(m => m[1].replace(/\\'/g, "'")));
const texts = s => [...s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, '').matchAll(/>([^<>]+)</g)].map(m => m[1].trim()).filter(t => t && /[A-Za-z]/.test(t));
const origTr = new Set(texts(orig).filter(t => keys.has(t)));
const lost = [...origTr].filter(t => !texts(next).includes(t));
const allowed = new Set(['👁 Worker view', '⟳ Refresh']); // split into icon + label; Hindi provided by src/enhancers/i18n-extra.js
const realLost = lost.filter(t => !allowed.has(t));
realLost.length ? bad('translated strings lost: ' + realLost.join(' | ')) : ok(`${origTr.size} translated strings kept (${lost.length} moved to i18n-extra)`);

console.log('Original repository untouched (compared with ' + BASE + ')');
const sh = c => execSync(c, { cwd: root }).toString();
sh(`git show ${BASE}:index.html`) === orig ? ok('index.html (live) is byte-for-byte the original') : bad('index.html differs from the original');
read('classic.html') === orig ? ok('classic.html is an exact copy of the original') : bad('classic.html differs from the original');
const changed = sh(`git diff --name-only ${BASE} -- . ":(exclude)ui-rebuild"`).split('\n').filter(f => f && f !== 'classic.html' && f !== 'README.md'); // README updated on request (18 Dec 2026)
changed.length ? bad('original files changed: ' + changed.join(', ')) : ok('every other original file matches ' + BASE);
const untracked = sh('git ls-files --others --exclude-standard').split('\n').filter(f => f && !f.startsWith('ui-rebuild/') && f !== 'classic.html');
untracked.length ? bad('unexpected new files outside ui-rebuild/: ' + untracked.join(', ')) : ok('no unexpected new files outside ui-rebuild/');

console.log(fail ? `\n${fail} check(s) failed` : '\nAll contract checks passed');
process.exit(fail ? 1 : 0);
