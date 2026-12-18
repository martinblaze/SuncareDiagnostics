/* Suncare Medical Diagnostics: interaction layer.
   Native scroll (Lenis only smooths the wheel), IntersectionObserver reveals, CSS transitions on one easing curve,
   a small spring simulation for the rubber buttons. No animation framework. */
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const EASE = 'cubic-bezier(.23, 1, .32, 1)';
  let lenis = null;

  /* ------------------------------------------------ opening hours chip */
  function hours() {
    const chip = $('[data-open-status]'); if (!chip) return;
    const lagos = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' }));
    const day = lagos.getDay(), h = lagos.getHours() + lagos.getMinutes() / 60;
    const open = day >= 1 && day <= 6 && h >= 8 && h < 19;
    const label = $('[data-open-label]', chip), sub = $('[data-open-sub]', chip);
    chip.classList.toggle('is-closed', !open);
    if (open) { label.textContent = 'Open now'; sub.textContent = 'closes 7:00 PM'; return; }
    label.textContent = 'Lab closed';
    sub.textContent = (day === 0 || (day === 6 && h >= 19)) ? 'opens Monday 8:00 AM' : (h < 8 ? 'opens today 8:00 AM' : 'opens tomorrow 8:00 AM');
    sub.textContent += ' · calls answered 24/7';
  }

  /* ------------------------------------------------------ reveals */
  function reveals() {
    const els = $$('[data-r]');
    $$('.stage[data-stage]').forEach((s) => s.classList.add('is-in'));
    if (!('IntersectionObserver' in window) || reduce) { els.forEach((e) => e.classList.add('is-in')); return; }
    // A clip-path'd element reports no intersection, so clipped elements are revealed by their parent entering view.
    const owner = new Map();
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { (owner.get(e.target) || []).forEach((t) => t.classList.add('is-in')); if (e.target.hasAttribute('data-r')) e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .05 });
    els.forEach((e) => {
      const t = e.dataset.r === 'clip' && e.parentElement ? e.parentElement : e;
      if (t !== e) owner.set(t, [...(owner.get(t) || []), e]);
      io.observe(t);
    });
  }

  function counters() {
    const els = $$('[data-count]'); if (!els.length) return;
    const run = (el) => {
      const to = +el.dataset.count; if (reduce) { el.textContent = to; return; }
      const t0 = performance.now(), dur = 1700;
      const f = (t) => { const p = clamp((t - t0) / dur, 0, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: .6 });
    els.forEach((e) => io.observe(e));
  }

  /* ------------------------- hero: headline word + stage scene move together */
  function hero() {
    const box = $('[data-swap]'); if (!box) return;
    const stage = $('[data-scenes]');
    const units = $$('.swap__u', box), scenes = stage ? $$('.scene', stage) : [], tks = stage ? $$('.tk', stage) : [];
    if (units.length < 2) return;
    let i = 0, timer;
    const canPlay = !reduce && !(navigator.connection && navigator.connection.saveData);
    const vid = (sc, on) => { const v = sc && $('video', sc); if (!v || !canPlay) return; if (on) { if (!v.src) v.src = v.dataset.src; const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } else v.pause(); };
    const measure = () => units.map((u) => { u.style.position = 'static'; const w = u.getBoundingClientRect().width; u.style.position = 'absolute'; return w; });
    units.forEach((u, k) => { u.style.position = 'absolute'; u.style.left = '0'; u.style.top = '0'; if (k) u.classList.add('is-pre'); });
    let natural = measure();
    const fit = (w, anim) => { box.style.transition = anim ? 'width .64s cubic-bezier(.32,.72,0,1)' : 'none'; box.style.width = w + 'px'; };
    fit(natural[0], false);
    const show = (k) => {
      if (k === i) return;
      const cur = units[i], nxt = units[k];
      nxt.classList.add('is-pre'); void nxt.offsetWidth; nxt.classList.remove('is-pre', 'is-out');
      cur.classList.add('is-out'); fit(natural[k], true);
      setTimeout(() => { cur.classList.remove('is-out'); if (units[i] !== cur) cur.classList.add('is-pre'); }, 740);
      if (scenes[i]) scenes[i].classList.remove('is-on'); if (scenes[k]) scenes[k].classList.add('is-on');
      vid(scenes[i], false); vid(scenes[k], true);
      tks.forEach((t, n) => t.classList.toggle('is-on', n === k));
      i = k;
    };
    const start = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => show((i + 1) % units.length), 4400); };
    tks.forEach((t, n) => t.addEventListener('click', () => { if (n === i) return; show(n); start(); }));
    addEventListener('resize', () => { natural = measure(); fit(natural[i], false); });
    start();
    d.addEventListener('visibilitychange', () => (d.hidden ? clearInterval(timer) : start()));
  }

  /* ----------------------------------------- manifesto: words light up on scroll */
  function manifesto() {
    const el = $('[data-words]'); if (!el) return;
    const units = [];
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = d.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => { if (!t) return; if (/^\s+$/.test(t)) { frag.appendChild(d.createTextNode(' ')); return; } const s = d.createElement('span'); s.className = 'w'; s.textContent = t; units.push(s); frag.appendChild(s); });
        node.replaceChild(frag, n);
      } else if (n.nodeType === 1 && n.classList.contains('inl')) units.push(n);
      else if (n.nodeType === 1) walk(n);
    });
    walk(el); el.classList.add('is-split');
    if (reduce) { units.forEach((u) => u.classList.add('on')); return; }
    let on = false, tick = false;
    const upd = () => { tick = false; const r = el.getBoundingClientRect(); const p = clamp((innerHeight * .82 - r.top) / (r.height + innerHeight * .2), 0, 1); const n = Math.round(p * units.length); units.forEach((u, k) => u.classList.toggle('on', k < n)); };
    new IntersectionObserver((es) => { on = es[0].isIntersecting; if (on) upd(); }, { rootMargin: '10% 0px' }).observe(el);
    addEventListener('scroll', () => { if (on && !tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  }

  /* ---------------------------------------------------- cursor label + peek */
  function cursor() {
    if (!fine || reduce) return;
    root.classList.add('has-cur');
    const c = $('.cur'); const lab = c && $('span', c);
    if (c) {
      let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
      const loop = () => { x += (tx - x) * .22; y += (ty - y) * .22; c.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; raf = requestAnimationFrame(loop); };
      addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; if (!raf) loop(); }, { passive: true });
      const bind = (el, text) => { el.addEventListener('pointerenter', () => { lab.textContent = text; c.classList.add('on'); }); el.addEventListener('pointerleave', () => c.classList.remove('on')); };
      $$('[data-cursor]').forEach((el) => bind(el, el.dataset.cursor)); $$('[data-lb]').forEach((el) => bind(el, 'View'));
    }
  }

  /* --------------------------------------- finder: segmented control */
  function finder() {
    const seg = $('[data-seg]'); if (!seg) return;
    const btns = $$('button', seg), panels = $$('.fp');
    const place = (b) => { seg.style.setProperty('--x', b.offsetLeft + 'px'); seg.style.setProperty('--w', b.offsetWidth + 'px'); };
    const sel = (b) => { btns.forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); }); place(b); panels.forEach((p) => { p.hidden = p.id !== 'fp-' + b.dataset.fp; }); };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => sel(b));
      b.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = btns[(i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length]; n.focus(); sel(n); } });
    });
    const init = () => place($('.is-on', seg) || btns[0]); init(); addEventListener('resize', init);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(init);
  }

  /* ------------------------------------ who cards: arrows + mouse drag */
  function who() {
    const tr = $('[data-track]'); if (!tr) return;
    $$('[data-who]').forEach((b) => b.addEventListener('click', () => { const card = $('.wc', tr); tr.scrollBy({ left: (card ? card.getBoundingClientRect().width + 16 : 400) * (+b.dataset.who), behavior: 'smooth' }); }));
    if (!fine) return;
    let down = false, sx = 0, sl = 0;
    tr.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.target.closest('a,button')) return; down = true; sx = e.clientX; sl = tr.scrollLeft; });
    addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) tr.classList.add('is-drag'); tr.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { down = false; setTimeout(() => tr.classList.remove('is-drag'), 0); });
  }

  /* ---------------------------------------- journey line + parallax */
  function journey() {
    const jr = $('[data-journey]'); if (!jr) return;
    const line = $('.jr__line', jr), steps = $$('.jst', jr); let on = false, tick = false;
    const upd = () => {
      tick = false; const r = jr.getBoundingClientRect(), horiz = innerWidth >= 900;
      const p = horiz ? clamp((innerHeight * .8 - r.top) / 460, 0, 1) : clamp((innerHeight * .7 - r.top) / r.height, 0, 1);
      line.style.setProperty('--p', p.toFixed(3));
      steps.forEach((s, k) => s.classList.toggle('on', reduce || p >= k / steps.length + .02));
    };
    new IntersectionObserver((es) => { on = es[0].isIntersecting; if (on) upd(); }, { rootMargin: '30% 0px' }).observe(jr);
    addEventListener('scroll', () => { if (on && !tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  }
  function parallax() {
    if (reduce) return;
    const els = $$('[data-par]'); if (!els.length) return; let tick = false;
    const upd = () => { tick = false; els.forEach((el) => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) return; el.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - innerHeight / 2) * -.12).toFixed(1) + 'px,0)'; }); };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  }

  /* ----------------------------------- story: sticky stage with swapping sheets */
  function story() {
    const wrap = $('[data-sheets]'); if (!wrap) return;
    const sheets = $$('.sheet', wrap), rows = $$('[data-row]'); if (!rows.length) return;
    const dots = $$('.sheetdots i', wrap);
    const set = (n) => { sheets.forEach((s, k) => { s.classList.toggle('is-on', k === n); s.classList.toggle('is-past', k < n); }); dots.forEach((x, k) => x.classList.toggle('is-on', k === n)); };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) set(rows.indexOf(e.target)); }), { rootMargin: '-34% 0px -34% 0px', threshold: 0 });
    rows.forEach((r) => io.observe(r));
  }

  /* ------------------------------------------- scatter parallax */
  function scatter() {
    const sec = $('.scatter'); if (!sec || reduce) return;
    const items = $$('.sc', sec).map((el) => ({ el, s: +el.dataset.speed || .2 }));
    let on = false, ticking = false;
    const upd = () => {
      ticking = false;
      const r = sec.getBoundingClientRect(), mid = r.top + r.height / 2 - innerHeight / 2;
      items.forEach(({ el, s }) => { el.style.transform = `translate3d(0, ${(-mid * s).toFixed(1)}px, 0)`; });
    };
    new IntersectionObserver((es) => { on = es[0].isIntersecting; if (on) upd(); }, { rootMargin: '20% 0px' }).observe(sec);
    addEventListener('scroll', () => { if (on && !ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
  }

  /* --------------------------------------------------------- nav */
  function nav() {
    const n = $('[data-nav]'); if (!n) return;
    const burger = $('.burger', n), menu = $('#menu');
    const darks = $$('[data-night]');
    let lastY = scrollY, ticking = false, open = false;
    const update = () => {
      ticking = false;
      const y = scrollY, dy = y - lastY;
      n.style.setProperty('--p', clamp(y / 120, 0, 1).toFixed(3));
      n.style.setProperty('--nt', (open ? 0 : Math.max(0, 40 - y)) + 'px');
      if (!open) {
        if (y > 520 && dy > 8) n.classList.add('is-hide'); else if (dy < -6 || y < 520) n.classList.remove('is-hide');
      }
      root.classList.toggle('nav-hidden', n.classList.contains('is-hide'));
      n.classList.toggle('is-night', !open && darks.some((s) => { const r = s.getBoundingClientRect(); return r.top <= 32 && r.bottom > 32; }));
      if (Math.abs(dy) > 8 || dy === 0) lastY = y;
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); update();
    const setOpen = (on) => {
      open = on; n.style.setProperty('--nt', on ? '0px' : Math.max(0, 40 - scrollY) + 'px'); menu.classList.toggle('is-on', on); n.classList.toggle('is-open', on); burger.setAttribute('aria-expanded', on); burger.setAttribute('aria-label', on ? 'Close menu' : 'Menu');
      d.body.classList.toggle('menu-open', on); n.classList.remove('is-hide'); if (lenis) (on ? lenis.stop() : lenis.start()); root.style.overflow = on ? 'hidden' : '';
    };
    if (burger) burger.addEventListener('click', () => setOpen(!open));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) setOpen(false); });
    addEventListener('resize', () => { if (open && innerWidth >= 1040) setOpen(false); });
    $$('a', menu).forEach((a) => a.addEventListener('click', () => open && setOpen(false)));
  }

  /* ------------------------------ rubber buttons: spring + cursor-born fill */
  function rubber() {
    if (!fine || reduce) return;
    $$('[data-magnetic]').forEach((el) => {
      const fill = $('.btn__fill', el), inner = $('.btn__in', el);
      const st = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, raf: 0, hov: false };
      let rect = null;
      const tick = () => {
        st.vx = (st.vx + (st.tx - st.x) * .16) * .78; st.vy = (st.vy + (st.ty - st.y) * .16) * .78;
        st.x += st.vx; st.y += st.vy;
        const stretch = clamp(Math.abs(st.x) / 60, 0, .16);
        el.style.transform = `translate3d(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px, 0) scale(${(1 + stretch).toFixed(3)}, ${(1 - stretch * .45).toFixed(3)})`;
        if (inner) inner.style.transform = `translate3d(${(st.x * .35).toFixed(2)}px, ${(st.y * .45).toFixed(2)}px, 0)`;
        const settled = !st.hov && Math.abs(st.x) < .05 && Math.abs(st.y) < .05 && Math.abs(st.vx) < .05 && Math.abs(st.vy) < .05;
        if (settled) { el.style.transform = ''; if (inner) inner.style.transform = ''; st.raf = 0; return; }
        st.raf = requestAnimationFrame(tick);
      };
      const kick = () => { if (!st.raf) st.raf = requestAnimationFrame(tick); };
      el.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        rect = el.getBoundingClientRect(); st.hov = true; el.classList.add('is-hover');
        if (fill) {
          const x = e.clientX - rect.left, y = e.clientY - rect.top;
          const far = Math.max(Math.hypot(x, y), Math.hypot(rect.width - x, y), Math.hypot(x, rect.height - y), Math.hypot(rect.width - x, rect.height - y));
          fill.style.left = x + 'px'; fill.style.top = y + 'px';
          fill.animate([{ transform: 'scale(0)' }, { transform: `scale(${(far * 2.1) / 10})` }], { duration: 750, easing: EASE, fill: 'forwards' });
        }
        kick();
      });
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        if (!rect) rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) / rect.width, dy = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
        st.tx = dx * 28; st.ty = dy * 20; kick();
      });
      el.addEventListener('pointerleave', (e) => {
        st.hov = false; st.tx = 0; st.ty = 0; el.classList.remove('is-hover'); kick();
        if (fill && rect) {
          fill.style.left = (e.clientX - rect.left) + 'px'; fill.style.top = (e.clientY - rect.top) + 'px';
          const cur = getComputedStyle(fill).transform;
          fill.animate([{ transform: cur === 'none' ? 'scale(0)' : cur }, { transform: 'scale(0)' }], { duration: 520, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'forwards' });
        }
        rect = null;
      });
      addEventListener('scroll', () => { rect = null; }, { passive: true });
    });
    $$('.btn').forEach((b) => { b.addEventListener('focus', () => b.matches(':focus-visible') && b.classList.add('is-hover')); b.addEventListener('blur', () => b.classList.remove('is-hover')); });
  }

  /* -------------------------------------------- accordions + test menu */
  function accordions() {
    const toggle = (btn, item) => { const on = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', on); item.classList.toggle('is-open', on); };
    $$('[data-acc] .acc__q').forEach((b) => b.addEventListener('click', () => toggle(b, b.closest('[data-acc]'))));
    $$('.t .t__q').forEach((b) => b.addEventListener('click', () => toggle(b, b.closest('.t'))));
    const openHash = () => {
      const id = decodeURIComponent(location.hash.slice(1)); const el = id && d.getElementById(id);
      if (el && el.classList.contains('t')) { const b = $('.t__q', el); if (b.getAttribute('aria-expanded') !== 'true') toggle(b, el); }
    };
    openHash(); addEventListener('hashchange', openHash);
  }
  function testMenu() {
    const wrap = $('[data-tests]'); if (!wrap) return;
    const input = $('[data-search]'), items = $$('.t', wrap), groups = $$('.group', wrap), out = $('[data-count-out]'), empty = $('[data-empty]', wrap);
    let cat = 'all';
    const run = () => {
      const q = (input.value || '').trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
      items.forEach((it) => { const ok = (cat === 'all' || it.dataset.cat === cat) && q.every((w) => it.dataset.s.includes(w)); it.hidden = !ok; if (ok) n++; });
      groups.forEach((g) => g.classList.toggle('is-empty', !$$('.t:not([hidden])', g).length));
      out.textContent = n; empty.hidden = n > 0;
    };
    input.addEventListener('input', run);
    $$('.chipbar .chip[data-cat]').forEach((c) => c.addEventListener('click', () => {
      cat = c.dataset.cat; $$('.chipbar .chip').forEach((x) => x.classList.toggle('is-on', x === c)); run();
      if (cat !== 'all') { const g = d.getElementById(cat); if (g) (lenis ? lenis.scrollTo(g, { offset: -170, duration: 1.1 }) : g.scrollIntoView({ behavior: 'smooth' })); }
    }));
  }
  function packageFilter() {
    const list = $('[data-pk-list]'); if (!list) return;
    $$('.chipbar .chip[data-aud]').forEach((c) => c.addEventListener('click', () => {
      $$('.chipbar .chip').forEach((x) => x.classList.toggle('is-on', x === c));
      $$('.pkx', list).forEach((p) => { p.hidden = !(c.dataset.aud === 'all' || p.dataset.aud === c.dataset.aud); });
    }));
  }

  /* ----------------------------------------------- lightbox + forms */
  function lightbox() {
    const items = $$('[data-lb]'); if (!items.length) return;
    const lb = d.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML = '<button class="lb__x" aria-label="Close">&times;</button><button class="lb__p" aria-label="Previous photo">&larr;</button><button class="lb__n" aria-label="Next photo">&rarr;</button><img alt="" hidden><p class="lb__c"></p>';
    d.body.appendChild(lb);
    const img = $('img', lb), cap = $('.lb__c', lb); let i = 0, last = null;
    const show = (n) => { i = (n + items.length) % items.length; img.src = items[i].dataset.lb; img.hidden = false; img.alt = items[i].dataset.alt || ''; cap.textContent = (items[i].dataset.alt || '') + '  ·  ' + (i + 1) + ' / ' + items.length; };
    const open = (n) => { last = d.activeElement; show(n); lb.classList.add('is-on'); if (lenis) lenis.stop(); $('.lb__x', lb).focus(); };
    const close = () => { lb.classList.remove('is-on'); if (lenis) lenis.start(); if (last) last.focus(); };
    items.forEach((b, n) => b.addEventListener('click', () => open(n)));
    $('.lb__x', lb).addEventListener('click', close); $('.lb__n', lb).addEventListener('click', () => show(i + 1)); $('.lb__p', lb).addEventListener('click', () => show(i - 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    addEventListener('keydown', (e) => { if (!lb.classList.contains('is-on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
  }
  function forms() {
    $$('[data-wa-form]').forEach((f) => f.addEventListener('submit', (e) => {
      e.preventDefault(); const lines = [f.dataset.waIntro || 'Hello Suncare Medical Diagnostics,'];
      new FormData(f).forEach((v, k) => { if (String(v).trim()) lines.push(k + ': ' + String(v).trim()); });
      window.open('https://wa.me/2348038260161?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    }));
  }

  /* ------------------------------------------ smooth scroll + page fade */
  function smooth() {
    if (reduce || typeof window.Lenis === 'undefined') return;
    lenis = new Lenis({ lerp: .11, wheelMultiplier: .9, smoothWheel: true });
    window.__lenis = lenis;
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }
  function transitions() {
    d.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin) return;
      if (u.pathname === location.pathname && u.hash) { const t = d.getElementById(u.hash.slice(1)); if (t) { e.preventDefault(); if (lenis) lenis.scrollTo(t, { offset: -90, duration: 1.2 }); else t.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', u.hash); } return; }
      if (!/\.html$|\/$/.test(u.pathname) || reduce) return;
      e.preventDefault(); root.classList.add('is-leaving'); setTimeout(() => { location.href = u.href; }, 220);
    });
    addEventListener('pageshow', (e) => { if (e.persisted) root.classList.remove('is-leaving'); });
  }

  function boot() {
    hours(); smooth(); nav(); rubber(); accordions(); testMenu(); packageFilter(); lightbox(); forms(); reveals(); counters(); story(); scatter(); manifesto(); finder(); who(); journey(); parallax(); cursor(); transitions();
    (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(hero);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})();
