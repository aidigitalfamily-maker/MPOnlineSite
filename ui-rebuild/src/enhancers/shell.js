// Small shell behaviours: app-bar shadow once the page scrolls, offline notice,
// and a "busy" look on buttons the engine disables while it saves.
(function () {
  const top = document.querySelector('.top');
  const onScroll = () => top && top.classList.toggle('scrolled', window.scrollY > 4);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const off = document.getElementById('offline');
  const net = () => off && off.classList.toggle('hidden', navigator.onLine !== false);
  window.addEventListener('online', net); window.addEventListener('offline', net); net();

  // The engine sets button.disabled=true while saving; show it as busy (aria-busy) so the wait is visible.
  new MutationObserver(ms => ms.forEach(m => {
    const b = m.target; if (b.tagName !== 'BUTTON') return;
    if (b.id === 'bk_delete' || b.id === 'wcalNext' || b.id === 'calNext') return; // disabled as a rule, not as a wait
    b.disabled ? b.setAttribute('aria-busy', 'true') : b.removeAttribute('aria-busy');
  })).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['disabled'] });

  // Owner: moving between bottom-bar sections puts keyboard/screen-reader focus at the top of the new content.
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-top]');
    if (!b || e.detail !== 0) return; // only for keyboard activation (mouse/touch clicks have detail ≥ 1)
    const main = document.getElementById('main'); if (main) setTimeout(() => main.focus({ preventScroll: true }), 0);
  });
})();
