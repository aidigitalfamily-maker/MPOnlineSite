// Hindi for the few strings that exist only in the rebuilt shell.
// Works like ../i18n.js (exact text-node match) and only runs when Hindi is chosen.
// It never changes ../i18n.js; it adds a second, small dictionary next to it.
(function () {
  if (window.LANG !== 'hi') return;
  const D = {
    'Worker view': 'कर्मचारी स्क्रीन',
    'Refresh': 'रीफ़्रेश',
    'Skip to content': 'सीधे सामग्री पर जाएँ',
    'You are offline. Changes will not be saved until the connection is back.': 'आप ऑफ़लाइन हैं। कनेक्शन वापस आने तक बदलाव सेव नहीं होंगे।',
    'Close': 'बंद करें',
    'Shop ledger': 'दुकान का हिसाब',
    'General': 'सामान्य'
  };
  const tr = root => {
    if (!root) return;
    if (root.nodeType === 3) { const t = root.nodeValue.trim(); if (t && D[t]) root.nodeValue = root.nodeValue.replace(t, D[t]); return; }
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (t && D[t]) n.nodeValue = n.nodeValue.replace(t, D[t]); }
    root.querySelectorAll('[aria-label],[title]').forEach(e => {
      ['aria-label', 'title'].forEach(a => { const v = e.getAttribute(a); if (v && D[v]) e.setAttribute(a, D[v]); });
    });
  };
  window.T2 = s => D[s] || (window.T ? window.T(s) : s);
  tr(document.body);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(tr))).observe(document.body, { childList: true, subtree: true });
})();
