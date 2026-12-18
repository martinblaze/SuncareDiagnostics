/* Live bits of the static site, loaded as a module on every public page.
   1. Anonymous page-view counting for the admin Analytics page (no cookies, no IP, no names).
      Skipped when the browser sends Do Not Track or Global Privacy Control, and on local files.
   2. Public prices: fills [data-price-test] / [data-price-pkg] from the prices the admin sets,
      but only once the admin has switched "Show prices on the website" on.
   Talks to Supabase's REST API with plain fetch, so the page does not load the full client library. */
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './lib/config.js';

const H = { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` };
const api = (path, init = {}) => fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...init, headers: { ...H, ...(init.headers || {}) } });

/* ------------------------------------------------------------ page views */
function store(kind, key) {
  try {
    const s = kind === 'local' ? localStorage : sessionStorage;
    let v = s.getItem(key);
    if (!v) { v = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)).slice(0, 36); s.setItem(key, v); }
    return v;
  } catch { return null; }
}

function track() {
  const optedOut = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  const host = location.hostname;
  if (optedOut || location.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1') return;

  // Path relative to the site root, so /SuncareDiagnostics/tests.html and /tests.html both count as /tests.html.
  const root = new URL('../../', import.meta.url).pathname;
  let path = '/' + location.pathname.slice(location.pathname.startsWith(root) ? root.length : 1);
  if (path.endsWith('/index.html')) path = path.slice(0, -10);

  let referrer = null;
  try { const r = document.referrer && new URL(document.referrer); if (r && r.hostname !== host) referrer = r.hostname.replace(/^www\./, '').slice(0, 120); } catch { /* ignore */ }

  const w = Math.min(screen.width, innerWidth);
  const device = w < 700 ? 'mobile' : w < 1100 && matchMedia('(pointer: coarse)').matches ? 'tablet' : 'desktop';

  api('page_views', {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ path: path.slice(0, 200), referrer, device, visitor: store('local', 'smd-vid'), session: store('session', 'smd-sid') }),
  }).catch(() => {});
}

/* --------------------------------------------------------------- prices */
const naira = (n) => '₦' + Number(n).toLocaleString('en-NG');

async function prices() {
  const tEls = document.querySelectorAll('[data-price-test]');
  const pEls = document.querySelectorAll('[data-price-pkg]');
  if (!tEls.length && !pEls.length) return;
  try {
    const flag = await (await api('settings?select=value&key=eq.show_public_prices')).json();
    if (!Array.isArray(flag) || flag[0]?.value !== true) return;
    const [tests, pkgs] = await Promise.all([
      tEls.length ? api('tests?select=slug,price&is_active=eq.true').then((r) => r.json()) : [],
      pEls.length ? api('packages?select=slug,price&is_active=eq.true').then((r) => r.json()) : [],
    ]);
    const fill = (els, rows, attr) => {
      const map = new Map((Array.isArray(rows) ? rows : []).map((r) => [r.slug, r.price]));
      els.forEach((el) => {
        const p = map.get(el.getAttribute(attr));
        if (p == null) return; // no confirmed price: keep it hidden
        el.textContent = naira(p);
        el.hidden = false;
      });
    };
    fill(tEls, tests, 'data-price-test');
    fill(pEls, pkgs, 'data-price-pkg');
    document.documentElement.classList.add('has-prices');
  } catch { /* prices are an enhancement; the page works without them */ }
}

track();
prices();
