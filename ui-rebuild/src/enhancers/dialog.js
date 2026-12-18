// Turns the engine's bottom sheet (#sheet, used for rent payments) into an accessible modal dialog:
// role=dialog, focus moves in and is trapped, Esc closes (by pressing the engine's own ✕ button),
// and focus returns to the button that opened it. Backdrop click is already handled by the engine.
(function () {
  const sheet = document.getElementById('sheet'); if (!sheet) return;
  let opener = null, open = false;
  const focusables = () => [...sheet.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(e => e.offsetParent !== null);

  document.addEventListener('focusin', e => { if (!open && !sheet.contains(e.target)) opener = e.target; });

  function onOpen() {
    open = true;
    const box = sheet.querySelector('.sheetbox');
    if (box) {
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
      const title = box.querySelector('.toolbar b');
      if (title) { title.id = title.id || 'sheetTitle'; box.setAttribute('aria-labelledby', title.id); }
      const x = box.querySelector('[data-sh="x"]'); if (x) x.setAttribute('aria-label', window.T2 ? window.T2('Close') : 'Close');
    }
    document.documentElement.classList.add('sheet-open');
    requestAnimationFrame(() => { const f = focusables(); (f.find(e => e.matches('input,select,textarea')) || f[0] || box)?.focus({ preventScroll: true }); });
  }
  function onClose() {
    open = false;
    document.documentElement.classList.remove('sheet-open');
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
  }

  new MutationObserver(() => {
    const visible = !sheet.classList.contains('hidden') && sheet.children.length > 0;
    if (visible && !open) onOpen();
    else if (!visible && open) onClose();
    else if (visible && open) { const box = sheet.querySelector('.sheetbox'); if (box && !box.getAttribute('role')) onOpen(); }
  }).observe(sheet, { attributes: true, attributeFilter: ['class'], childList: true });

  sheet.addEventListener('keydown', e => {
    if (!open) return;
    if (e.key === 'Escape') { const x = sheet.querySelector('[data-sh="x"]'); if (x) { e.preventDefault(); x.click(); } return; }
    if (e.key === 'Tab') {
      const f = focusables(); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
