// Browser tests: the rebuilt UI running the ORIGINAL ../app.js engine on mock Supabase data.
// Run: npm run test:ui   (screenshots are written to test-results/)
import { readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { start, open, root } from './harness.mjs';

const OUT = path.join(root, 'ui-rebuild', 'test-results'); mkdirSync(OUT, { recursive: true });
const AXE = readFileSync(path.join(root, 'ui-rebuild', 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');
const results = []; let current = '';
const check = (cond, msg) => { results.push({ test: current, ok: !!cond, msg }); if (!cond) console.log('    ✗ ' + msg); };
const shot = (page, name, full = true) => page.screenshot({ path: path.join(OUT, name + '.png'), fullPage: full });
const visible = (page, sel) => page.locator(sel).first().isVisible();
const text = (page, sel) => page.locator(sel).first().innerText();
const wait = (page, ms = 350) => page.waitForTimeout(ms);
async function axe(page, label, axeLog) {
  await page.addScriptTag({ content: AXE });
  const r = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, sample: v.nodes.slice(0, 2).map(n => n.target.join(' ')) })));
  axeLog.push({ label, violations: r });
  return r;
}

const env = await start();
const axeLog = [];
const T = async (name, fn) => {
  current = name; console.log('• ' + name);
  try { await fn(); } catch (e) { check(false, 'threw: ' + e.message.split('\n')[0]); }
};

