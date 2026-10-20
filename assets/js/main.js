/* ==========================================================================
   SUNCARE MEDICAL DIAGNOSTICS: interaction + motion
   Libraries (vendored): GSAP + ScrollTrigger, Lenis.
   The site is fully readable without any of this running.
   ========================================================================== */
(() => {
  'use strict';

  const doc = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  const motion = hasGSAP && !reduce;

  const curtain = $('.curtain');
  const nav = $('#nav');
  let lenis = null;

  /* ------------------------------------------------------------------ utils */
  const curveH = () => Math.min(innerWidth * 0.12, 200);
  let refreshT;
  const refreshSoon = (ms = 700) => {
    if (!hasGSAP) return;
    clearTimeout(refreshT);
    refreshT = setTimeout(() => ScrollTrigger.refresh(), ms);
  };
  const scrollToTarget = (target, opts = {}) => {
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 4), ...opts });
    } else if (typeof target === 'number') {
      scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
    } else if (target) {
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  };

  /* ------------------------------------------------------------ common bits */
  function initCommon() {
    $$('[data-year]').forEach((e) => (e.textContent = new Date().getFullYear()));

    // WhatsApp links: add a default message when none was provided
    const defMsg = "Hello Suncare Medical Diagnostics, I'd like to make an enquiry.";
    $$('a[data-wa]').forEach((a) => {
      if (!/[?&]text=/.test(a.href)) a.href += (a.href.includes('?') ? '&' : '?') + 'text=' + encodeURIComponent(defMsg);
    });

    // Live clock (Lagos time). The lab is always open, so this is just a human touch.
    const t = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit', hour12: false });
    const d = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Lagos', weekday: 'short' });
    const tick = () => {
      const now = new Date();
      $$('[data-clock]').forEach((e) => (e.textContent = t.format(now) + ' WAT'));
      $$('[data-clock-full]').forEach((e) => (e.textContent = d.format(now) + ' ' + t.format(now) + ' WAT'));
    };
    tick();
    setInterval(tick, 20000);

    // highlight the current page in the inline nav
    const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    $$('.nav__links a').forEach((a) => { if (a.getAttribute('href').toLowerCase() === here) a.setAttribute('aria-current', 'page'); });

    // contact form -> WhatsApp message
    const form = $('#wa-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const f = new FormData(form);
        const name = (f.get('name') || '').toString().trim();
        const msg = (f.get('message') || '').toString().trim();
        const text = `Hello Suncare Medical Diagnostics, ${name ? 'my name is ' + name + '. ' : ''}I'm enquiring about ${f.get('topic')}.${msg ? ' ' + msg : ''}`;
        window.open('https://wa.me/' + (form.dataset.wa || '2348038260161') + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      });
    }

    $$('[data-top]').forEach((a) =>
      a.addEventListener('click', (e) => {
        e.preventDefault();
        scrollToTarget(0, { duration: 2 });
      })
    );
  }

  /* ----------------------------------------------------------- smooth scroll */
  function initScroll() {
    if (!motion || typeof Lenis === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ------------------------------------------------------------------- nav */
  function initNav() {
    if (!nav) return;
    let lastY = scrollY, ticking = false, hidden = false, menuOpen = false;
    const mbar = $('.mbar');
    const apply = () => {
      ticking = false;
      const y = scrollY;
      const p = clamp(y / 280, 0, 1);
      nav.style.setProperty('--p', p.toFixed(3));
      nav.classList.toggle('is-solid', p > 0.55);
      const dy = y - lastY;
      if (!menuOpen) {
        if (y > innerHeight * 0.8 && dy > 8 && !hidden) { hidden = true; nav.classList.add('is-hidden'); mbar && mbar.classList.add('is-hidden'); }
        else if ((dy < -8 || y < innerHeight * 0.6) && hidden) { hidden = false; nav.classList.remove('is-hidden'); mbar && mbar.classList.remove('is-hidden'); }
      }
      doc.style.setProperty('--tb', hidden ? '0px' : 'var(--nav-h)');
      if (Math.abs(dy) > 8) lastY = y;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(apply); } }, { passive: true });
    apply();
    nav._setMenu = (v) => { menuOpen = v; nav.classList.toggle('is-menu', v); if (!v) apply(); };
  }

  /* ------------------------------------------------------------------ menu */
  function initMenu() {
    const menu = $('#menu'), btn = $('.menu-btn');
    if (!menu || !btn) return;
    let open = false, tl = null, picsBuilt = false;
    const links = $$('.menu__link', menu);
    const pic = $('.menu__pic', menu);

    const buildPics = () => {
      if (picsBuilt || !pic) return;
      picsBuilt = true;
      links.forEach((l, i) => {
        const s = document.createElement('i');
        s.style.backgroundImage = `url(${l.dataset.img})`;
        if (i === 0) s.classList.add('is-on');
        pic.appendChild(s);
      });
      const set = (i) => $$('i', pic).forEach((s, k) => s.classList.toggle('is-on', k === i));
      links.forEach((l, i) => { l.addEventListener('mouseenter', () => set(i)); l.addEventListener('focus', () => set(i)); });
    };

    if (motion) {
      tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'expo.out' },
        onReverseComplete: () => { menu.classList.remove('is-open'); },
      });
      tl.fromTo('.menu__bg', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' }, 0)
        .fromTo('.menu__t', { yPercent: 118 }, { yPercent: 0, duration: 1.1, stagger: 0.06 }, 0.38)
        .fromTo('.menu__n', { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.8, stagger: 0.06 }, 0.5)
        .fromTo('.menu__pic', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2 }, 0.45)
        .fromTo('.menu__col', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08 }, 0.7);
    }

    const setOpen = (v) => {
      if (v === open) return;
      open = v;
      btn.setAttribute('aria-expanded', String(v));
      menu.setAttribute('aria-hidden', String(!v));
      nav && nav._setMenu && nav._setMenu(v);
      if (v) {
        buildPics();
        menu.classList.add('is-open');
        lenis && lenis.stop();
        doc.style.overflow = lenis ? '' : 'hidden';
        if (tl) { tl.timeScale(1).play(); } else { $('.menu__bg').style.clipPath = 'none'; }
        setTimeout(() => links[0] && links[0].focus({ preventScroll: true }), 650);
      } else {
        if (tl) { tl.timeScale(1.5).reverse(); } else { menu.classList.remove('is-open'); }
        lenis && lenis.start();
        doc.style.overflow = '';
        btn.focus({ preventScroll: true });
      }
    };
    btn.addEventListener('click', () => setOpen(!open));
    addEventListener('keydown', (e) => {
      if (!open) return;
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'Tab') {
        const f = [btn, ...$$('a[href]', menu)];
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    menu._close = () => setOpen(false);
    menu._isOpen = () => open;
  }

  /* ---------------------------------------- page transitions + link handling */
  function initLinks() {
    const menu = $('#menu');
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      let url;
      try { url = new URL(a.href, location.href); } catch (_) { return; }
      if (url.protocol !== location.protocol || url.host !== location.host) return;

      const samePage = url.pathname === location.pathname || (url.pathname.endsWith('/index.html') && location.pathname.endsWith('/')) || (url.pathname === '/' && location.pathname.endsWith('/index.html'));
      if (samePage && url.hash) {
        const target = $(decodeURIComponent(url.hash));
        if (!target) return;
        e.preventDefault();
        const go = () => {
          if (target.classList.contains('t')) {
            const b = $('.t__q', target);
            b.setAttribute('aria-expanded', 'true'); target.classList.add('is-open'); refreshSoon(800);
          }
          scrollToTarget(target, { offset: target.classList.contains('t') || target.classList.contains('group') ? -170 : 0 });
          history.pushState(null, '', url.hash);
        };
        if (menu && menu._isOpen && menu._isOpen()) { menu._close(); setTimeout(go, 700); } else go();
        return;
      }
      if (samePage && !url.hash && !url.search) { e.preventDefault(); scrollToTarget(0, { duration: 1.8 }); return; }
      if (!motion || !curtain) return; // plain navigation

      e.preventDefault();
      doc.classList.add('has-curtain');
      gsap.fromTo(curtain, { y: () => innerHeight + curveH() }, {
        y: 0, duration: 0.95, ease: 'expo.inOut',
        onComplete: () => { try { sessionStorage.setItem('sc-seen', '1'); } catch (_) {} location.href = url.href; },
      });
    });

    // bfcache: coming back via the browser's back button
    addEventListener('pageshow', (e) => {
      if (!e.persisted || !curtain) return;
      hasGSAP && gsap.set(curtain, { clearProps: 'all' });
      doc.classList.remove('has-curtain', 'first-visit');
    });
  }

  /* ------------------------------------------------------- intro / preloader */
  function runIntro(done) {
    const finishState = () => { doc.classList.remove('has-curtain', 'first-visit'); curtain && curtain.removeAttribute('style'); };
    try { sessionStorage.setItem('sc-seen', '1'); } catch (_) {}
    if (!curtain || !motion) { finishState(); done(); return; }

    const first = doc.classList.contains('first-visit');
    const loaded = new Promise((res) => {
      const cap = setTimeout(res, 3500);
      const ok = () => { clearTimeout(cap); res(); };
      document.readyState === 'complete' ? ok() : addEventListener('load', ok, { once: true });
    });

    const brand = $('.curtain__brand', curtain);
    gsap.fromTo(brand, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out' });

    let counted = Promise.resolve();
    if (first) {
      const num = $('[data-count]', curtain), o = { v: 0 };
      counted = new Promise((res) => gsap.to(o, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: () => (num.textContent = Math.round(o.v)), onComplete: res }));
    } else {
      counted = new Promise((res) => setTimeout(res, 450));
    }

    Promise.all([counted, loaded]).then(() => {
      gsap.to(brand, { y: -20, opacity: 0, duration: 0.5, ease: 'power2.in' });
      gsap.to(curtain, {
        y: () => -(innerHeight + curveH()), duration: 1.2, ease: 'expo.inOut', delay: 0.15,
        onStart: () => setTimeout(done, 520),
        onComplete: finishState,
      });
    });
  }

  /* ------------------------------------------------------------ cursor */
  function initCursor() {
    const c = $('.cursor');
    if (!c || !fine) return;
    const label = $('.cursor__label', c);
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; c.classList.add('is-on'); }, { passive: true });
    document.addEventListener('mouseleave', () => c.classList.remove('is-on'));
    document.addEventListener('mouseover', (e) => {
      const lab = e.target.closest('[data-cursor]');
      const link = e.target.closest('a, button, [role="button"], input, [data-hover]');
      c.classList.toggle('is-label', !!lab);
      c.classList.toggle('is-link', !!link && !lab);
      if (lab) label.textContent = lab.dataset.cursor;
    });
    const loop = () => {
      cx = lerp(cx, x, 0.2); cy = lerp(cy, y, 0.2);
      c.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ------------------------------------------- elastic / magnetic buttons */
  function initMagnetic() {
    if (!fine || reduce) return;
    const mk = (k, d) => ({ v: 0, t: 0, vel: 0, step() { this.vel = (this.vel + (this.t - this.v) * k) * d; this.v += this.vel; return Math.abs(this.vel) > 0.02 || Math.abs(this.t - this.v) > 0.02; } });
    const items = [];
    let raf = 0;
    const run = () => {
      let live = false;
      for (const b of items) if (b.active && b.update()) live = true;
      raf = live ? requestAnimationFrame(run) : 0;
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(run); };

    $$('[data-magnetic]').forEach((el) => {
      const inner = $('.btn__in, .menu-btn__in', el);
      const fill = $('.btn__fill', el);
      const sx = mk(0.16, 0.7), sy = mk(0.16, 0.7), ix = mk(0.18, 0.72), iy = mk(0.18, 0.72), st = mk(0.2, 0.68), sv = mk(0.2, 0.68), r = mk(0.11, 0.8);
      const b = { el, active: false };
      const pull = el.classList.contains('menu-btn') ? 0.4 : 0.34;

      b.update = () => {
        const a = [sx, sy, ix, iy, st, sv, r].map((s) => s.step()).some(Boolean);
        el.style.transform = `translate3d(${sx.v}px, ${sy.v}px, 0) scale(${1 + st.v - sv.v * 0.5}, ${1 + sv.v - st.v * 0.5})`;
        if (inner) inner.style.transform = `translate3d(${ix.v}px, ${iy.v}px, 0)`;
        if (fill) el.style.setProperty('--r', Math.max(0, r.v).toFixed(1));
        if (!a) b.active = false;
        return a;
      };

      const local = (e) => {
        const rc = el.getBoundingClientRect();
        const k = el.offsetWidth / (rc.width || 1);
        return { rc, lx: (e.clientX - rc.left) * k, ly: (e.clientY - rc.top) * k };
      };
      el.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        const { lx, ly } = local(e);
        el.style.setProperty('--x', lx.toFixed(1)); el.style.setProperty('--y', ly.toFixed(1));
        r.t = Math.hypot(el.offsetWidth, el.offsetHeight) * 1.05;
        b.active = true; wake();
      });
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const { rc, lx, ly } = local(e);
        const cx = rc.left + rc.width / 2 - sx.v, cy = rc.top + rc.height / 2 - sy.v;
        const dx = e.clientX - cx, dy = e.clientY - cy;
        sx.t = dx * pull; sy.t = dy * pull * 1.3;
        ix.t = dx * 0.17; iy.t = dy * 0.26;
        st.t = clamp(Math.abs(dx) / (rc.width / 2), 0, 1) * 0.1 + 0.03;
        sv.t = clamp(Math.abs(dy) / (rc.height / 2), 0, 1) * 0.12;
        el.style.setProperty('--x', lx.toFixed(1)); el.style.setProperty('--y', ly.toFixed(1));
        b.active = true; wake();
      });
      el.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'mouse') return;
        const { lx, ly } = local(e);
        el.style.setProperty('--x', lx.toFixed(1)); el.style.setProperty('--y', ly.toFixed(1));
        sx.t = sy.t = ix.t = iy.t = st.t = sv.t = 0; r.t = 0;
        b.active = true; wake();
      });
      items.push(b);
    });
  }

  /* ---------------------------------------------------------- text helpers */
  function splitWords(el) {
    if (el.dataset.split === 'done') return $$('.wi', el);
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((tok) => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const i = document.createElement('span'); i.className = 'wi'; i.textContent = tok;
            w.appendChild(i); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR' && !n.classList.contains('hero__kicker') && !n.classList.contains('eyebrow')) walk(n);
      });
    };
    walk(el);
    el.dataset.split = 'done';
    return $$('.wi', el);
  }

  function initHighlight() {
    $$('[data-highlight]').forEach((el) => {
      const walk = (node, inMark) => {
        Array.from(node.childNodes).forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((tok) => {
              if (!tok) return;
              if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
              const s = document.createElement('span');
              s.className = 'hw' + (inMark ? ' hw--m' : '');
              s.textContent = tok; frag.appendChild(s);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) walk(n, inMark || n.tagName === 'MARK');
        });
      };
      walk(el, false);
      el.classList.add('is-ready');
      const words = $$('.hw', el), marks = $$('.hw--m', el);
      gsap.set(words, { opacity: 0.14 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: true } });
      tl.to(words, { opacity: 1, stagger: 0.08, duration: 0.4, ease: 'none' })
        .to(marks, { backgroundSize: '100% 46%', stagger: 0.06, duration: 0.5, ease: 'none' }, '>-0.25');
    });
  }

  function initReveals() {
    // masked headline reveals
    $$('[data-split]').forEach((el) => {
      if (el.dataset.split === 'done') return; // already handled (hero / page heroes)
      const words = splitWords(el);
      gsap.set(words, { yPercent: 118 });
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => gsap.to(words, { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.045 }) });
    });
    // image clip reveals
    $$('[data-reveal="img"]').forEach((el) => {
      const img = $('img', el);
      gsap.set(el, { clipPath: 'inset(100% 0% 0% 0%)' });
      img && gsap.set(img, { scale: 1.28 });
      ScrollTrigger.create({
        trigger: el, start: 'top 90%', once: true,
        onEnter: () => {
          gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' });
          img && gsap.to(img, { scale: 1, duration: 1.8, ease: 'expo.out' });
        },
      });
    });
    // soft rises for supporting copy and buttons
    $$('[data-reveal="up"]').forEach((el) => {
      gsap.set(el, { y: 34, opacity: 0 });
      ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(el, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', delay: parseFloat(el.dataset.delay || 0) }) });
    });
    // numbers
    $$('[data-count-to]').forEach((el) => {
      const end = parseFloat(el.dataset.countTo), o = { v: 0 };
      el.textContent = '0';
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: end, duration: 2, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(o.v)) }) });
    });
  }

  /* ---------------------------------------------------------- slideshows */
  function slideshow(slides, { hold = 6500, onChange } = {}) {
    if (slides.length < 2) return;
    let i = -1, timer = null, visible = true;
    const root = slides[0].parentElement;
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0 }).observe(root);
    const show = (n) => {
      slides.forEach((s, k) => s.classList.toggle('is-on', k === n));
      const img = $('img', slides[n]);
      const zoomIn = n % 2 === 0;
      gsap.fromTo(img, { scale: zoomIn ? 1.04 : 1.2 }, { scale: zoomIn ? 1.2 : 1.04, duration: (hold + 2400) / 1000, ease: 'none', overwrite: true });
      onChange && onChange(n);
    };
    const next = () => {
      if (visible && !document.hidden) { i = (i + 1) % slides.length; show(i); }
      timer = setTimeout(next, hold);
    };
    i = 0; show(0);
    timer = setTimeout(next, hold);
  }

  /* ---------------------------------------------------------------- hero */
  function initHero() {
    const hero = $('.hero');
    if (!hero) return null;
    const slides = $$('.hero__slide', hero);
    const bars = $$('.hero__bars i', hero), no = $('[data-slide-no]', hero);
    const title = $('[data-hero-title]', hero);
    const lines = $$('.l', title);
    const words = lines.flatMap((l) => splitWords(l));
    gsap.set(words, { yPercent: 120 });
    gsap.set($$('.hero__kicker .eyebrow', hero), { y: 18, opacity: 0 });
    gsap.set($$('.hero__lead, .hero__foot .btn-row, .status, .hero__count, .scroll-cue', hero), { y: 30, opacity: 0 });

    const start = () => {
      slideshow(slides, {
        hold: 6500,
        onChange: (n) => {
          if (no) no.textContent = String(n + 1).padStart(2, '0');
          bars.forEach((b, k) => { b.classList.remove('is-on', 'is-done'); if (k < n) b.classList.add('is-done'); });
          void hero.offsetWidth;
          bars[n] && bars[n].classList.add('is-on');
        },
      });
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.to($$('.hero__kicker .eyebrow', hero), { y: 0, opacity: 1, duration: 1, stagger: 0.1 }, 0)
        .to(words, { yPercent: 0, duration: 1.4, stagger: 0.07 }, 0.1)
        .to($$('.hero__lead, .hero__foot .btn-row, .status, .hero__count, .scroll-cue', hero), { y: 0, opacity: 1, duration: 1.1, stagger: 0.12 }, 0.7);
    };

    // scroll-linked recession of the hero into the next section
    gsap.to($('[data-hero-in]', hero), { yPercent: -14, scale: 0.93, opacity: 0, ease: 'none', transformOrigin: '0% 100%', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 30%', scrub: true } });
    gsap.to($('[data-hero-media]', hero), { yPercent: 14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    return start;
  }

  /* ---------------------------------------------------------- curves + marquee */
  function initCurves() {
    $$('[data-curve]').forEach((c) => {
      gsap.fromTo(c, { scaleY: 1 }, { scaleY: 0, ease: 'none', scrollTrigger: { trigger: c, start: 'top 100%', end: 'top 30%', scrub: true } });
    });
  }

  function initMarquee() {
    $$('.marquee').forEach((m) => {
      const track = $('.marquee__track', m);
      const item = track.firstElementChild;
      const w = () => item.getBoundingClientRect().width;
      while (track.scrollWidth < innerWidth * 2.6 + w()) {
        const c = item.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c);
      }
      let x = 0, dir = 1, lastY = scrollY, sv = 0;
      gsap.ticker.add(() => {
        const y = scrollY, v = y - lastY; lastY = y;
        sv = lerp(sv, v, 0.1);
        if (Math.abs(sv) > 0.2) dir = Math.sign(sv);
        x -= (1 + Math.min(Math.abs(sv) * 0.55, 18)) * dir * gsap.ticker.deltaRatio();
        const W = w();
        if (x <= -W) x += W; else if (x > 0) x -= W;
        track.style.transform = `translate3d(${x}px,0,0)`;
      });
    });
  }

  /* ------------------------------------------------------ intro figures */
  function initParallaxFigs() {
    $$('.fig').forEach((f) => {
      const img = $('img', f);
      if (!img) return;
      gsap.fromTo(img, { yPercent: -7, scale: 1.22 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    const b = $('.fig--b');
    if (b) gsap.fromTo(b, { y: 70 }, { y: -90, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ------------------------------------------------------------- stacking */
  function initStack(mm) {
    const cards = $$('[data-stack] .card');
    if (!cards.length) return;
    mm.add('(min-width: 900px)', () => {
      cards.forEach((c, i) => {
        const img = $('.card__img img', c);
        img && gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
        const nx = cards[i + 1];
        if (!nx) return;
        const st = { trigger: nx, start: 'top 92%', end: 'top 14%', scrub: true };
        gsap.to(c, { scale: 0.91, ease: 'none', scrollTrigger: st });
        gsap.to($('.card__shade', c), { opacity: 0.6, ease: 'none', scrollTrigger: st });
      });
    });
    mm.add('(max-width: 899px)', () => {
      cards.forEach((c) => {
        const img = $('.card__img img', c);
        img && gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    });
  }

  /* ------------------------------------------------------- blood section */
  function initBlood() {
    const s = $('.blood');
    if (!s) return;
    slideshow($$('.blood__slide', s), { hold: 7000 });
    gsap.fromTo($('[data-blood-bg]', s), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ---------------------------------------------------- hover list preview */
  function initHoverList() {
    if (!fine) return;
    $$('[data-rows]').forEach((list) => {
      const rows = $$('.row', list);
      const pv = document.createElement('div');
      pv.className = 'preview'; pv.setAttribute('aria-hidden', 'true');
      const layers = rows.map((r) => { const i = document.createElement('i'); i.style.backgroundImage = `url(${r.dataset.img})`; pv.appendChild(i); return i; });
      document.body.appendChild(pv);
      let x = 0, y = 0, tx = 0, ty = 0, shown = false, raf = 0;
      const loop = () => {
        const px = x;
        x = lerp(x, tx, 0.14); y = lerp(y, ty, 0.14);
        pv.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${clamp((tx - px) * 0.05, -9, 9)}deg)`;
        raf = shown || Math.abs(tx - x) > 0.5 ? requestAnimationFrame(loop) : 0;
      };
      const show = (v) => {
        shown = v;
        gsap.to(pv, { clipPath: v ? 'inset(0% 0% 0% 0%)' : 'inset(50% 50% 50% 50%)', duration: v ? 0.7 : 0.5, ease: v ? 'expo.out' : 'expo.in', overwrite: true });
        if (v && !raf) raf = requestAnimationFrame(loop);
      };
      list.addEventListener('mousemove', (e) => { tx = e.clientX + 40; ty = e.clientY; if (!shown) { x = tx; y = ty; } });
      list.addEventListener('mouseenter', () => show(true));
      list.addEventListener('mouseleave', () => show(false));
      rows.forEach((r, i) => r.addEventListener('mouseenter', () => layers.forEach((l, k) => l.classList.toggle('is-on', k === i))));
    });
  }

  /* ------------------------------------------------------ wheel + process */
  function initProcess() {
    const s = $('.process');
    if (!s) return;
    const st = { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true };
    gsap.to($('.wheel__ring', s), { rotation: 360, ease: 'none', scrollTrigger: st });
    gsap.to($('.wheel__mark svg', s), { rotation: -180, ease: 'none', scrollTrigger: st });
    const img = $('.wheel__pic img', s);
    img && gsap.fromTo(img, { scale: 1.25, yPercent: -6 }, { scale: 1.05, yPercent: 6, ease: 'none', scrollTrigger: st });
    $$('.step', s).forEach((step) => ScrollTrigger.create({ trigger: step, start: 'top 64%', end: 'bottom 64%', toggleClass: { targets: step, className: 'is-active' } }));
  }

  /* ----------------------------------------------------- horizontal promise */
  function initHorizontal(mm) {
    const pin = $('.hs__pin');
    if (!pin) return;
    mm.add('(min-width: 900px)', () => {
      const track = $('.hs__track', pin);
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      const tween = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
      gsap.to($('.hs__bar i', pin), { scaleX: 1, ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist(), scrub: true, invalidateOnRefresh: true } });
      $$('.panel', pin).forEach((p) => {
        const img = $('.panel__pic img', p), t = $('.panel__t', p);
        const base = { trigger: p, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true };
        img && gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: base });
        t && gsap.fromTo(t, { xPercent: 9 }, { xPercent: -9, ease: 'none', scrollTrigger: base });
      });
    });
  }

  /* --------------------------------------------------------- gallery parallax */
  function initGallery(mm) {
    const tiles = $$('.tile[data-speed]');
    if (!tiles.length) return;
    mm.add('(min-width: 900px)', () => {
      tiles.forEach((t) => {
        const sp = parseFloat(t.dataset.speed);
        gsap.to(t, { y: () => -sp * innerHeight * 0.55, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
      });
    });
  }

  /* -------------------------------------------------------------- footer + cta */
  function initEnds() {
    const word = $('.foot__word span');
    if (word) gsap.fromTo(word, { yPercent: 105 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.foot__word', start: 'top 105%', end: 'top 55%', scrub: true } });
    const cta = $('.cta');
    if (cta) {
      gsap.fromTo($('.cta__bg', cta), { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: cta, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo($('.cta__bg img', cta), { scale: 1.28 }, { scale: 1.02, ease: 'none', scrollTrigger: { trigger: cta, start: 'top bottom', end: 'bottom top', scrub: true } });
    }
    const ph = $('.phero__bg');
    if (ph) gsap.fromTo(ph, { yPercent: 0 }, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.phero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ------------------------------------------------------------ inner heroes */
  function initPageHero() {
    const h = $('.phero h1');
    if (!h) return () => {};
    const words = splitWords(h);
    gsap.set(words, { yPercent: 120 });
    const rest = $$('.crumbs, .phero__sub, .phero .btn-row, .phero .eyebrow, .phero__extra');
    gsap.set(rest, { y: 24, opacity: 0 });
    return () => {
      gsap.to(words, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.07 });
      gsap.to(rest, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.1, delay: 0.3 });
    };
  }

  /* -------------------------------------------------------------- accordions */
  function initAccordions() {
    $$('.qa__q').forEach((b) => {
      b.addEventListener('click', () => {
        const open = b.getAttribute('aria-expanded') === 'true';
        $$('.qa__q').forEach((o) => o.setAttribute('aria-expanded', 'false'));
        b.setAttribute('aria-expanded', String(!open));
        refreshSoon(800);
      });
    });
    $$('.t__q').forEach((b) => {
      b.addEventListener('click', () => {
        const open = b.getAttribute('aria-expanded') === 'true';
        b.setAttribute('aria-expanded', String(!open));
        b.closest('.t').classList.toggle('is-open', !open);
        refreshSoon(800);
      });
    });
  }

  /* --------------------------------------------------------- test catalogue */
  function initCatalogue() {
    const root = $('.catalogue');
    if (!root) return;
    const items = $$('.t', root), groups = $$('.group', root);
    const input = $('#test-search'), count = $('[data-result-count]'), empty = $('.empty', root);
    const chips = $$('.chip');
    let cat = 'all';

    const apply = () => {
      const terms = (input.value || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
      let n = 0;
      items.forEach((t) => {
        const ok = (cat === 'all' || t.dataset.cat === cat) && terms.every((w) => t.dataset.s.includes(w));
        t.classList.toggle('is-hidden', !ok);
        if (ok) n++;
      });
      groups.forEach((g) => g.classList.toggle('is-hidden', !$('.t:not(.is-hidden)', g)));
      if (count) count.textContent = n + (n === 1 ? ' test' : ' tests');
      if (empty) empty.classList.toggle('is-on', n === 0);
      refreshSoon(300);
    };
    input.addEventListener('input', apply);
    chips.forEach((c) => c.addEventListener('click', () => {
      cat = c.dataset.cat;
      chips.forEach((o) => o.classList.toggle('is-on', o === c));
      apply();
      const top = $('.catalogue').getBoundingClientRect().top + scrollY - 150;
      if (scrollY > top) scrollToTarget(top, { duration: 1 });
    }));
    const form = $('.search');
    form && form.addEventListener('submit', (e) => e.preventDefault());
    apply();
  }

  function openHash() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!h) return;
    const el = document.getElementById(h);
    if (!el) return;
    if (el.classList.contains('t')) {
      const b = $('.t__q', el);
      b.setAttribute('aria-expanded', 'true'); el.classList.add('is-open');
    }
    hasGSAP && ScrollTrigger.refresh();
    setTimeout(() => {
      const off = el.classList.contains('t') || el.classList.contains('group') ? -170 : 0;
      lenis ? lenis.scrollTo(el, { immediate: true, offset: off }) : window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + off });
    }, 60);
  }

  /* ----------------------------------------------------------- lightbox */
  function initLightbox() {
    const links = $$('[data-lightbox]');
    if (!links.length) return;
    const lb = document.createElement('div');
    lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Image viewer'); lb.setAttribute('aria-hidden', 'true');
    lb.innerHTML = '<div class="lb__top"><span data-lb-count></span><button class="lb__btn" type="button" data-lb-close>Close</button></div><div class="lb__stage"><img class="lb__img" alt=""></div><div class="lb__bot"><span data-lb-cap></span><span style="display:flex;gap:.6rem"><button class="lb__btn" type="button" data-lb-prev>Prev</button><button class="lb__btn" type="button" data-lb-next>Next</button></span></div>';
    document.body.appendChild(lb);
    const img = $('.lb__img', lb), cap = $('[data-lb-cap]', lb), cnt = $('[data-lb-count]', lb);
    let i = 0, isOpen = false, last = null;

    const show = (n, dir = 0) => {
      i = (n + links.length) % links.length;
      const a = links[i], src = a.getAttribute('href');
      const set = () => {
        img.src = src; img.alt = $('img', a) ? $('img', a).alt : '';
        cap.textContent = a.dataset.caption || ''; cnt.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(links.length).padStart(2, '0');
        if (motion) gsap.fromTo(img, { clipPath: dir >= 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)', scale: 1.08 }, { clipPath: 'inset(0 0 0 0)', scale: 1, duration: 1, ease: 'expo.out' });
      };
      set();
    };
    const open = (n) => {
      last = document.activeElement; isOpen = true;
      lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
      lenis && lenis.stop(); doc.style.overflow = lenis ? '' : 'hidden';
      show(n); $('[data-lb-close]', lb).focus({ preventScroll: true });
    };
    const close = () => {
      isOpen = false; lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true');
      lenis && lenis.start(); doc.style.overflow = '';
      last && last.focus({ preventScroll: true });
    };
    links.forEach((a, n) => a.addEventListener('click', (e) => { e.preventDefault(); open(n); }));
    $('[data-lb-close]', lb).addEventListener('click', close);
    $('[data-lb-next]', lb).addEventListener('click', () => show(i + 1, 1));
    $('[data-lb-prev]', lb).addEventListener('click', () => show(i - 1, -1));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb__stage')) close(); });
    addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(i + 1, 1);
      if (e.key === 'ArrowLeft') show(i - 1, -1);
    });
  }

  /* --------------------------------------------------------------- boot */
  function boot() {
    initCommon();
    initScroll();
    initNav();
    initMenu();
    initLinks();
    initAccordions();
    initCatalogue();
    initLightbox();
    initCursor();
    initMagnetic();

    if (!motion) {
      runIntro(() => {});
      openHash();
      return;
    }

    const mm = gsap.matchMedia();
    const startHero = initHero();
    const startPage = initPageHero();
    initHighlight();
    initReveals();
    initCurves();
    initMarquee();
    initParallaxFigs();
    initStack(mm);
    initBlood();
    initHoverList();
    initProcess();
    initHorizontal(mm);
    initGallery(mm);
    initEnds();

    runIntro(() => {
      startHero && startHero();
      startPage();
    });

    addEventListener('load', () => { ScrollTrigger.refresh(); openHash(); });
    if (document.readyState === 'complete') openHash();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
    addEventListener('resize', () => refreshSoon(250));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
