/* Show / hide password: adds an eye button inside every password field on the page.
   Include with <script src="../assets/js/lib/password-toggle.js" defer></script>.
   Fields added later (e.g. in a modal) are picked up too. */
(function () {
  var EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-2.9 3.9M6.6 6.6A17.3 17.3 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M3 3l18 18"/></svg>';
  var n = 0;

  function enhance(input) {
    if (input.dataset.pwToggle) return;
    input.dataset.pwToggle = '1';
    if (!input.id) input.id = 'pw-field-' + (++n);

    var wrap = document.createElement('span');
    wrap.className = 'pw-wrap';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pw-toggle';
    btn.setAttribute('aria-controls', input.id);
    wrap.appendChild(btn);

    function set(show) {
      input.type = show ? 'text' : 'password';
      btn.innerHTML = show ? EYE_OFF : EYE;
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      btn.setAttribute('aria-pressed', show ? 'true' : 'false');
      btn.title = show ? 'Hide password' : 'Show password';
    }
    set(false);

    btn.addEventListener('mousedown', function (e) { e.preventDefault(); }); // keep focus and caret in the field
    btn.addEventListener('click', function () {
      var start = input.selectionStart, end = input.selectionEnd;
      set(input.type === 'password');
      if (document.activeElement === input && start != null) { try { input.setSelectionRange(start, end); } catch (e) { /* ignore */ } }
    });
    // Never submit a visible password: hide it again when the form is sent.
    if (input.form) input.form.addEventListener('submit', function () { set(false); });
  }

  function scan(root) { (root.querySelectorAll ? root : document).querySelectorAll('input[type="password"]:not([data-pw-toggle])').forEach(enhance); }

  function start() {
    scan(document);
    new MutationObserver(function (list) {
      list.forEach(function (m) { m.addedNodes.forEach(function (node) { if (node.nodeType === 1) { if (node.matches && node.matches('input[type="password"]')) enhance(node); else scan(node); } }); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
