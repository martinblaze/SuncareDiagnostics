// Page markup for the static build. Plain template strings, no dependencies.
import { SITE, CATS, TESTS, PACKAGES, QUALITY, PARTNER_TYPES, FAQ_HOME, FAQ_BLOOD } from './data.mjs';
import { PRIVACY, TERMS, LEGAL_UPDATED } from './legal.mjs';

export const expand = (h) => h;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = (n) => String(n).padStart(2, '0');
const wa = (msg) => `https://wa.me/${SITE.whatsapp}` + (msg ? `?text=${encodeURIComponent(msg)}` : '');
const HOURS = `${SITE.hours.days}, ${SITE.hours.open} to ${SITE.hours.close}`;
const ARROW = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 7h11M7.5 2.5 12 7l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const SUN = '<svg class="sun" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="7.5" fill="currentColor"/><path d="M20 3v6M20 31v6M3 20h6M31 20h6M8 8l4.2 4.2M27.8 27.8L32 32M32 8l-4.2 4.2M12.2 27.8L8 32" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" fill="none"/></svg>';

// image intrinsic sizes (after optimisation) so the browser reserves space
const DIM = { team: [2200, 1650], team2: [1600, 1200], 'scientist-microscope': [2000, 2667], 'scientist-micro2': [1600, 2133], 'microscope-close': [1600, 2133], microscope: [1400, 1867], tubes: [2000, 2667], tubes2: [1600, 2133], 'blood-draw': [2000, 2667], 'blood-draw2': [1600, 2133], 'draw-hand': [1400, 1867], spectro: [1600, 2133], centrifuge: [1400, 1867], incubator: [1600, 2133], petri: [1800, 2400], plates: [1400, 1867], kits: [1200, 1600], kits2: [1400, 1050], shelf: [1200, 900], 'portrait-a': [1200, 1600], 'portrait-b': [1200, 1600], 'portrait-c': [1200, 1600], director: [1600, 2133], staff: [1800, 2400], laptop: [1400, 1867], sign: [1600, 2133], building: [1600, 1200], cert: [1000, 1333], wall: [1400, 1050], bench: [1600, 1200], 'two-scientists': [1600, 1200], waterbath: [1400, 1867], coat: [1400, 1050], 'sample-rack': [1200, 1600] };
const im = (n, alt, cls = '', eager = false) => `<img${cls ? ` class="${cls}"` : ''} src="assets/img/${n}.webp" alt="${esc(alt)}" width="${DIM[n][0]}" height="${DIM[n][1]}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

const btn = (label, o = {}) => {
  const href = o.wa !== undefined ? wa(o.wa) : o.href || '#';
  const ext = /^https?:/.test(href);
  const cls = ['btn', o.v ? 'btn--' + o.v : '', o.size ? 'btn--' + o.size : ''].filter(Boolean).join(' ');
  const ico = o.ico === false ? '' : '<svg class="btn__ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  return `<a class="${cls}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-magnetic><span class="btn__fill" aria-hidden="true"></span><span class="btn__in"><span class="btn__txt"><span>${label}</span><span aria-hidden="true">${label}</span></span>${ico}</span></a>`;
};

