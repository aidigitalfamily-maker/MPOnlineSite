// Accessibility layer for markup the original engine (../app.js) renders.
// Reads the DOM only: it never calls Supabase, never changes data, never replaces engine handlers.
(function () {
  const doc = document;

  /* 1. Tab bars: the engine marks the current item with .active (or .on); mirror it into ARIA. */
  const TABLISTS = ['.wtabs', '#subShop', '#subGrow', '#bottombar', '#subBiz'];
  function syncTabs() {
    TABLISTS.forEach(sel => {
      const list = doc.querySelector(sel); if (!list) return;
      const items = list.querySelectorAll(':scope > button');
      items.forEach(b => {
        const on = b.classList.contains('active') || b.classList.contains('on');
        if (sel === '#bottombar') { on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); }
        else { b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
      });
    });
    // Filter chips (.tabs .tab) – toggle buttons
    doc.querySelectorAll('.tabs .tab, .kinds button, .mrchips button, .seg button').forEach(b => {
      b.setAttribute('aria-pressed', (b.classList.contains('active') || b.classList.contains('on')) ? 'true' : 'false');
    });
  }

  /* 2. Clickable <div>s rendered by the engine (cards, KPI rows, calendar days) → keyboard buttons. */
  const CLICKABLE = '.kpi, .kbox, .biz, .cday[data-id], .cday[data-off]';
  function makeKeyboardable(root) {
    (root.querySelectorAll ? root : doc).querySelectorAll(CLICKABLE).forEach(el => {
      if (el.dataset.kb) return; el.dataset.kb = '1';
      el.setAttribute('role', 'button'); el.tabIndex = 0;
      if (el.classList.contains('cday')) {
        // The visible text (day + status) stays the accessible name; the month is added for screen readers only.
        const title = doc.getElementById('calTitle')?.textContent || doc.getElementById('wcalTitle')?.textContent || '';
        if (title) { const s = doc.createElement('span'); s.className = 'sr-only'; s.textContent = ', ' + title; el.appendChild(s); }
      }
    });
  }
  doc.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches(CLICKABLE)) { e.preventDefault(); e.target.click(); }
  });

  /* 3. Engine-built form fields: link <label> to its control (id-less inputs get aria-label). */
  let uid = 0;
  function labelFields(root) {
    (root.querySelectorAll ? root : doc).querySelectorAll('.field').forEach(f => {
      const lab = f.querySelector(':scope > label'), ctl = f.querySelector(':scope > input, :scope > select, :scope > textarea');
      if (!lab || !ctl || ctl.dataset.lbl) return; ctl.dataset.lbl = '1';
      if (!ctl.id) ctl.id = 'fx' + (++uid);
      if (!lab.htmlFor) lab.htmlFor = ctl.id;
    });
    // Selects / textareas the engine places without a label (e.g. review picker, AI paste boxes)
    const named = { rvPick: 'Choose a day to review', rvPer: 'Report period', rvAiTxt: 'AI answer', mpText: 'AI plan answer' };
    Object.keys(named).forEach(id => { const el = doc.getElementById(id); if (el && !el.getAttribute('aria-label')) el.setAttribute('aria-label', window.T ? window.T(named[id]) : named[id]); });
  }

  /* 4. Status messages written by the engine → announced politely. */
  function liveRegions(root) {
    (root.querySelectorAll ? root : doc).querySelectorAll('p.muted[data-a="msg"], p[data-m], #rvMsg, #rvAiMsg, #mpMsg, #gMsg, #pMsg').forEach(p => {
      if (!p.hasAttribute('aria-live')) { p.setAttribute('role', 'status'); p.setAttribute('aria-live', 'polite'); }
    });
  }

  /* 5. Badges: give screen readers context ("3 waiting"). */
  function badges() {
    doc.querySelectorAll('.badge').forEach(b => {
      const n = b.textContent.trim();
      if (!b.classList.contains('hidden') && n) b.setAttribute('aria-label', n + ' ' + (window.LANG === 'hi' ? 'बाकी' : 'waiting'));
    });
  }

  /* 6. Decorative emoji in static headings are read aloud by screen readers – hide them. */
  function quietEmoji(root) {
    (root.querySelectorAll ? root : doc).querySelectorAll('.bottombar b, .todo .ic, .chev').forEach(e => e.setAttribute('aria-hidden', 'true'));
  }

  /* 7. Tables in scroll boxes can be scrolled with the keyboard. */
  function scrollers(root) {
    (root.querySelectorAll ? root : doc).querySelectorAll('.scrollbox').forEach(s => {
      if (!s.hasAttribute('tabindex')) { s.tabIndex = 0; s.setAttribute('role', 'region'); s.setAttribute('aria-label', window.T ? window.T('All days') : 'Table'); }
    });
  }

  function run(root) { syncTabs(); makeKeyboardable(root); labelFields(root); liveRegions(root); badges(); quietEmoji(root); scrollers(root); }
  run(doc);

  let queued = false;
  new MutationObserver(() => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; run(doc); });
  }).observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });

  window.__a11y = { run };
})();