try {
  // ---------------------------------------------------------------- Sign in
  await T('Sign in: errors, success, Enter key submits', async () => {
    const { page, errors, ctx } = await open(env, null);
    check(await visible(page, '#login'), 'login visible when signed out');
    check(await page.locator('label[for=email]').count() === 1, 'email label linked to input');
    await shot(page, '01-login-mobile', false);
    await page.fill('#email', 'worker@test'); await page.fill('#password', 'wrong');
    await page.click('#signIn'); await wait(page);
    check((await text(page, '#loginMsg')).includes('Invalid'), 'wrong password shows message');
    await page.fill('#password', 'test'); await page.press('#password', 'Enter'); await wait(page, 900);
    check(await visible(page, '#workerView'), 'Enter in password signs in → worker view');
    check(!(await visible(page, '#login')), 'login hidden after sign-in');
    const a = await axe(page, 'worker after login', axeLog);
    check(errors.length === 0, 'no console/page errors ' + errors.join(' | '));
    await ctx.close();
  });

  // ---------------------------------------------------------------- Worker
  await T('Worker: tabs, live total, validation, submit', async () => {
    const { page, errors, ctx } = await open(env, 'worker');
    check(await page.getAttribute('[data-wtab=today]', 'aria-pressed') === 'true', 'Today tab marked pressed');
    check(await visible(page, '#entryPanel'), 'entry form visible (no entry today yet)');
    check(await visible(page, '#startInfo'), 'start-of-day comparison shown');
    await page.click('#submitEntry'); await wait(page);
    check((await text(page, '#formMsg')).includes('Enter at least one balance'), 'empty submit → "Enter at least one balance."');
    await page.fill('#sbi', '10000'); await page.fill('#mp_online', '4000'); await page.fill('#fino', '3000'); await page.fill('#cash', '5600.5');
    check((await text(page, '#total')).replace(/\s/g, '') === '₹22,600.5', 'live total = ₹22,600.5 (got ' + await text(page, '#total') + ')');
    check((await text(page, '#todayChange')).length > 0, 'change since start of day shown');
    await page.fill('#sbi_tx', 'line 1\nline 2'); await wait(page, 200);
    check(await page.$eval('#sbi_tx', e => e.classList.contains('filled')), 'paste box grows when filled');
    await shot(page, '02-worker-entry-mobile');
    const a = await axe(page, 'worker entry form', axeLog);
    await page.click('#submitEntry'); await wait(page, 900);
    check(await visible(page, '#todayDone'), 'after submit: "Today\'s entry is submitted" view');
    check((await text(page, '#todayDone')).includes("Today's entry is submitted"), 'submitted heading text');
    const ins = await page.evaluate(() => window.__SB_LOG__.filter(x => x.table === 'daily_entries' && x.op === 'insert').map(x => x.payload[0]));
    check(ins.length === 1 && ins[0].total_balance === 22600.5 && ins[0].status === 'submitted', 'insert payload correct (total 22600.5, submitted)');
    check(errors.length === 0, 'no console/page errors ' + errors.join(' | '));
    await ctx.close();
  });

  await T('Worker: My entries calendar + correction flow', async () => {
    const { page, errors, ctx } = await open(env, 'worker');
    await page.click('[data-wtab=mine]'); await wait(page);
    check(await page.getAttribute('[data-wtab=mine]', 'aria-pressed') === 'true', 'My entries tab pressed');
    check(await page.locator('#wcal .cday').count() >= 28, 'calendar days rendered');
    const day = page.locator('#wcal .cday[data-id]').first();
    check(await day.getAttribute('role') === 'button' && await day.getAttribute('tabindex') === '0', 'calendar day is a keyboard button');
    check(await page.locator('#bCorr:not(.hidden)').count() === 1, 'correction badge shown');
    await shot(page, '03-worker-mine-mobile');
    await page.locator('#myEntries button', { hasText: 'Edit and resubmit' }).first().click(); await wait(page, 600);
    check(await visible(page, '#correctionNote'), 'owner remark shown on the form');
    check((await text(page, '#formTitle')).includes('Correct and resubmit'), 'form title switches to correction');
    check(errors.length === 0, 'no console/page errors ' + errors.join(' | '));
    await ctx.close();
  });

  await T('Worker: Money tab add record + validation', async () => {
    const { page, errors, ctx } = await open(env, 'worker');
    await page.click('[data-wtab=lent]'); await wait(page);
    check(await page.locator('#wSummary .tile').count() === 3, 'three summary tiles');
    await page.click('#wForm [data-a=add]'); await wait(page);
    check((await text(page, '#wForm [data-a=msg]')).includes('Enter the person'), 'validation message');
    await page.click('#wForm .kinds button >> nth=3'); await wait(page, 150);
    check(await page.getAttribute('#wForm .kinds button >> nth=3', 'aria-pressed') === 'true', 'kind choice reflected in aria-pressed');
    await page.fill('#wForm [data-k=name]', 'Ravi'); await page.fill('#wForm [data-k=amount]', '700');
    await page.click('#wForm [data-a=add]'); await wait(page, 700);
    check((await text(page, '#myGiven')).includes('Ravi'), 'new record listed');
    await shot(page, '04-worker-money-mobile');
    await axe(page, 'worker money', axeLog);
    check(errors.length === 0, 'no console/page errors ' + errors.join(' | '));
    await ctx.close();
  });

  // ---------------------------------------------------------------- Owner
  await T('Owner: every navigation item shows its screen', async () => {
    const { page, errors, ctx } = await open(env, 'owner', { width: 390 });
    const nav = async (sel, panelSel, label) => { await page.click(sel); await wait(page, 500); check(await visible(page, panelSel), `${label} → ${panelSel} visible`); };
    await nav('[data-top=today]', '#home .kpis, #home .gcard', 'Today');
    check(await page.getAttribute('[data-top=today]', 'aria-current') === 'page', 'bottom bar marks current page');
    await shot(page, '05-owner-today-mobile');
    await axe(page, 'owner today', axeLog);
    await nav('[data-top=shop]', '#review', 'Business');
    check(await visible(page, '#subShop') && await visible(page, '#subBiz'), 'business sub-navigation visible');
    await shot(page, '06-owner-entries-mobile');
    await axe(page, 'owner daily entries + review', axeLog);
    await nav('[data-otab=dash]', '#dash .split', 'Dashboard');
    check(await page.getAttribute('[data-otab=dash]', 'aria-pressed') === 'true', 'sub-tab pressed state');
    await shot(page, '07-owner-dashboard-mobile');
    await axe(page, 'owner dashboard', axeLog);
    await nav('[data-otab=given]', '#gSummary .tile', 'Money in / out');
    await nav('[data-otab=expenses]', '#x_list table', 'Expenses');
    await nav('[data-otab=float]', '#float .fstat', '₹10k float');
    await shot(page, '08-owner-float-mobile');
    await page.click('#subBiz button >> nth=1'); await wait(page, 500);
    check(await visible(page, '#other'), 'small business screen');
    await nav('[data-top=rent]', '#rent .rp', 'Rent');
    await shot(page, '09-owner-rent-mobile');
    await nav('[data-top=grow]', '#growth .gcard', 'Grow');
    await nav('[data-otab=gideas]', '#growth', 'Ideas');
    await nav('[data-otab=gplan]', '#plan', 'Plan');
    await shot(page, '10-owner-plan-mobile');
    await nav('[data-top=more]', '#bk_summary .tile', 'Settings / backup');
    check(await page.$eval('#bk_delete', b => b.disabled), 'delete stays disabled before backup + DELETE');
    await shot(page, '11-owner-settings-mobile');
    await axe(page, 'owner settings', axeLog);
    check(errors.length === 0, 'no console/page errors ' + errors.join(' | '));
    await ctx.close();
  });

  await T('Owner: review → approve, request correction, filters', async () => {
    const { page, errors, ctx } = await open(env, 'owner', { width: 1280, height: 900 });
    await page.click('[data-top=shop]'); await wait(page, 600);
    await page.locator('#rvActions button', { hasText: 'Approve & lock' }).click(); await wait(page, 700);
    let up = await page.evaluate(() => window.__SB_LOG__.filter(x => x.table === 'daily_entries' && x.op === 'update').map(x => x.payload.status));
    check(up.includes('approved'), 'approve sends status=approved');
    await page.locator('#rvActions button', { hasText: /correction/ }).first().click();
    await wait(page, 700);
    up = await page.evaluate(() => window.__SB_LOG__.filter(x => x.table === 'daily_entries' && x.op === 'update').map(x => x.payload.status));
    check(up.includes('correction_required'), 'request correction (prompt answered) sends correction_required');
    await page.click('[data-filter=approved]'); await wait(page, 500);
    check(await page.getAttribute('[data-filter=approved]', 'aria-pressed') === 'true', 'filter chip pressed');
    check(await page.locator('#ownerEntries .pill.approved').count() > 0 && await page.locator('#ownerEntries .pill.submitted').count() === 0, 'filter shows only approved');
    await shot(page, '12-owner-entries-desktop');
    check(errors.length === 0, 'no console/page errors ' + errors.join(' | '));
    await ctx.close();
  });

  await T('Owner: expenses validation + add', async () => {
    const { page, errors, ctx } = await open(env, 'owner', { width: 1280 });
    await page.click('[data-top=shop]'); await page.click('[data-otab=expenses]'); await wait(page);
    await page.click('#x_add'); await wait(page);
    check((await text(page, '#x_msg')).includes('Enter an amount above 0'), 'empty amount rejected');
    await page.fill('#x_amount', '450'); await page.selectOption('#x_cat', 'Electricity'); await page.click('#x_add'); await wait(page, 700);
    check((await text(page, '#x_list')).includes('Electricity'), 'expense listed');
    check(errors.length === 0, 'no console/page errors ' + errors.join(' | '));
    await ctx.close();
  });

  await T('Owner: rent sheet is an accessible dialog (focus, Esc, return focus)', async () => {
    const { page, errors, ctx } = await open(env, 'owner', { width: 390 });
    await page.click('[data-top=rent]'); await wait(page, 500);
    const btn = page.locator('#rent .rp').last(); await btn.focus(); await page.keyboard.press('Enter'); await wait(page, 500);
    check(await visible(page, '#sheet .sheetbox'), 'sheet opens');
    check(await page.getAttribute('#sheet .sheetbox', 'role') === 'dialog' && await page.getAttribute('#sheet .sheetbox', 'aria-modal') === 'true', 'role=dialog aria-modal');
    check(await page.evaluate(() => document.getElementById('sheet').contains(document.activeElement)), 'focus moved into dialog');
    await shot(page, '13-owner-rent-sheet-mobile', false);
    await axe(page, 'rent dialog', axeLog);
    await page.keyboard.press('Escape'); await wait(page, 400);
    check(!(await visible(page, '#sheet')), 'Esc closes the sheet');
    check(await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('rp')), 'focus returns to the month button');
    check(errors.length === 0, 'no console/page errors ' + errors.join(' | '));
    await ctx.close();
  });

  await T('Owner: worker preview (peek) is read-only and returns', async () => {
    const { page, errors, ctx } = await open(env, 'owner', { width: 1280 });
    await page.click('[data-top=more]'); await page.click('[data-tool=peek]'); await wait(page, 800);
    check(await page.evaluate(() => document.body.classList.contains('peek')), 'body.peek set');
    check(await visible(page, '#peekBar') && await visible(page, '#workerView'), 'preview banner + worker screen');
    check(await page.$eval('#sbi', e => getComputedStyle(e).pointerEvents) === 'none', 'inputs are not editable in preview');
    await shot(page, '14-owner-peek-desktop', false);
    await page.click('#peekExit'); await wait(page, 600);
    check(await visible(page, '#ownerView') && !(await visible(page, '#peekBar')), 'back to owner');
    check(errors.length === 0, 'no console/page errors ' + errors.join(' | '));
    await ctx.close();
  });

  await T('Hindi: original + rebuilt strings translated', async () => {
    const { page, errors, ctx } = await open(env, null, { lang: 'hi' });
    check((await text(page, '#loginTitle')).includes('साइन इन'), 'Sign in heading in Hindi');
    check((await page.locator('.skip').textContent()).includes('सीधे'), 'new "Skip to content" string in Hindi');
    check(await page.getAttribute('html', 'lang') === 'hi', 'html lang=hi');
    await ctx.close();
    const w = await open(env, 'worker', { lang: 'hi' });
    check((await w.page.locator('[data-wtab=today]').innerText()).includes('आज'), 'worker tab label in Hindi');
    await shot(w.page, '15-worker-hindi-mobile', false);
    check(w.errors.length === 0, 'no console/page errors ' + w.errors.join(' | '));
    await w.ctx.close();
  });

  await T('Responsive: no sideways scrolling; bottom bar ↔ side rail', async () => {
    for (const [w, h] of [[360, 740], [768, 1024], [1280, 860]]) {
      for (const who of ['owner', 'worker']) {
        const { page, ctx } = await open(env, who, { width: w, height: h });
        const screens = who === 'owner' ? ['[data-top=today]', '[data-top=shop]', '[data-otab=dash]', '[data-otab=float]', '[data-top=rent]', '[data-top=grow]'] : ['[data-wtab=today]', '[data-wtab=mine]', '[data-wtab=lent]'];
        for (const s of screens) {
          await page.click(s); await wait(page, 400);
          const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          check(over <= 1, `${who} ${w}px ${s}: page overflow ${over}px`);
        }
        if (who === 'owner') {
          const box = await page.locator('#bottombar').boundingBox();
          check(w >= 900 ? (box.x === 0 && box.width < 260 && box.height > 500) : (box.y > h - 100 && box.width >= w - 1), `${w}px: owner nav is ${w >= 900 ? 'left rail' : 'bottom bar'}`);
          await page.click('[data-top=today]'); await wait(page, 300);
          await shot(page, `16-owner-${w}`, false);
        } else await shot(page, `16-worker-${w}`, false);
        const tgt = await page.evaluate(() => [...document.querySelectorAll('button:not([disabled])')].filter(b => b.offsetParent && b.getBoundingClientRect().height < 34 && !b.closest('.calgrid')).map(b => b.textContent.trim().slice(0, 20)));
        check(tgt.length === 0, `${who} ${w}px: buttons under 34px tall: ${tgt.slice(0, 6).join(', ')}`);
        await ctx.close();
      }
    }
  });
} finally {
  await env.stop();
}

// ---------------------------------------------------------------- Report
const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
const serious = axeLog.flatMap(a => a.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${a.label}: ${v.id} (${v.impact}, ${v.n}) ${v.sample.join(' ; ')}`));
const minor = axeLog.flatMap(a => a.violations.filter(v => !(v.impact === 'serious' || v.impact === 'critical')).map(v => `${a.label}: ${v.id} (${v.impact}, ${v.n})`));
console.log(`axe-core (WCAG 2.1 A/AA) on ${axeLog.length} screens: ${serious.length} serious/critical, ${minor.length} moderate/minor`);
serious.forEach(s => console.log('  ! ' + s)); minor.forEach(s => console.log('  - ' + s));
process.exit(failed.length || serious.length ? 1 : 0);
