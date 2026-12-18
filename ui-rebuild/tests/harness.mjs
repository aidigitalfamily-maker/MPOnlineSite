// Shared test harness: static server for the repo root + a browser page wired to the mock Supabase.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import net from 'node:net';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
export const root = path.resolve(here, '..', '..');
const mock = readFileSync(path.join(here, 'fixtures.js'), 'utf8') + '\n' + readFileSync(path.join(here, 'mock-supabase.js'), 'utf8');

const freePort = () => new Promise(r => { const s = net.createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });

export async function start() {
  const port = await freePort();
  const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', root], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 700));
  const exe = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => { try { readFileSync(p); return true; } catch { return false; } });
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  const base = `http://127.0.0.1:${port}/ui-rebuild/`; // new design (backup); the live app is the original root index.html
  return { base, browser, stop: async () => { await browser.close(); srv.kill(); } };
}

// Opens the rebuilt UI as `who` ('owner' | 'worker' | null = signed out). Returns { page, errors }.
export async function open(env, who, { width = 390, height = 844, lang = 'en', url = '' } = {}) {
  const ctx = await env.browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('dialog', d => { page.__dialogs = (page.__dialogs || []).concat(d.message()); d.type() === 'prompt' ? d.accept(page.__promptAnswer || 'Please recount cash') : d.accept(); });
  await page.route('**/supabase-js@2*', r => r.fulfill({ contentType: 'application/javascript', body: mock }));
  await page.addInitScript(([w, l]) => { try { if (w) localStorage.setItem('mockUser', w); else localStorage.removeItem('mockUser'); localStorage.setItem('lang', l); } catch (e) {} }, [who, lang]);
  await page.goto(env.base + url);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(400);
  return { page, ctx, errors };
}