/* ----------------------------------------------------------- structured data */
const ld = (o) => `<script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n</script>`;
const business = {
  '@context': 'https://schema.org',
  '@type': ['MedicalBusiness', 'DiagnosticLab'],
  '@id': `${SITE.url}/#lab`,
  name: SITE.name,
  alternateName: ['Suncare Diagnostics', 'Suncare Medical Laboratory Uromi', 'SUN-CARE Medical Diagnostics'],
  slogan: SITE.slogan,
  description: 'Suncare Medical Diagnostics is a medical laboratory, ultrasound and blood banking centre at 68 Old Agbor Road, Uromi, Edo State, Nigeria. Haematology, clinical chemistry, microbiology, serology, hormones, ultrasound and 9 health packages.',
  url: SITE.url,
  logo: `${SITE.url}/assets/img/brand-logo.png`,
  image: [`${SITE.url}/assets/img/og.jpg`],
  telephone: SITE.phones.map((p) => p[1]),
  priceRange: '₦₦',
  paymentAccepted: 'Cash, Bank transfer, POS',
  address: { '@type': 'PostalAddress', streetAddress: `${SITE.street} (${SITE.landmark})`, addressLocality: SITE.city, addressRegion: SITE.region, addressCountry: SITE.country },
  hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapQuery)}`,
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '08:00', closes: '19:00' }],
  areaServed: ['Uromi', 'Esan North-East', 'Esan', 'Edo State', 'Nigeria'].map((n) => ({ '@type': 'AdministrativeArea', name: n })),
  sameAs: [SITE.facebook, SITE.tiktok],
  contactPoint: [{ '@type': 'ContactPoint', telephone: `+${SITE.whatsapp}`, contactType: 'customer service', availableLanguage: ['English'], areaServed: 'NG' }],
  medicalSpecialty: 'Pathology',
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Laboratory tests, ultrasound and blood bank', itemListElement: CATS.map((c) => ({ '@type': 'OfferCatalog', name: c.name, itemListElement: TESTS.filter((t) => t.cat === c.id).map((t) => ({ '@type': 'Offer', itemOffered: { '@type': 'MedicalTest', name: t.name } })) })) },
};
const faqLd = (faqs, url) => ld({ '@context': 'https://schema.org', '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const crumbLd = (items) => ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE.url + path })) });

export const head = (p) => `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<meta name="keywords" content="${esc(p.keywords || '')}">
<meta name="author" content="Suncare Medical Diagnostics">${SITE.gscVerification ? `\n<meta name="google-site-verification" content="${esc(SITE.gscVerification)}">` : ''}
<meta name="robots" content="${p.robots || 'index, follow, max-image-preview:large, max-snippet:-1'}">
<meta name="theme-color" content="#4db4f5">
<link rel="canonical" href="${SITE.url}${p.path}">
<meta name="geo.region" content="NG-ED">
<meta name="geo.placename" content="Uromi, Edo State, Nigeria">
<meta name="format-detection" content="telephone=yes">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Suncare Medical Diagnostics">
<meta property="og:locale" content="en_NG">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${SITE.url}${p.path}">
<meta property="og:image" content="${SITE.url}/assets/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="The Suncare Medical Diagnostics team, Uromi, Edo State">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/favicon-32.png" type="image/png" sizes="32x32">
<link rel="icon" href="assets/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preload" href="assets/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/style.css">
${p.preload || ''}
<script>document.documentElement.classList.add('js');</script>
${ld(business)}
${p.ld ? p.ld() : ''}`;

/* ------------------------------------------------------------- icons */
const IC = {
  drop: '<path d="M12 3.5c3.2 4 5.5 6.8 5.5 9.5a5.5 5.5 0 0 1-11 0c0-2.7 2.3-5.5 5.5-9.5Z"/>',
  tube: '<path d="M9 3h6M10 3v13a2 2 0 0 0 4 0V3M10 10h4"/>',
  micro: '<path d="M9 20.5h8M11 20.5v-3M7.5 11.5l3-6.5 3.6 1.7-3 6.5M6.5 12l5.2 2.4M16.5 12.5a4.5 4.5 0 0 1-3.5 5"/>',
  flask: '<path d="M9.5 3.5h5M10.5 3.5v6L5.6 18a1.8 1.8 0 0 0 1.6 2.6h9.6a1.8 1.8 0 0 0 1.6-2.6l-4.9-8.5v-6M8 15h8"/>',
  shield: '<path d="M12 3.5 5 6v5.5c0 4.2 2.8 7.4 7 9 4.2-1.6 7-4.8 7-9V6l-7-2.5ZM9 12l2.2 2.2L15 10.3"/>',
  bolt: '<path d="M13 3 6 13.5h5L10.5 21 18 10h-5.2L13 3Z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  phone: '<path d="M7.5 4h3l1.2 4-2 1.3a10 10 0 0 0 4.9 4.9l1.3-2 4 1.2v3A2.5 2.5 0 0 1 17.4 19 13.5 13.5 0 0 1 5 6.6 2.5 2.5 0 0 1 7.5 4Z"/>',
  scan: '<path d="M12 20.5 4.2 8.4a9.2 9.2 0 0 1 15.6 0L12 20.5ZM12 20.5V8.5"/>',
  doc: '<path d="M7 3.5h7l4 4v13H7v-17ZM14 3.5v4h4M9.5 12h5M9.5 15.5h5"/>',
  users: '<circle cx="9" cy="9" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="8.5" r="2.3"/><path d="M16 13.5a4.5 4.5 0 0 1 5 4.5"/>',
  pulse: '<path d="M3 12h4l2-5 3.5 10 2.5-5H21"/>',
  dna: '<path d="M8 3c0 6 8 6 8 12s-8 6-8 6M16 3c0 6-8 6-8 12M9.2 6.5h5.6M9.2 17.5h5.6"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  chev: '<path d="M5 8.5l7 7 7-7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  pin: '<path d="M12 21s6.5-5.7 6.5-11A6.5 6.5 0 0 0 5.5 10C5.5 15.3 12 21 12 21Z"/><circle cx="12" cy="10" r="2.3"/>',
  msg: '<path d="M4 5.5h16v11H11l-4.5 3.5v-3.5H4v-11Z"/>',
  card: '<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M3.5 10.5h17"/>',
  home: '<path d="M4 11 12 4l8 7M6 9.5V20h12V9.5"/>',
};
const ic = (n, c = '') => `<svg${c ? ` class="${c}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const DIC = { haematology: 'drop', chemistry: 'flask', microbiology: 'micro', serology: 'shield', hormones: 'dna', ultrasound: 'scan', bloodbank: 'heart' };
const WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.4c-.2.6-1.2 1.2-1.700 1.200-.5.1-1 .2-3.300-.7-2.800-1.100-4.600-3.900-4.700-4.100-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.200c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 1.900c.1.200.1.400 0 .5l-.3.500-.4.400c-.1.200-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.100.4.100.6-.1l.8-1c.2-.2.300-.2.600-.1l1.800.9c.3.100.4.200.5.300.1.300.1.800-.1 1.400Z"/></svg>';

const DEPT_LINK = (c) => (c.id === 'bloodbank' ? 'blood-bank.html' : `tests.html#${c.id}`);
const NAV_SIMPLE = [['tests.html', 'Test menu', 'tests'], ['packages.html', 'Packages', 'packages'], ['blood-bank.html', 'Blood bank', 'blood-bank']];
const COMPANY = [['about.html', 'About us', 'about', 'users'], ['partners.html', 'Partners', 'partners', 'heart'], ['gallery.html', 'Gallery', 'gallery', 'scan'], ['faq.html', 'FAQs', 'faq', 'msg'], ['contact.html', 'Contact', 'contact', 'pin']];
const phoneLinks = () => SITE.phones.map((x) => `<a href="tel:${x[1]}">${x[0]}</a>`).join('');
// Patient login (nav): person icon before the label, no arrow.
const LOGIN_BTN = `<a class="btn btn--line btn--md nav__login" href="app/login.html" data-magnetic><span class="btn__fill" aria-hidden="true"></span><span class="btn__in"><svg class="btn__ico btn__ico--l" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg><span class="btn__txt"><span>Patient login</span><span aria-hidden="true">Patient login</span></span></span></a>`;
// Every page books through the online portal. WhatsApp stays available in the phone bar, menu and footer.
const bookBtn = (size, ico) => btn('Book online', { href: 'app/book.html', size, ico });

/* ------------------------------------------------------------ chrome */
export const TOP = (p) => `<a class="skip" href="#main">Skip to content</a>
<div class="cur" aria-hidden="true"><span></span></div>
<div class="mbar">${btn('Call', { href: `tel:${SITE.phones[0][1]}`, v: 'light', size: 'md', ico: false })}${btn('WhatsApp', { wa: 'Hello Suncare Medical Diagnostics, I would like to book a test.', size: 'md' })}</div>
<div class="announce"><a href="packages.html"><b>New</b>Nine star health packages, 8% off every bundle<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a></div>
<header class="nav" data-nav>
  <div class="shell nav__in">
    <a class="logo" href="index.html" aria-label="Suncare Medical Diagnostics, home"><img class="logo__img" src="assets/img/brand-logo.png" alt="Suncare Medical Diagnostics" width="392" height="180"></a>
    <nav class="nav__links" aria-label="Primary">
      <div class="has-dd">
        <a class="nlink" href="services.html"${p.key === 'services' ? ' aria-current="page"' : ''}>Services ${ic('chev')}</a>
        <div class="dd"><div class="dd__in">
          <div class="dd__list">${CATS.map((c) => `<a class="dd__a" href="${DEPT_LINK(c)}">${ic(DIC[c.id])}${esc(c.name.replace(' & Parasitology', '').replace(' & Infectious Disease', ''))}</a>`).join('')}</div>
          <a class="dd__card" href="services.html">${im('team2', 'The Suncare team', '')}<b>Seven departments, one roof</b></a>
        </div></div>
      </div>
      ${NAV_SIMPLE.map(([h, l, k]) => `<a class="nlink" href="${h}"${p.key === k ? ' aria-current="page"' : ''}>${l}</a>`).join('\n      ')}
      <div class="has-dd">
        <a class="nlink" href="about.html">Company ${ic('chev')}</a>
        <div class="dd"><div class="dd__in dd__in--one">
          <div class="dd__list">${COMPANY.map(([h, l, k, i]) => `<a class="dd__a" href="${h}">${ic(i)}${l}</a>`).join('')}</div>
          <a class="dd__card" href="contact.html">${im('building', 'The Suncare building on Old Agbor Road', '')}<b>Find us at Idijie Junction</b></a>
        </div></div>
      </div>
    </nav>
    <div class="nav__r">
      ${btn('Call us', { href: `tel:${SITE.phones[0][1]}`, v: 'line', size: 'md', ico: false })}
      ${LOGIN_BTN}
      ${bookBtn('md', false)}
      <button class="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
    </div>
  </div>
</header>
<div class="menu" id="menu" aria-label="Site menu" data-lenis-prevent>
  <nav class="menu__list" aria-label="Mobile">
    ${[['index.html', 'Home'], ['tests.html', 'Test menu'], ['packages.html', 'Packages'], ['services.html', 'Services'], ['blood-bank.html', 'Blood bank'], ['partners.html', 'Partners'], ['about.html', 'About'], ['gallery.html', 'Gallery'], ['faq.html', 'FAQs'], ['contact.html', 'Contact']].map(([h, l]) => `<a href="${h}">${l}${ic('arrow')}</a>`).join('\n    ')}
  </nav>
  <div class="menu__foot">
    <div class="menu__acct"><p>Patient portal</p><div>${btn('Log in', { href: 'app/login.html', v: 'line', size: 'md', ico: false })}${btn('Create account', { href: 'app/register.html', v: 'sky', size: 'md', ico: false })}</div></div>
    ${bookBtn('lg')}
    ${btn('Book on WhatsApp', { wa: 'Hello Suncare Medical Diagnostics, I would like to book a test.', v: 'line', size: 'lg' })}
    ${btn('Call ' + SITE.phones[0][0], { href: `tel:${SITE.phones[0][1]}`, v: 'line', size: 'lg', ico: false })}
    <p>${SITE.street}, ${SITE.city}. Lab ${SITE.hours.days.replace('Monday to Saturday', 'Mon to Sat')}, ${SITE.hours.open} to ${SITE.hours.close}. Calls answered 24/7.</p>
  </div>
</div>`;

const STAMP_IMGS = ['team', 'scientist-microscope', 'tubes', 'petri', 'spectro', 'blood-draw', 'incubator', 'building', 'microscope-close', 'centrifuge', 'staff', 'laptop'];
export const FOOTER = `<footer class="foot" data-night>
  <div class="shell foot__top">
    <div class="foot__brand">
      <a class="logo" href="index.html" aria-label="Suncare Medical Diagnostics, home"><img class="logo__img" src="assets/img/brand-logo.png" alt="Suncare Medical Diagnostics" width="392" height="180"></a>
      <p>${esc(SITE.tagline)}</p>
      ${btn('Book on WhatsApp', { wa: 'Hello Suncare Medical Diagnostics, I would like to book a test.', v: 'light', size: 'md' })}
    </div>
    <div class="foot__cols">
      <div><h4>Services</h4><ul>${CATS.map((c) => `<li><a href="${DEPT_LINK(c)}">${esc(c.name.replace(' & Parasitology', '').replace(' & Infectious Disease', ''))}</a></li>`).join('')}</ul></div>
      <div><h4>Explore</h4><ul><li><a href="tests.html">Test menu</a></li><li><a href="packages.html">Packages</a></li>${COMPANY.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul></div>
      <div><h4>Visit</h4><address>${SITE.street}<br>${SITE.city}, ${SITE.region}<br><span>${SITE.landmark}</span></address><p style="margin-top:14px"><a class="u" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapQuery)}" target="_blank" rel="noopener">Get directions</a></p></div>
      <div><h4>Call</h4><ul>${SITE.phones.map((x) => `<li><a href="tel:${x[1]}">${x[0]}</a></li>`).join('')}</ul><p style="margin-top:14px;color:rgba(255,255,255,.55);font-size:14px">Lab ${SITE.hours.open} to ${SITE.hours.close}<br>Mon to Sat</p><ul style="margin-top:14px"><li><a href="${SITE.facebook}" target="_blank" rel="noopener">Facebook</a></li><li><a href="${SITE.tiktok}" target="_blank" rel="noopener">TikTok</a></li></ul></div>
    </div>
  </div>
  <div class="shell foot__fine">
    <ol>
      <li>${SITE.name} is registered with the Corporate Affairs Commission (CAC) and the Medical Laboratory Science Council of Nigeria (MLSCN), and takes part in the National External Quality Assurance (NEQA) programme.</li>
      <li>Laboratory and ultrasound results support, and do not replace, the judgement of a qualified clinician. Please discuss your results with your doctor.</li>
      <li>Prices, turnaround times and sample requirements are confirmed by the laboratory when you book. Illustrative screens on this website use sample values, not patient data.</li>
    </ol>
    <p>&copy; ${new Date().getFullYear()} ${SITE.name}. ${esc(SITE.slogan)} <span class="foot__legal"><a href="privacy.html">Privacy policy</a><a href="terms.html">Terms of use</a></span></p>
  </div>
  <div class="foot__word" aria-hidden="true">Suncare</div>
  <div class="stamps" aria-hidden="true"><div class="stamps__t">${[0, 1].map(() => STAMP_IMGS.map((n) => `<div class="stamp"><img src="assets/img/${n}.webp" alt="" loading="lazy" width="${DIM[n][0]}" height="${DIM[n][1]}"></div>`).join('')).join('')}</div></div>
</footer>`;

/* ------------------------------------------------------------ blocks */
const faqHtml = (faqs, pre) => faqs.map(([q, a], i) => `
      <div class="acc" data-acc data-r>
        <h3><button class="acc__q" type="button" id="${pre}q${i}" aria-expanded="false" aria-controls="${pre}a${i}"><span>${esc(q)}</span><span class="acc__i" aria-hidden="true"></span></button></h3>
        <div class="acc__a" id="${pre}a${i}" role="region" aria-labelledby="${pre}q${i}"><div><p>${esc(a)}</p></div></div>
      </div>`).join('');

const phero = (crumb, title, sub, img) => `
  <header class="phero">
    <div class="shell phero__grid">
      <div>
        <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><span aria-current="page">${crumb}</span></nav>
        <h1 class="h1" data-r>${title}</h1>
        <p class="lead" data-r style="--d:.1s">${sub}</p>
      </div>
      ${img ? `<div class="phero__img" data-r="clip">${img}</div>` : ''}
    </div>
  </header>`;

const tick = (items, icon, cls = '') => `<div class="tick ${cls}" aria-hidden="true"><div class="tick__t">${[0, 1].map(() => `<ul>${items.map((t) => `<li>${icon ? ic(icon) : ''}${esc(t)}</li>`).join('')}</ul>`).join('')}</div></div>`;

const ctaBlock = (title, msg) => `
  <section class="cta" aria-labelledby="cta-h">
    <div class="shell cta__in">
      <h2 class="h1" id="cta-h" data-r>${title.replace(/<br>(.*)$/, '<br><em class="sf">$1</em>')}</h2>
      <div class="btn-row" data-r style="--d:.12s">${btn('Book on WhatsApp', { wa: msg, size: 'lg' })}${btn('Call the lab', { href: `tel:${SITE.phones[0][1]}`, v: 'light', size: 'lg', ico: false })}</div>
    </div>
  </section>`;

const visitBlock = () => `
  <section class="sec" aria-labelledby="visit-h">
    <div class="shell">
      <h2 class="h2" id="visit-h" data-r>Come in, or call.<br><span class="mute">We answer at any hour.</span></h2>
      <div class="stats" style="margin-top:clamp(36px,5vw,64px);border-top:1px solid var(--line)">
        <div class="stat" data-r>${ic('pin')}<p class="mono">Visit</p><p style="font-size:22px;letter-spacing:-.03em;color:var(--ink)">${SITE.street},<br>${SITE.city}, ${SITE.region}</p><p>Look for the blue SUN-CARE signboard at ${SITE.landmark}.</p><a class="u" style="justify-self:start;font-weight:500" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapQuery)}" target="_blank" rel="noopener">Get directions</a></div>
        <div class="stat" data-r style="--d:.08s">${ic('clock')}<p class="mono">Lab hours</p><p style="font-size:22px;letter-spacing:-.03em;color:var(--ink)">${SITE.hours.days}<br>${SITE.hours.open} to ${SITE.hours.close}</p><p>Including public holidays. Calls, WhatsApp and blood bank emergencies are answered 24 hours a day.</p></div>
        <div class="stat" data-r style="--d:.16s">${ic('phone')}<p class="mono">Call or WhatsApp</p><p style="font-size:22px;letter-spacing:-.03em;color:var(--ink);display:grid;gap:2px">${phoneLinks()}</p><p>Pay by cash, transfer or POS. Results by collection, WhatsApp or email.</p></div>
      </div>
    </div>
  </section>`;

/* -------------------------------------------------------------- HOME */
const STEPS = [
  ['Walk in, or be referred', 'No doctor\'s request is needed, but if you have one, bring it. We welcome walk-ins and referrals from clinics and hospitals.'],
  ['A calm, clean sample room', 'Samples are taken by trained staff. Home collection can be arranged where security is guaranteed; the patient covers transport.'],
  ['Checked, twice', 'Internal quality control on every run, the NEQA external quality assurance programme, and consultants overseeing the work.'],
  ['Results, your way', 'Collect them in person, or receive them on WhatsApp or by email. Confidential from first to last.'],
];
const SWAP = [['blood tests', 'tubes', 'img'], ['malaria tests', 'petri', 'img'], ['genotype tests', 'microscope-close', 'img'], ['health checks', 'blood-draw2', 'img'], ['ultrasound', 'scan', 'ico'], ['blood banking', 'heart', 'ico']];
const SCATTER = [['plates', 0.18], ['tubes2', 0.32], ['coat', 0.12], ['portrait-b', 0.26], ['incubator', 0.3], ['centrifuge', 0.14], ['spectro', 0.22], ['blood-draw2', 0.1]];

const row = (icon, eyebrow, title, checks, btnHtml, mock) => `
        <article class="row" data-row>
          <p class="eyebrow" data-r>${ic(icon)}${eyebrow}</p>
          <h2 class="h2" data-r style="--d:.05s">${title}</h2>
          <ul class="checks" data-r style="--d:.1s">${checks.map((c) => `<li>${ic('check')}${c}</li>`).join('')}</ul>
          <div data-r style="--d:.15s">${btnHtml}</div>
          <div class="row__vis"><div class="stage" data-r="scale">${mock}</div></div>
        </article>`;

const MOCKS = {
  blood: `<div class="mock mock--c"><div class="mock__h">Blood group &amp; genotype <span>SAMPLE</span></div><div class="mock__b"><div class="opts"><i>A</i><i>B</i><i>AB</i><i class="on">O</i></div><div><div class="line2"><b>Rhesus factor</b><span class="pill pill--ok">Positive</span></div><div class="line2"><b>Genotype</b><span class="pill pill--ink">AA</span></div><div class="line2"><b>Haemoglobin</b><span>13.8 g/dL &middot; <span class="pill pill--ok" style="margin-left:4px">Normal</span></span></div></div></div></div>`,
  micro: `<div class="mock mock--c"><div class="mock__h">Culture &amp; sensitivity <span>SAMPLE</span></div><div class="mock__b"><div class="line2"><b>Organism grown</b><span>Example isolate</span></div><div><div class="line2"><b>Antibiotic A</b><span class="pill pill--ok">Sensitive</span></div><div class="line2"><b>Antibiotic B</b><span class="pill pill--ok">Sensitive</span></div><div class="line2"><b>Antibiotic C</b><span class="pill" style="background:#fff3dc;color:#96620a">Resistant</span></div></div><span class="mono" style="color:var(--mute)">Shows which drug to use</span></div></div>`,
  scan: `<div class="mock mock--c"><div class="mock__h">Obstetric ultrasound <span>SAMPLE</span></div><div class="mock__b"><div class="fan"><em>Live view</em><svg viewBox="0 0 400 260" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">${[40, 80, 120, 160, 200].map((r) => `<path d="M200 250 L${200 - r * 0.7} ${250 - r * 0.72} A${r} ${r} 0 0 1 ${200 + r * 0.7} ${250 - r * 0.72} Z" opacity="${(1 - r / 260).toFixed(2)}"/>`).join('')}<path class="scan-line" d="M200 250V50" stroke="#fff" stroke-width="1.4"/></svg></div><div class="line2"><b>Gestational age</b><span>Reported on scan</span></div><div class="line2"><b>Fetal wellbeing</b><span class="pill pill--ok">Assessed</span></div></div></div>`,
  pack: `<div class="mock mock--c"><div class="mock__h">Star health package <span>-8%</span></div><div class="mock__b"><div class="pk-mini"><div class="pk-mini__top"><h5>Pregnancy Care</h5><span class="off">8% off</span></div><span class="mute" style="font-size:13px">8 investigations, one visit</span></div><div>${['PCV and blood group', 'HIV, VDRL, HBV, HCV screening', 'Urinalysis', 'Obstetric ultrasound'].map((t) => `<div class="tgl"><i>${ic('check')}</i>${t}</div>`).join('')}</div></div></div>`,
  bank: `<div class="mock mock--c"><div class="mock__h">Ask about blood <span>24/7 LINE</span></div><div class="mock__b"><p class="mute" style="font-size:13px">Blood group needed</p><div class="opts"><i>A+</i><i class="on">O+</i><i>B+</i><i>AB+</i><i>A-</i><i>O-</i><i>B-</i><i>AB-</i></div><div class="line2"><b>Units</b><span>2</span></div><div class="btn btn--md" style="--bg:var(--ink);justify-self:stretch;pointer-events:none"><span class="btn__in">Call ${SITE.phones[0][0]}</span></div></div></div>`,
  results: `<div class="mock mock--c"><div class="mock__h">${SITE.name} <span>WHATSAPP</span></div><div class="mock__b chat"><div class="bub bub--me">Hello, is my malaria test ready?</div><div class="bub"><b>Your result is ready</b>Your report is attached. Please share it with your doctor.</div><div class="bub" style="display:flex;align-items:center;gap:10px">${ic('doc', 'x')}<span><b>Report.pdf</b>Sent just now</span></div></div></div>`,
};

const inl = (n, a = '') => `<span class="inl">${im(n, a).replace('loading="lazy" decoding="async"', 'loading="eager"')}</span>`;
const dn = (c) => esc(c.name.replace(' & Parasitology', '').replace(' & Infectious Disease', ''));

const FINDER = [
  ['checkup', 'Check-up', 'essential', 'blood-draw2', 'A routine look at the whole body.'],
  ['pregnancy', 'Pregnancy', 'pregnancy', 'blood-draw', 'Antenatal screening and an obstetric scan.'],
  ['fertility', 'Fertility', 'fertility', 'microscope-close', 'Both partners assessed in one visit.'],
  ['work', 'Work', 'preemployment', 'laptop', 'Medical fitness for a new job.'],
  ['school', 'School', 'school', 'portrait-b', 'Admission requirements, done fast.'],
];

const home = () => {
  const swapUnits = SWAP.map(([t, src, kind], i) => `<span class="swap__u${i === 0 ? ' is-cur' : ' is-pre'}"><span class="tile">${kind === 'img' ? `<img src="assets/img/${src}.webp" alt="" width="${DIM[src][0]}" height="${DIM[src][1]}">` : ic(src)}</span>${t}</span>`).join('');
  const deptImg = { haematology: 'scientist-micro2', chemistry: 'spectro', microbiology: 'petri', serology: 'kits', hormones: 'microscope-close', ultrasound: 'blood-draw' };
  const dept6 = CATS.filter((c) => c.id !== 'bloodbank').map((c, i) => `
        <a class="dcell" href="${DEPT_LINK(c)}" data-r style="--d:${(i % 3) * 0.07}s"><span class="dcell__ph" aria-hidden="true">${im(deptImg[c.id], '')}</span><span class="mono">${pad(i + 1)}</span><h3>${ic(DIC[c.id])}${dn(c)}${ic('arrow', 'arr')}</h3><p>${esc(c.blurb)}</p></a>`).join('');

  const who = [
    ['sky', 'Families and individuals', 'Walk in for a check-up, a genotype or a pregnancy test.', 'portrait-a', [['54', 'tests on the menu'], ['Walk-in', 'no request needed']], 'Walk-ins welcome', 'Bring a request if you have one. If not, just come in.', 'Browse the test menu', 'tests.html'],
    ['night', 'Clinics and hospitals', 'Refer patients, or send us samples for reporting you can rely on.', 'two-scientists', [['NEQA', 'external quality assurance'], ['Bonus', 'Diagnosis Aware referral bonus']], 'We report back', 'Accurate, timely and confidential results for your patients.', 'Become a partner', 'partners.html'],
    ['blue', 'Employers and schools', 'Pre-employment medicals, staff wellness and school admission checks.', 'staff', [['8%', 'off every package'], ['5-10', 'investigations per package']], 'Customisable', 'Staff wellness can be tailored to your organisation.', 'See the packages', 'packages.html'],
    ['ink', 'Couples and mothers', 'Fertility assessment and antenatal care, with ultrasound under one roof.', 'blood-draw2', [['AMH', 'and hormone profiles'], ['3', 'ultrasound scan types']], 'One visit', 'Labs and scans in the same place, reported together.', 'Fertility and antenatal', 'packages.html#fertility'],
  ].map(([tone, title, line, img, stats, nt, nb, cta, href]) => `
        <article class="wc wc--${tone}">
          <div class="wc__t"><h3>${title}</h3><p style="opacity:.85;max-width:20em">${line}</p><div class="wc__s">${stats.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>${btn(cta, { href, v: tone === 'sky' ? 'line' : 'light', size: 'md' })}</div>
          <div class="wc__p">${im(img, title)}</div>
          <div class="wc__n"><b>${nt}</b>${nb}</div>
        </article>`).join('');

  const rows = [
    row('drop', 'Haematology and chemistry', 'Blood counts, groups, genotype, liver and kidney tests.', ['Full blood count, blood group and genotype', 'Liver, kidney, lipid and blood sugar tests', 'Clear ranges shown beside every result', 'Reviewed by qualified Medical Laboratory Scientists'], btn('Explore haematology', { href: 'tests.html#haematology', v: 'line', size: 'md' }), MOCKS.blood),
    row('micro', 'Microbiology and serology', 'Find the infection. Know which drug treats it.', ['Malaria, typhoid, urine and stool tests', 'Culture and sensitivity for the right antibiotic', 'Confidential HIV, hepatitis and syphilis screening', 'Samples taken by trained staff'], btn('Explore microbiology', { href: 'tests.html#microbiology', v: 'line', size: 'md' }), MOCKS.micro),
    row('scan', 'Ultrasound imaging', 'Pelvic, obstetric and abdominal scans in a calm room.', ['Pregnancy confirmation, growth and wellbeing', 'Uterus, ovaries and pelvic structures', 'Liver, kidneys, gallbladder and more', 'Scans and lab tests under one roof'], btn('Explore ultrasound', { href: 'tests.html#ultrasound', v: 'line', size: 'md' }), MOCKS.scan),
    row('card', 'Star health packages', 'Nine bundles. <span class="mk">Eight percent off</span>, every time.', ['Executive wellness, fertility and pregnancy care', 'School medicals and pre-employment checks', 'Staff wellness, tailored to your organisation', 'Essential, advanced and elite health screens'], btn('See all packages', { href: 'packages.html', v: 'line', size: 'md' }), MOCKS.pack),
    row('heart', 'Blood bank', 'Screened blood, when it is urgent.', ['Safe, screened blood for emergency transfusion', 'Blood grouping and compatibility testing', 'Support for hospitals and maternity centres', 'Call or WhatsApp at any hour'], btn('About the blood bank', { href: 'blood-bank.html', v: 'line', size: 'md' }), MOCKS.bank),
    row('msg', 'Your results', 'Collect them, or get them on WhatsApp.', ['Collect in person', 'Receive them on WhatsApp', 'Or by email', 'Strictly confidential'], btn('Message the lab', { wa: 'Hello Suncare Medical Diagnostics, I have a question about my results.', size: 'md' }), MOCKS.results),
  ];
  const sheets = [MOCKS.blood, MOCKS.micro, MOCKS.scan, MOCKS.pack, MOCKS.bank, MOCKS.results].map((m, i) => `<div class="sheet${i === 0 ? ' is-on' : ''}" data-sheet="${i}"><div class="stage">${m}</div></div>`).join('');
  const quality = QUALITY.slice(0, 4).map(([t, d], i) => `<li data-r style="--d:${i * 0.06}s">${ic(['doc', 'shield', 'pulse', 'bolt'][i])}<h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');

  /* hero scenes: one per headline word */
  const photoScene = (img, alt, inner, eager) => `<div class="scene__ph">${im(img, alt, '', eager)}</div>${inner}`;
  const videoScene = (inner) => `<div class="scene__ph"><video class="scene__vid" muted loop playsinline preload="none" data-src="assets/video/lab-reel.mp4" poster="assets/img/team.webp" aria-hidden="true"></video></div>${inner}`;
  const scenes = [
    `<div class="scene is-on" data-scene="0" style="background-image:url(assets/img/sky-b.webp)">
        <div class="rep" aria-label="Illustrative laboratory report">
          <div class="rep__bar"><b>${ic('doc')}${SITE.name}</b><span>REPORT</span></div>
          <div class="rep__head"><h4>Full blood count</h4><p>SAMPLE REPORT<br>ILLUSTRATIVE VALUES</p></div>
          <div class="rep__t">
            <div class="rep__r rep__r--h"><span>Test</span><span>Result</span><span>Range</span><span></span></div>
            ${[['Haemoglobin', '13.8', 'g/dL', 52, 0], ['White cells', '6.2', 'x10⁹/L', 46, 0], ['Platelets', '254', 'x10⁹/L', 50, 0], ['PCV', '41', '%', 48, 0], ['ESR', '27', 'mm/hr', 84, 1]].map(([n, v, u, m, w]) => `<div class="rep__r"><b>${n}</b><span>${v} <em>${u}</em></span><span class="rng"><i style="left:${m}%"></i></span><span class="flag${w ? ' flag--w' : ''}">${w ? 'Review' : 'Normal'}</span></div>`).join('')}
          </div>
          <div class="rep__foot"><span>${ic('check')}Checked by a Medical Laboratory Scientist</span></div>
        </div>
        <div class="float float--wa"><i>${WA_SVG}</i><span><b>Result ready</b><small>Sent to WhatsApp</small></span></div>
        <div class="float float--photo">${im('scientist-microscope', 'A Suncare scientist at the microscope', '', true)}<span>Haematology bench</span></div>
      </div>`,
    `<div class="scene" data-scene="1">${photoScene('petri', 'Culture plates beside a Bunsen burner', `
        <div class="gcard gcard--bl"><p class="mono">Malaria parasite &middot; sample</p><div class="line2"><b>Result</b><span class="pill pill--ok">Not seen</span></div><div class="line2"><b>Sample</b><span>Finger-prick or EDTA blood</span></div></div>
        <div class="gcard gcard--tr"><p class="mono">Blood film</p><b style="font-weight:500">Reviewed under the microscope</b></div>`, true)}</div>`,
    `<div class="scene" data-scene="2" style="background-image:url(assets/img/sky-c.webp)">${MOCKS.blood.replace('mock mock--c', 'mock mock--l')}<div class="float float--photo">${im('microscope-close', 'Microscope close-up')}<span>Genotype bench</span></div></div>`,
    `<div class="scene" data-scene="3">${videoScene(`<div class="mock mock--bl"><div class="mock__h">Star health package <span>-8%</span></div><div class="mock__b"><div class="pk-mini"><div class="pk-mini__top"><h5>Essential Health Check</h5><span class="off">8% off</span></div></div>${['Full blood count, malaria, widal', 'HIV, hepatitis and urine tests', 'Lipid profile and ultrasound'].map((t) => `<div class="tgl"><i>${ic('check')}</i>${t}</div>`).join('')}</div></div>`)}</div>`,
    `<div class="scene" data-scene="4" style="background-image:url(assets/img/sky-a.webp)">${MOCKS.scan}</div>`,
    `<div class="scene" data-scene="5">${photoScene('tubes', 'Screened sample tubes', MOCKS.bank.replace('mock mock--c', 'mock mock--r'))}</div>`,
  ].join('');

  const finder = FINDER.map(([id, label, pk, img, line], i) => {
    const k = PACKAGES.find((x) => x.id === pk);
    return `
        <div class="fp${i === 0 ? ' is-on' : ''}" id="fp-${id}" role="tabpanel" aria-labelledby="ft-${id}"${i ? ' hidden' : ''}>
          <div class="fp__t">
            <p class="mono">${esc(k.tag)} &middot; ${k.tests.length} investigations &middot; 8% off</p>
            <h3 class="h2">${esc(k.name)}</h3>
            <p class="lead">${line} Suitable for ${k.for.slice(0, 2).map((x) => x.toLowerCase()).join(' and ')}.</p>
            <ul class="tags">${k.tests.map((t, j) => `<li style="--i:${j}">${esc(t)}</li>`).join('')}</ul>
            <div class="btn-row">${btn('Book this package', { wa: `Hello Suncare Medical Diagnostics, I'd like to book the ${k.name} package.`, size: 'lg' })}${btn('Full details', { href: `packages.html#${k.id}`, v: 'line', size: 'lg', ico: false })}</div>
          </div>
          <div class="fp__p">${im(img, label)}<span class="fp__off">8% off</span></div>
        </div>`;
  }).join('');

  const journey = [
    ['building', 'Walk in, or be referred', 'No doctor\'s request is needed, but if you have one, bring it. Walk-ins and referrals are both welcome.'],
    ['blood-draw', 'A calm, clean sample room', 'Samples are taken by trained staff. Home collection can be arranged where security is guaranteed; the patient covers transport.'],
    ['scientist-micro2', 'Checked, twice', 'Internal quality control on every run, the NEQA external programme, and consultants overseeing the work.'],
    ['laptop', 'Results, your way', 'Collect them in person, or receive them on WhatsApp or by email. Confidential from first to last.'],
  ].map(([img, t, d], i) => `
        <li class="jst" data-r style="--d:${i * 0.06}s"><span class="jst__dot">${pad(i + 1)}</span><div class="jst__ph">${im(img, t)}</div><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');

  return `
  <header class="hero" id="top">
    <div class="shell hero__grid">
      <div class="hero__copy">
        <p class="status" data-open-status data-r="fade"><span class="dot"></span><span data-open-label>Open now</span><span data-open-sub>${HOURS}</span></p>
        <h1 class="h1" data-r>Run <span class="swap" data-swap>${swapUnits}</span> from one <em class="sf">trusted</em> laboratory in Uromi.</h1>
        <p class="lead hero__sub" data-r style="--d:.1s">Blood tests, ultrasound and a blood bank, run by qualified Medical Laboratory Scientists on Old Agbor Road. Walk in, or come with a referral.</p>
        <div class="btn-row" data-r style="--d:.18s">${btn('Book on WhatsApp', { wa: 'Hello Suncare Medical Diagnostics, I would like to book a test.', size: 'lg' })}${btn('Browse ' + TESTS.length + ' tests', { href: 'tests.html', v: 'line', size: 'lg', ico: false })}</div>
        <div class="hero__fine" data-r style="--d:.26s"><span>${ic('users')}Walk-ins and referrals</span><span>${ic('msg')}Results on WhatsApp</span><span>${ic('card')}Cash, transfer or POS</span></div>
      </div>
      <div class="stage" data-stage data-scenes data-r="fade">
        ${scenes}
        <div class="scene__nav" role="group" aria-label="Show a service">${SWAP.map(([t], i) => `<button type="button" class="tk${i === 0 ? ' is-on' : ''}" data-tk="${i}" aria-label="Show ${t}"><i></i></button>`).join('')}</div>
      </div>
    </div>
  </header>

  ${tick(['Full blood count', 'Malaria parasite', 'Genotype', 'Blood group', 'Liver function', 'Kidney function', 'Lipid profile', 'Urinalysis', 'HbA1c', 'Semen analysis', 'Thyroid panel', 'Pelvic ultrasound', 'Culture and sensitivity'], 'drop')}

  <section class="manifesto" aria-label="Why a laboratory matters">
    <div class="shell">
      <p class="eyebrow" data-r>${ic('pulse')}Why a lab matters</p>
      <p class="manifesto__t" data-words>Healthcare decisions are only as good as the ${inl('tubes')} laboratory results behind them. We make sure those results are <em class="sf">accurate, ${inl('scientist-micro2')} timely and dependable.</em></p>
    </div>
  </section>

  <section class="shell" aria-label="At a glance">
    <div class="stats">
      <div class="stat" data-r>${ic('tube')}<b><span data-count="${TESTS.length}">0</span><small>tests</small></b><p>on our menu, from a single malaria test to a full organ panel.</p></div>
      <div class="stat" data-r style="--d:.08s">${ic('card')}<b><span data-count="8">0</span><small>% off</small></b><p>on every one of our nine star health packages.</p></div>
      <div class="stat" data-r style="--d:.16s">${ic('phone')}<b><span data-count="3">0</span><small>lines</small></b><p>answered 24 hours a day, every day of the year.</p></div>
    </div>
  </section>

  <section class="sec" aria-labelledby="dep-h">
    <div class="shell">
      <div class="lede" data-r><span class="tile">${im('tubes', '')}</span><h2 class="h2" id="dep-h">Test. Scan. Bank. <em class="sf">Everything in between.</em></h2></div>
      <div class="dgrid">${dept6}</div>
    </div>
  </section>

  <section class="story" aria-label="What we do">
    <div class="shell story__grid">
      <div class="story__rows" data-rows>${rows.join('')}</div>
      <div class="story__stage" aria-hidden="true"><div class="sheetwrap" data-sheets>${sheets}<div class="sheetdots">${rows.map((_, i) => `<i${i === 0 ? ' class="is-on"' : ''}></i>`).join('')}</div></div></div>
    </div>
  </section>

  <section class="sec finder" aria-labelledby="fd-h">
    <div class="shell">
      <div class="finder__head">
        <h2 class="h2" id="fd-h" data-r>What do you need<br><span class="mute">tested?</span></h2>
        <div class="seg" role="tablist" aria-label="Choose a reason" data-seg data-r style="--d:.1s"><span class="seg__i" aria-hidden="true"></span>${FINDER.map(([id, label], i) => `<button type="button" role="tab" id="ft-${id}" aria-controls="fp-${id}" aria-selected="${i === 0}" data-fp="${id}"${i === 0 ? ' class="is-on"' : ''}>${label}</button>`).join('')}</div>
      </div>
      <div class="finder__panels" data-panels data-r="fade">${finder}</div>
    </div>
  </section>

  <section class="who" aria-labelledby="who-h">
    <div class="shell who__head"><h2 class="h2" id="who-h" data-r>Built for everyone<br><span class="mute">who needs an answer.</span></h2><div class="arrows" data-r><button type="button" class="arrow" data-who="-1" aria-label="Previous">${ic('arrow')}</button><button type="button" class="arrow" data-who="1" aria-label="Next">${ic('arrow')}</button></div></div>
    <div class="who__track" data-track data-cursor="Drag">${who}</div>
  </section>

  <section class="sec journey" aria-labelledby="jr-h">
    <div class="shell">
      <h2 class="h2" id="jr-h" data-r>Follow a sample,<br><span class="mute">from the door to your result.</span></h2>
      <ol class="jr" data-journey><span class="jr__line" aria-hidden="true"><i></i></span>${journey}</ol>
      <div class="paybar" data-r><span class="mono">We accept</span><span class="pill">Cash</span><span class="pill">Bank transfer</span><span class="pill">POS</span></div>
    </div>
  </section>

  <section class="trust" aria-labelledby="tr-h">
    <div class="shell trust__grid">
      <div class="tgrid" data-r="scale">
        <div class="tgrid__sky"></div>
        <div class="tgrid__ph">${im('wall', 'Framed registration certificates on the wall at Suncare')}</div>
        <h2 class="tgrid__h" id="tr-h">Reliable from the <em class="sf">ground up.</em></h2>
        <div class="tgrid__ph2">${im('incubator', 'A scientist loading the incubator')}</div>
        <div class="tgrid__e">CAC registered</div><div class="tgrid__e">MLSCN registered</div><div class="tgrid__e">NEQA participant</div>
      </div>
      <div><ul class="tlist">${quality}</ul><div style="margin-top:28px" data-r>${btn('About the lab', { href: 'about.html', v: 'line', size: 'md' })}</div></div>
    </div>
  </section>

  <section class="scatter" aria-labelledby="sc-h">
    ${SCATTER.map(([n, s], i) => `<div class="sc sc--${i + 1}" data-speed="${s}">${im(n, '').replace('loading="lazy" decoding="async"', 'loading="eager" decoding="sync"')}</div>`).join('')}
    <div class="shell scatter__in">
      <h2 class="ed" id="sc-h" data-r>Real people, real equipment, <em>one careful team.</em></h2>
      <div class="scatter__p" data-r style="--d:.1s"><p>Every result starts with a person who is trained to get it right. Meet the scientists, the analysers and the rooms where your sample goes.</p><p class="mute" style="font-size:14px">Director: ${SITE.director.name} (${SITE.director.creds})</p>${btn('See the gallery', { href: 'gallery.html', v: 'line', size: 'md' })}</div>
    </div>
  </section>

  <section class="visit" aria-labelledby="visit-h">
    <div class="visit__bg" data-par>${im('building', 'The Suncare Medical Diagnostics building on Old Agbor Road, Uromi')}</div>
    <div class="shell visit__in">
      <div class="vcard" data-r="scale">
        <p class="eyebrow">${ic('pin')}Find us</p>
        <h2 class="h2" id="visit-h">Come in. We are at <em class="sf">Idijie Junction.</em></h2>
        <dl class="vcard__l">
          <div><dt>Address</dt><dd>${SITE.street}, ${SITE.city}, ${SITE.region}</dd></div>
          <div><dt>Lab hours</dt><dd>${SITE.hours.days}, ${SITE.hours.open} to ${SITE.hours.close}</dd></div>
          <div><dt>Call, any hour</dt><dd class="vcard__ph">${phoneLinks()}</dd></div>
        </dl>
        <div class="btn-row">${btn('Get directions', { href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapQuery)}`, size: 'md' })}${btn('Contact', { href: 'contact.html', v: 'line', size: 'md', ico: false })}</div>
      </div>
    </div>
  </section>

  <section class="pband" aria-labelledby="pt-h">
    <div class="pband__bg" aria-hidden="true"></div>
    <div class="pband__in">
      <div class="pband__l"><p class="eyebrow" style="color:rgba(255,255,255,.8)">${ic('heart')}For clinics, pharmacies and organisations</p><h2 class="h2" id="pt-h" data-r>Refer with us. Earn the <em class="sf">Diagnosis Aware Bonus.</em></h2><p>Partners who refer patients and help raise awareness of quality laboratory diagnosis are eligible for a referral bonus. We are also open to HMO partnerships.</p>${btn('Become a partner', { href: 'partners.html', v: 'light' })}</div>
      <div class="pband__r" data-r="clip">${im('staff', 'Two members of the Suncare team at work')}</div>
    </div>
    ${tick(PARTNER_TYPES, 'heart')}
  </section>

  <section class="faq" aria-labelledby="f-h">
    <div class="shell faq__grid">
      <div class="faq__l"><h2 class="h2" id="f-h" data-r>Frequently<br><em class="sf">asked questions</em></h2><p class="lead" data-r>Hours, results, payments and referrals, all in one place.</p>${btn('All FAQs', { href: 'faq.html', v: 'line', size: 'md', ico: false })}</div>
      <div class="faq__r">${faqHtml(FAQ_HOME.slice(0, 6), 'h')}</div>
    </div>
  </section>

  ${ctaBlock('Book a test.<br>Ask anything.', 'Hello Suncare Medical Diagnostics, I would like to book a test.')}
  `;
};

/* ------------------------------------------------------------ INNER */
const testsPage = () => {
  const catName = Object.fromEntries(CATS.map((c) => [c.id, c.name]));
  let no = 0;
  const groups = CATS.map((c, gi) => {
    const list = TESTS.filter((t) => t.cat === c.id);
    const rows = list.map((t) => {
      no++;
      return `
      <article class="t" id="${t.id}" data-cat="${t.cat}" data-s="${esc((t.name + ' ' + t.aka + ' ' + catName[t.cat] + ' ' + t.desc).toLowerCase())}">
        <h3><button class="t__q" type="button" id="${t.id}-b" aria-expanded="false" aria-controls="${t.id}-p"><span class="t__n">${pad(no)}</span><span class="t__name">${esc(t.name)}</span><span class="t__cat">${esc(catName[t.cat])}</span><span class="t__price" data-price-test="${t.id}" hidden></span><span class="acc__i" aria-hidden="true"></span></button></h3>
        <div class="t__a" id="${t.id}-p" role="region" aria-labelledby="${t.id}-b"><div><div class="t__body">
          <p>${esc(t.desc)}</p>
          <dl class="t__meta"><div><dt>Sample</dt><dd>${esc(t.sample)}</dd></div><div><dt>Preparation</dt><dd>${esc(t.prep)}</dd></div><div><dt>Department</dt><dd>${esc(catName[t.cat])}</dd></div></dl>
          <div>${btn('Request on WhatsApp', { wa: `Hello Suncare Medical Diagnostics, I'd like to request: ${t.name}.`, size: 'md' })}</div>
        </div></div></div>
      </article>`;
    }).join('');
    return `
    <section class="group" id="${c.id}" aria-labelledby="${c.id}-h">
      <header class="group__head"><span class="mono">${pad(gi + 1)} / ${pad(CATS.length)}</span><h2 class="h2" id="${c.id}-h">${esc(c.name)}</h2><p>${esc(c.blurb)} (${list.length})</p></header>${rows}
    </section>`;
  }).join('');
  return `${phero('Test menu', 'Every test.<br><span class="mute">One search away.</span>', `${TESTS.length} investigations across seven departments. Open any test to see what it detects, the sample needed and how to prepare.`)}
  <section class="tools"><div class="shell">
    <div class="search">${ic('pulse')}<label class="vh" for="q">Search tests</label><input id="q" type="search" placeholder="Search: malaria, genotype, thyroid, pregnancy" autocomplete="off" data-search></div>
    <div class="chipbar" role="group" aria-label="Filter by department"><button class="chip is-on" type="button" data-cat="all">All</button>${CATS.map((c) => `<button class="chip" type="button" data-cat="${c.id}">${esc(c.name)}</button>`).join('')}</div>
    <p class="count" aria-live="polite"><b data-count-out>${TESTS.length}</b> tests shown</p>
  </div></section>
  <section class="shell tests" data-tests>${groups}<p class="empty" data-empty hidden>No match. Ask us on WhatsApp: we run more tests than we can list.</p></section>
  ${ctaBlock('Not listed?<br>Ask us.', 'Hello Suncare Medical Diagnostics, do you run this test: ')}`;
};

const AUD = { executive: 'adults', fertility: 'couples', pregnancy: 'women', school: 'school', preemployment: 'work', staff: 'orgs', essential: 'adults', advanced: 'adults', elite: 'adults' };
const packagesPage = () => `${phero('Packages', 'Nine health packages.<br><span class="mute">Eight percent off.</span>', 'Designed around the disease burden and health-seeking habits of semi-urban Nigeria: preventive screening, disease detection, fertility, maternal care, occupational health and executive wellness.')}
  <section class="tools"><div class="shell"><div class="chipbar" role="group" aria-label="Filter packages">${[['all', 'All packages'], ['adults', 'Adults and families'], ['couples', 'Couples'], ['women', 'Pregnancy'], ['school', 'School'], ['work', 'Employment'], ['orgs', 'Organisations']].map(([k, l], i) => `<button class="chip${i === 0 ? ' is-on' : ''}" type="button" data-aud="${k}">${l}</button>`).join('')}</div></div></section>
  <section class="shell pk-list" data-pk-list>
    ${PACKAGES.map((k, i) => `
    <article class="pkx" id="${k.id}" data-aud="${AUD[k.id]}" data-r>
      <div class="pkx__head"><div><span class="mono">${pad(i + 1)} &middot; ${esc(k.tag)}</span><h2 class="h2">${esc(k.name)}</h2></div><span class="pkx__tags"><span class="pkx__price" data-price-pkg="${k.id}" hidden></span><span class="pkx__off">8% off</span></span></div>
      <div class="pkx__body">
        <div><span class="mono">Includes (${k.tests.length})</span><ul class="tags">${k.tests.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
        <div><span class="mono">Suitable for</span><ul class="plain">${k.for.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
        <div><span class="mono">Benefits</span><ul class="plain">${k.benefits.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>${btn('Book this package', { wa: `Hello Suncare Medical Diagnostics, I'd like to book the ${k.name} package.`, size: 'md' })}</div>
      </div>
    </article>`).join('')}
  </section>
  ${ctaBlock('Need a custom<br>bundle?', 'Hello Suncare Medical Diagnostics, we would like a customised staff health package.')}`;

const artSvg = '<svg viewBox="0 0 400 300" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' + [60, 110, 160, 210, 260].map((r) => `<path d="M200 290 L${200 - r * 0.62} ${290 - r * 0.78} A${r} ${r} 0 0 1 ${200 + r * 0.62} ${290 - r * 0.78} Z" opacity="${(1 - r / 330).toFixed(2)}"/>`).join('') + '</svg>';
const servicesPage = () => `${phero('Services', 'Seven departments.<br><span class="mute">One roof.</span>', 'Laboratory testing, ultrasound and blood banking together, so a single visit can answer more than one question.', im('scientist-micro2', 'A scientist at the microscope', '', true))}
  <section>
    ${CATS.map((c, i) => `
    <article class="svc ${i % 2 ? 'svc--r' : ''}" id="${c.id}-d">
      <div class="shell svc__in">
        <div class="svc__img" data-r="clip">${c.img ? im(c.img, c.name) : `<div class="svc__art">${artSvg}</div>`}</div>
        <div class="svc__txt"><p class="mono">${pad(i + 1)} / ${pad(CATS.length)}</p><h2 class="h2" data-r>${esc(c.name)}</h2><p data-r>${esc(c.long)}</p>
          <ul class="tags" data-r>${TESTS.filter((t) => t.cat === c.id).slice(0, 8).map((t) => `<li>${esc(t.name.replace(/ \(.*$/, ''))}</li>`).join('')}</ul>
          ${btn(c.id === 'bloodbank' ? 'About the blood bank' : 'Open in the test menu', { href: DEPT_LINK(c), v: 'line', size: 'md' })}</div>
      </div>
    </article>`).join('')}
  </section>
  <section class="sec"><div class="shell how" style="padding-block:0"><div><p class="eyebrow">${ic('home')}The environment</p><h2 class="h2" data-r style="margin-top:18px">Modern workflow.<br><span class="mute">Calm surroundings.</span></h2></div>
    <ul class="bb" style="padding:0">${['A clean, serene and patient-friendly facility', 'Modern laboratory workflow and prompt turnaround', 'Strict confidentiality of patient information', '24-hour solar power for uninterrupted operations', 'A waiting area for patients and companions'].map((t) => `<li data-r>${ic('check')}${t}</li>`).join('')}</ul></div></section>
  ${ctaBlock('Bring your<br>request.', 'Hello Suncare Medical Diagnostics, I would like to do a test.')}`;

const bloodPage = () => `${phero('Blood bank', 'When it is urgent,<br><span class="mute">call us.</span>', 'Safe, screened blood for emergency transfusion, with proper grouping and compatibility testing. Call or WhatsApp at any hour.', im('tubes', 'Screened sample tubes in a rack', '', true))}
  <section class="shell bb"><div><p class="eyebrow">${ic('heart')}What the unit provides</p><h2 class="h2" data-r style="margin-top:18px">Blood,<br><span class="mute">ready.</span></h2></div>
    <ul>${['Safe, screened blood', 'Readily available blood for emergency transfusions', 'Proper blood grouping and compatibility testing', 'Reliable support for hospitals, maternity centres and emergency care providers'].map((t) => `<li data-r>${ic('check')}${t}</li>`).join('')}</ul></section>
  <section class="nightsec" data-night><div class="shell"><p class="mono" style="color:rgba(255,255,255,.55)">To ask about blood</p><h2 class="h2" data-r>Call with the blood group and units needed.</h2>
    <div class="bigph" data-r>${SITE.phones.map((x) => `<a href="tel:${x[1]}">${x[0]}</a>`).join('')}</div>
    <div data-r>${btn('WhatsApp the blood bank', { wa: 'Hello Suncare Medical Diagnostics, I need to ask about blood availability. Blood group: ___  Units: ___', v: 'sky', size: 'lg' })}</div>
    <p class="mute" data-r>In a life-threatening emergency, go to the nearest emergency facility straight away while you call.</p></div></section>
  <section class="faq"><div class="shell faq__grid"><div class="faq__l"><h2 class="h2" data-r>Blood bank<br>FAQs</h2></div><div class="faq__r">${faqHtml(FAQ_BLOOD, 'b')}</div></div></section>`;

const partnersPage = () => `${phero('Partners', 'Your trusted<br><span class="mute">diagnostic partner.</span>', 'We invite hospitals, practitioners, nursing homes, pharmacies, schools, banks, corporate organisations, NGOs, HMOs and faith-based organisations to partner with us.', im('staff', 'Two members of the Suncare team at work', '', true))}
  <section class="shell how"><div><p class="eyebrow">${ic('users')}How it works</p><h2 class="h2" data-r style="margin-top:18px">Refer. We report.<br><span class="mute">You are rewarded.</span></h2></div>
    <ol>${[['Introduce patients', 'Refer patients, or send samples to us, and help raise awareness of quality laboratory diagnosis in your community.'], ['We deliver the result', 'Accurate, timely, confidential reports, backed by internal quality control and NEQA participation.'], ['Earn the bonus', 'Partners who refer patients are eligible for our referral / Diagnosis Aware Bonus. Terms are agreed with the lab directly.']].map(([t, d], i) => `<li data-r><span>${pad(i + 1)}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></section>
  <section class="pband" aria-label="Who can partner" style="margin-bottom:clamp(60px,8vw,120px)"><div class="pband__bg" aria-hidden="true"></div><div class="pband__in" style="grid-template-columns:1fr"><h2 class="h2" data-r>Anyone who cares about early diagnosis.</h2></div>${tick(PARTNER_TYPES, 'heart')}</section>
  <section class="shell pform"><div class="pform__l"><p class="eyebrow">${ic('msg')}Start the conversation</p><h2 class="h2" data-r>Tell us about your organisation.</h2><p class="lead">We are also open to HMO and insurance partnerships. Send a note and we will reply on WhatsApp.</p></div>
    <form class="form" data-wa-form data-wa-intro="Hello Suncare Medical Diagnostics, we are interested in a partnership.">
      <label>Organisation<input name="Organisation" required autocomplete="organization"></label>
      <label>Contact person<input name="Contact person" required autocomplete="name"></label>
      <label>Phone<input name="Phone" type="tel" required autocomplete="tel"></label>
      <label>How would you like to work with us?<textarea name="Message" rows="4"></textarea></label>
      <button class="btn btn--lg" type="submit" data-magnetic><span class="btn__fill"></span><span class="btn__in"><span class="btn__txt"><span>Send on WhatsApp</span><span aria-hidden="true">Send on WhatsApp</span></span>${ic('arrow', 'btn__ico')}</span></button>
    </form></section>`;

const aboutPage = () => `${phero('About', 'Accurate results<br><span class="mute">save lives.</span>', 'Suncare Medical Diagnostics is a registered laboratory in Uromi committed to accurate, timely, affordable and dependable diagnostic services that help clinicians make informed medical decisions.', im('team', 'The Suncare laboratory team', '', true))}
  <section class="sec"><div class="shell"><p class="eyebrow">${ic('pulse')}Our commitment</p><p class="h2" data-r style="margin-top:20px;max-width:18em">Every laboratory result influences a critical clinical decision. We deliver results that are <span class="mute">accurate, timely and dependable, through a culture of quality and continuous improvement.</span></p></div></section>
  <section class="shell dir"><div class="dir__img" data-r="clip">${im('director', 'The Director of Suncare Medical Diagnostics at work')}</div>
    <div class="dir__txt"><p class="eyebrow">${ic('users')}Leadership</p><h2 class="h2" data-r>${SITE.director.name}</h2><p class="dir__cred">${SITE.director.role} &middot; ${SITE.director.creds}</p><p>The laboratory is staffed by well-trained and qualified Medical Laboratory Scientists and laboratory personnel committed to professionalism, ethical practice and continuous improvement.</p><p>Experienced Medical Laboratory Consultants provide independent oversight, technical review and periodic evaluation of laboratory operations.</p></div></section>
  <section class="trust"><div class="shell trust__grid"><div><p class="eyebrow">${ic('shield')}Quality and compliance</p><h2 class="h2" data-r style="margin-top:18px">Registered.<br><span class="mute">Reviewed. Reliable.</span></h2></div><ul class="tlist">${QUALITY.map(([t, d], i) => `<li data-r>${ic(['doc', 'shield', 'pulse', 'users', 'bolt', 'shield'][i])}<h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ul></div></section>
  ${ctaBlock('Let\'s work<br>together.', 'Hello Suncare Medical Diagnostics, I would like to know more.')}`;

const GALLERY_ALL = [
  ['team', 'The Suncare laboratory team'], ['scientist-microscope', 'Scientist at the microscope'], ['tubes', 'Rack of sample tubes'], ['petri', 'Culture plates'], ['spectro', 'Spectrophotometer'], ['blood-draw', 'Blood sample collection'], ['incubator', 'Loading the incubator'], ['sign', 'The signboard'],
  ['building', 'The building on Old Agbor Road'], ['microscope-close', 'Microscope close-up'], ['centrifuge', 'Centrifuge'], ['plates', 'Slide tray'], ['staff', 'Staff at work'], ['laptop', 'Reporting results'], ['portrait-a', 'A member of the team'], ['portrait-b', 'A member of the team'],
  ['two-scientists', 'Two scientists at the bench'], ['kits2', 'Test kits in stock'], ['waterbath', 'Water bath and analyser'], ['draw-hand', 'Collection, close-up'], ['microscope', 'Microscope'], ['tubes2', 'Sample tubes'], ['coat', 'At the bench'], ['team2', 'Three members of the team'],
];
const galleryPage = () => `${phero('Gallery', 'Inside<br><span class="mute">the lab.</span>', 'Real photographs from Suncare Medical Diagnostics: the team, the equipment and the rooms where your results begin.')}
  <section class="shell gall">${GALLERY_ALL.map(([n, a], i) => `<button class="gi" type="button" data-lb="assets/img/${n}.webp" data-alt="${esc(a)}" data-r style="--d:${(i % 3) * 0.06}s">${im(n, a)}<span class="gi__c">${esc(a)}</span></button>`).join('')}</section>`;

const contactPage = () => `${phero('Contact', 'Say hello.<br><span class="mute">We answer.</span>', 'Call, message or walk in. The lab is open Monday to Saturday, and our lines are answered at any hour.')}
  <section class="shell contact">
    <div>
      <div class="ci"><p class="mono">Call</p><div class="ci__ph">${phoneLinks()}</div><p class="mute">Lines answered 24 hours, every day.</p></div>
      <div class="ci"><p class="mono">WhatsApp</p><p><a class="u" href="${wa('')}" target="_blank" rel="noopener">${SITE.phoneDisplay}</a></p></div>
      <div class="ci"><p class="mono">Visit</p><address>${SITE.street}<br>${SITE.city}, ${SITE.region}<br>Landmark: ${SITE.landmark}</address></div>
      <div class="ci"><p class="mono">Lab hours</p><p>${SITE.hours.days}<br><b style="font-weight:500">${SITE.hours.open} to ${SITE.hours.close}</b>, including public holidays.</p></div>
      <div class="ci"><p class="mono">Good to know</p><ul class="plain"><li>Walk-ins and referrals welcome</li><li>Results by collection, WhatsApp or email</li><li>Pay by cash, transfer or POS</li><li>Waiting area available</li></ul></div>
    </div>
    <div class="contact__r">
      <form class="form" data-wa-form data-wa-intro="Hello Suncare Medical Diagnostics,">
        <h2 class="h3">Send a message on WhatsApp</h2>
        <label>Your name<input name="Name" required autocomplete="name"></label>
        <label>Phone<input name="Phone" type="tel" autocomplete="tel"></label>
        <label>How can we help?<textarea name="Message" rows="5" required></textarea></label>
        <button class="btn btn--lg" type="submit" data-magnetic><span class="btn__fill"></span><span class="btn__in"><span class="btn__txt"><span>Open WhatsApp</span><span aria-hidden="true">Open WhatsApp</span></span>${ic('arrow', 'btn__ico')}</span></button>
      </form>
    </div>
  </section>
  <section class="map"><iframe title="Map of Suncare Medical Diagnostics, Uromi" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&output=embed"></iframe></section>`;

const faqPage = () => `${phero('FAQs', 'Questions,<br><span class="mute">answered.</span>', 'Opening hours, results, payments, referrals and more.')}
  <section class="faq"><div class="shell faq__grid"><div class="faq__r faq__r--wide">${faqHtml(FAQ_HOME, 'h')}</div></div></section>
  ${ctaBlock('Still wondering?<br>Ask the lab.', 'Hello Suncare Medical Diagnostics, I have a question.')}`;

const notFound = () => `<header class="phero phero--full"><div class="shell phero__grid"><div><p class="mono">Error 404</p><h1 class="h1" data-r style="margin-top:20px">Lost the<br><span class="mute">sample?</span></h1><p class="lead" style="margin:24px 0">This page could not be found.</p>${btn('Back home', { href: 'index.html', size: 'lg' })}</div></div></header>`;

const legalPage = (title, mute, sub, sections) => () => `${phero(title, `${title}<br><span class="mute">${mute}</span>`, sub)}
  <section class="legal"><div class="shell legal__in">
    <nav class="legal__toc" aria-label="On this page"><p class="mono">On this page</p><ol>${sections.map(([h], i) => `<li><a href="#s${i + 1}">${esc(h)}</a></li>`).join('')}</ol></nav>
    <div class="legal__body">
      <p class="mono legal__date">Last updated ${LEGAL_UPDATED}</p>
      ${sections.map(([h, ps], i) => `<section id="s${i + 1}"><h2><span class="mono">${pad(i + 1)}</span>${esc(h)}</h2>${ps.map((x) => `<p>${x}</p>`).join('')}</section>`).join('\n      ')}
    </div>
  </div></section>`;

/* --------------------------------------------------------------------- list */

const base = (o) => ({ sitemap: 0.7, ...o });
export const pages = [
  base({ key: 'home', out: 'index.html', path: '/', sitemap: 1.0, cls: 'is-home',
    title: 'Suncare Medical Diagnostics | Medical Laboratory in Uromi, Edo State',
    description: 'Suncare Medical Diagnostics: medical laboratory, ultrasound and blood bank at 68 Old Agbor Road, Uromi, Edo State. Blood tests, malaria, genotype, health packages. Walk in or call.',
    keywords: 'medical laboratory Uromi, diagnostic centre Uromi, best laboratory in Edo State, blood bank Uromi, malaria test Uromi, genotype test Uromi, ultrasound Uromi, health screening Uromi, Suncare Medical Diagnostics',
    preload: '<link rel="preload" as="image" href="assets/img/scientist-microscope.webp" fetchpriority="high">',
    ld: () => faqLd(FAQ_HOME, SITE.url + '/') + '\n' + ld({ '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE.url}/#website`, url: SITE.url, name: SITE.name, inLanguage: 'en-NG', publisher: { '@id': `${SITE.url}/#lab` } }),
    body: home }),
  base({ key: 'tests', out: 'tests.html', path: '/tests.html', sitemap: 0.9,
    title: 'Laboratory Test Menu | FBC, Malaria, Genotype, LFT, KFT | Suncare Uromi',
    description: 'Search every laboratory test and ultrasound scan at Suncare Medical Diagnostics, Uromi: haematology, chemistry, malaria, urinalysis, serology, hormones and more.',
    keywords: 'laboratory tests Uromi, full blood count Uromi, malaria test Uromi, genotype test Uromi, blood group test Uromi, liver function test Edo State, kidney function test Edo State, hormone tests Edo State',
    ld: () => crumbLd([['Home', '/'], ['Test menu', '/tests.html']]) + '\n' + ld({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Laboratory test menu', url: `${SITE.url}/tests.html`, about: { '@id': `${SITE.url}/#lab` }, mainEntity: { '@type': 'ItemList', numberOfItems: TESTS.length, itemListElement: TESTS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: `${SITE.url}/tests.html#${t.id}` })) } }),
    body: testsPage }),
  base({ key: 'packages', out: 'packages.html', path: '/packages.html', sitemap: 0.9,
    title: 'Health Screening Packages in Uromi | 8% Off | Suncare Medical Diagnostics',
    description: 'Nine star health packages at 8% off: executive wellness, fertility, pregnancy care, school medical, pre-employment, staff wellness and comprehensive screening in Uromi, Edo State.',
    keywords: 'health screening Uromi, executive health check Uromi, pre-employment medical Uromi, school medical test Uromi, antenatal tests Uromi, fertility test Uromi, medical checkup Edo State',
    ld: () => crumbLd([['Home', '/'], ['Packages', '/packages.html']]) + '\n' + ld({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Star health packages', url: `${SITE.url}/packages.html`, mainEntity: { '@type': 'ItemList', itemListElement: PACKAGES.map((k, i) => ({ '@type': 'ListItem', position: i + 1, name: k.name, url: `${SITE.url}/packages.html#${k.id}` })) } }),
    body: packagesPage }),
  base({ key: 'services', out: 'services.html', path: '/services.html', sitemap: 0.9,
    title: 'Laboratory & Ultrasound Services in Uromi | Suncare Medical Diagnostics',
    description: 'Haematology, clinical chemistry, microbiology, serology, hormones, ultrasound and blood banking under one roof at Suncare Medical Diagnostics, Uromi, Edo State.',
    keywords: 'laboratory services Uromi, medical laboratory Edo State, haematology Uromi, ultrasound scan Uromi, clinical chemistry Uromi, microbiology Uromi, diagnostic centre Uromi',
    ld: () => crumbLd([['Home', '/'], ['Services', '/services.html']]),
    body: servicesPage }),
  base({ key: 'blood-bank', out: 'blood-bank.html', path: '/blood-bank.html', sitemap: 0.9,
    title: 'Blood Bank in Uromi, Edo State | Screened Blood for Emergencies | Suncare',
    description: 'Safe, screened blood for emergency transfusion in Uromi, Edo State, with blood grouping and compatibility testing. Call or WhatsApp Suncare Medical Diagnostics at any hour.',
    keywords: 'blood bank Uromi, blood bank Edo State, emergency blood Uromi, blood availability Uromi, blood crossmatching Uromi, blood group test Uromi',
    ld: () => crumbLd([['Home', '/'], ['Blood bank', '/blood-bank.html']]) + '\n' + faqLd(FAQ_BLOOD, SITE.url + '/blood-bank.html'),
    body: bloodPage }),
  base({ key: 'partners', out: 'partners.html', path: '/partners.html', sitemap: 0.7,
    title: 'Partner With Us | Referral & Diagnosis Aware Bonus | Suncare Medical Diagnostics',
    description: 'Hospitals, clinics, pharmacies, schools, banks, NGOs, HMOs and organisations: partner with Suncare Medical Diagnostics in Uromi and earn a referral / Diagnosis Aware Bonus.',
    keywords: 'laboratory partnership Uromi, refer patients laboratory Edo State, diagnostic partner hospitals Uromi, HMO laboratory partnership Nigeria',
    ld: () => crumbLd([['Home', '/'], ['Partners', '/partners.html']]),
    body: partnersPage }),
  base({ key: 'about', out: 'about.html', path: '/about.html', sitemap: 0.7,
    title: 'About Suncare Medical Diagnostics | Registered Laboratory in Uromi, Edo State',
    description: 'Registered with CAC and MLSCN, participating in NEQA, led by qualified Medical Laboratory Scientists. Meet Suncare Medical Diagnostics on Old Agbor Road, Uromi.',
    keywords: 'about Suncare Medical Diagnostics, MLSCN registered laboratory Uromi, NEQA laboratory Nigeria, medical laboratory scientists Uromi',
    ld: () => crumbLd([['Home', '/'], ['About', '/about.html']]) + '\n' + ld({ '@context': 'https://schema.org', '@type': 'AboutPage', name: 'About Suncare Medical Diagnostics', url: `${SITE.url}/about.html`, about: { '@id': `${SITE.url}/#lab` } }),
    body: aboutPage }),
  base({ key: 'gallery', out: 'gallery.html', path: '/gallery.html', sitemap: 0.5,
    title: 'Gallery | Inside the Laboratory | Suncare Medical Diagnostics, Uromi',
    description: 'Photos from inside Suncare Medical Diagnostics in Uromi, Edo State: the team, the microscopes, the analysers and the sample room.',
    keywords: 'Suncare laboratory photos, medical laboratory Uromi, diagnostic centre Uromi gallery',
    ld: () => crumbLd([['Home', '/'], ['Gallery', '/gallery.html']]),
    body: galleryPage }),
  base({ key: 'faq', out: 'faq.html', path: '/faq.html', sitemap: 0.8,
    title: 'FAQs | Opening Hours, Results, Payments, Referrals | Suncare Uromi',
    description: 'Answers about Suncare Medical Diagnostics in Uromi: opening hours, location, results by WhatsApp or email, payment methods, HMOs, home sample collection and fasting.',
    keywords: 'laboratory FAQs Uromi, laboratory opening hours Uromi, fasting before blood test, medical laboratory Edo State questions',
    ld: () => crumbLd([['Home', '/'], ['FAQs', '/faq.html']]) + '\n' + faqLd(FAQ_HOME, SITE.url + '/faq.html'),
    body: faqPage }),
  base({ key: 'contact', out: 'contact.html', path: '/contact.html', sitemap: 0.8,
    title: 'Contact & Location | Suncare Medical Diagnostics, 68 Old Agbor Road, Uromi',
    description: 'Find Suncare Medical Diagnostics at 68 Old Agbor Road, Idijie Junction, Uromi, Edo State. Open Monday to Saturday, 8am to 7pm. Call 0803 826 0161 or WhatsApp.',
    keywords: 'Suncare Medical Diagnostics contact, laboratory Old Agbor Road Uromi, medical laboratory near me Uromi, Idijie Junction Uromi',
    ld: () => crumbLd([['Home', '/'], ['Contact', '/contact.html']]) + '\n' + ld({ '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact Suncare Medical Diagnostics', url: `${SITE.url}/contact.html`, about: { '@id': `${SITE.url}/#lab` } }),
    body: contactPage }),
  base({ key: 'privacy', out: 'privacy.html', path: '/privacy.html', sitemap: 0.3,
    title: 'Privacy Policy | Suncare Medical Diagnostics, Uromi',
    description: 'How Suncare Medical Diagnostics collects, uses and protects your personal and health information, and your rights under the Nigeria Data Protection Act 2023.',
    ld: () => crumbLd([['Home', '/'], ['Privacy policy', '/privacy.html']]),
    body: legalPage('Privacy', 'policy.', 'What we collect, why, who sees it, and your rights under the Nigeria Data Protection Act 2023.', PRIVACY) }),
  base({ key: 'terms', out: 'terms.html', path: '/terms.html', sitemap: 0.3,
    title: 'Terms of Use | Suncare Medical Diagnostics, Uromi',
    description: 'The terms for using the Suncare Medical Diagnostics website and patient portal: accounts, bookings, prices, payments and results.',
    ld: () => crumbLd([['Home', '/'], ['Terms of use', '/terms.html']]),
    body: legalPage('Terms', 'of use.', 'The rules for using this website and the patient portal: accounts, bookings, prices, payments and results.', TERMS) }),
  { key: '404', out: '404.html', path: '/404.html', robots: 'noindex, follow', title: 'Page not found | Suncare Medical Diagnostics', description: 'This page could not be found. Return to Suncare Medical Diagnostics, Uromi.', body: notFound },
];
