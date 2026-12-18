/* Responsive tables
 * Copies each column heading onto its cells as data-label, so that on
 * phones app.css can show every row as a stacked "label: value" block
 * instead of a squeezed table. Rows are re-rendered by page scripts,
 * so a MutationObserver keeps the labels current.
 */
(function () {
  function label(table) {
    const heads = [...table.querySelectorAll('thead th')].map((th) => th.textContent.trim());
    if (!heads.length) return;
    table.classList.add('t-stack');
    table.querySelectorAll('tbody tr').forEach((tr) => {
      let col = 0;
      [...tr.children].forEach((td) => {
        const span = +td.getAttribute('colspan') || 1;
        if (span > 1) td.setAttribute('data-wide', '');
        else if (td.getAttribute('data-label') !== heads[col]) td.setAttribute('data-label', heads[col] || '');
        col += span;
      });
    });
  }

  function scan(root) {
    (root.querySelectorAll ? root : document).querySelectorAll('.table-wrap table').forEach(label);
  }

  let queued = false;
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; scan(document); });
  }

  function start() {
    scan(document);
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'childList' && (m.target.closest?.('.table-wrap') || [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches('.table-wrap, table, tbody, tr') || n.querySelector?.('.table-wrap'))))) { queue(); return; }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
