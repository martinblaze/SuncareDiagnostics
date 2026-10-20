// Static page builder. Plain Node, zero dependencies.
//   node tools/build.mjs
// Reads src/pages/*.html + src/partials/*.html + tools/data.mjs and writes
// index.html, tests.html, blood-bank.html, 404.html, sitemap.xml, robots.txt, site.webmanifest to the project root.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, CATS, TESTS, COMBOS, FAQ_HOME, FAQ_BLOOD } from './data.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const write = (p, c) => writeFileSync(join(root, p), c, 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = (n) => String(n).padStart(2, '0');
const today = new Date().toISOString().slice(0, 10);
const wa = (msg) => `https://wa.me/${SITE.whatsapp}` + (msg ? `?text=${encodeURIComponent(msg)}` : '');

/* ------------------------------------------------------------- structured data */
const ld = (obj) => `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`;

const business = {
  '@context': 'https://schema.org',
  '@type': ['MedicalBusiness', 'DiagnosticLab'],
  '@id': `${SITE.url}/#lab`,
  name: SITE.name,
  alternateName: ['Suncare Diagnostics', 'Suncare Medical Laboratory Uromi'],
  slogan: SITE.slogan,
  description: 'Suncare Medical Diagnostics is a 24-hour medical laboratory and blood bank on Old Agbor Road, Uromi, Edo State, Nigeria, offering haematology, clinical chemistry, microbiology, serology and hormone tests.',
  url: SITE.url,
  logo: `${SITE.url}/assets/favicon.svg`,
  image: [`${SITE.url}/assets/img/og.jpg`],
  telephone: `+${SITE.whatsapp}`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: SITE.street,
    addressLocality: SITE.city,
    addressRegion: SITE.region,
    addressCountry: SITE.country,
  },
  hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapQuery)}`,
  openingHoursSpecification: [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '00:00',
    closes: '23:59',
  }],
  areaServed: ['Uromi', 'Esan North-East', 'Esan', 'Edo State', 'Nigeria'].map((n) => ({ '@type': 'AdministrativeArea', name: n })),
  sameAs: [SITE.facebook, SITE.tiktok],
  contactPoint: [{ '@type': 'ContactPoint', telephone: `+${SITE.whatsapp}`, contactType: 'customer service', availableLanguage: ['English'], areaServed: 'NG' }],
  medicalSpecialty: 'Pathology',
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Laboratory tests and blood bank services',
    itemListElement: CATS.map((c) => ({
      '@type': 'OfferCatalog',
      name: c.name,
      itemListElement: TESTS.filter((t) => t.cat === c.id).map((t) => ({ '@type': 'Offer', itemOffered: { '@type': 'MedicalTest', name: t.name } })),
    })),
  },
};

const faqLd = (faqs, url) => ld({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${url}#faq`,
  mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});
const crumbLd = (items) => ld({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE.url + path })),
});

/* --------------------------------------------------------------- html builders */
const faqHtml = (faqs, prefix) => faqs.map(([q, a], i) => `
        <div class="qa">
          <h3><button class="qa__q" type="button" id="${prefix}q${i}" aria-expanded="false" aria-controls="${prefix}a${i}"><span class="qa__n">${pad(i + 1)}</span><span>${esc(q)}</span><span class="qa__i" aria-hidden="true"></span></button></h3>
          <div class="qa__a" id="${prefix}a${i}" role="region" aria-labelledby="${prefix}q${i}"><div><p>${esc(a)}</p></div></div>
        </div>`).join('');

const catName = Object.fromEntries(CATS.map((c) => [c.id, c.name]));
let testNo = 0;
const testsHtml = CATS.map((c, gi) => {
  const list = TESTS.filter((t) => t.cat === c.id);
  const rows = list.map((t) => {
    testNo++;
    const msg = `Hello Suncare Medical Diagnostics, I'd like to request: ${t.name}.`;
    return `
      <article class="t" id="${t.id}" data-cat="${t.cat}" data-s="${esc((t.name + ' ' + t.aka + ' ' + catName[t.cat] + ' ' + t.desc).toLowerCase())}">
        <h3><button class="t__q" type="button" id="${t.id}-b" aria-expanded="false" aria-controls="${t.id}-p"><span class="t__n">${pad(testNo)}</span><span class="t__name">${esc(t.name)}</span><span class="t__i" aria-hidden="true"></span></button></h3>
        <div class="t__a" id="${t.id}-p" role="region" aria-labelledby="${t.id}-b"><div><div class="t__body">
          <p>${esc(t.desc)}</p>
          <div class="t__meta"><div><span>Sample</span>${esc(t.sample)}</div><div><span>Preparation</span>${esc(t.prep)}</div><div><span>Department</span>${esc(c.name)}</div></div>
          <div class="btn-row"><a class="btn btn--ink btn--sm" href="${wa(msg)}" target="_blank" rel="noopener" data-magnetic><span class="btn__fill"></span><span class="btn__in"><span class="btn__label"><span>Request on WhatsApp</span><span aria-hidden="true">Request on WhatsApp</span></span></span></a></div>
        </div></div></div>
      </article>`;
  }).join('');
  return `
    <section class="group" id="${c.id}" aria-labelledby="${c.id}-h">
      <header class="group__head"><span class="group__no">${pad(gi + 1)} / ${pad(CATS.length)}</span><h2 id="${c.id}-h">${esc(c.name)}</h2><p>${esc(c.blurb)} (${list.length} ${list.length === 1 ? 'entry' : 'entries'})</p></header>${rows}
    </section>`;
}).join('');

const chipsHtml = ['<button class="chip is-on" type="button" data-cat="all">All</button>']
  .concat(CATS.map((c) => `<button class="chip" type="button" data-cat="${c.id}">${esc(c.name)}</button>`)).join('');

const combosHtml = COMBOS.map((c, i) => `
      <div class="combo">
        <h3>${esc(c.name)}</h3>
        <ul class="chips">${c.tests.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </div>`).join('');

const deptsHtml = CATS.map((c, i) => {
  const list = TESTS.filter((t) => t.cat === c.id);
  const chips = list.slice(0, 6).map((t) => `<li>${esc(t.name.replace(/ \(.*$/, ''))}</li>`).join('');
  return `
        <li data-reveal="up"><b>${pad(i + 1)}</b><h3>${esc(c.name)}</h3><p>${esc(c.long)}</p>
          <ul class="chips">${chips}</ul>
          <a class="link-u dept-link" href="tests.html#${c.id}">View ${list.length} ${list.length === 1 ? 'entry' : 'entries'} in ${esc(c.name)}</a></li>`;
}).join('');

const arrow = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 6h10M6.5 1.5L11 6l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

// {{btn v="lime" href="x.html" wa="message" ico="1" size="lg" extra="data-foo"}}Label{{/btn}}
const expandButtons = (html) => html.replace(/\{\{btn([^}]*)\}\}([\s\S]*?)\{\{\/btn\}\}/g, (_, attrs, label) => {
  const a = {};
  attrs.replace(/(\w+)="([^"]*)"/g, (__, k, v) => (a[k] = v));
  const href = a.wa !== undefined ? wa(a.wa) : a.href || '#';
  const ext = /^https?:/.test(href);
  const cls = ['btn', a.v ? `btn--${a.v}` : '', a.size ? `btn--${a.size}` : ''].filter(Boolean).join(' ');
  const ico = a.ico ? `<span class="btn__ico" aria-hidden="true">${arrow}</span>` : '';
  const l = label.trim();
  return `<a class="${cls}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-magnetic${a.wa !== undefined ? ' data-wa' : ''}${a.extra ? ' ' + a.extra : ''}><span class="btn__fill"></span><span class="btn__in"><span class="btn__label"><span>${l}</span><span aria-hidden="true">${l}</span></span>${ico}</span></a>`;
});

/* ----------------------------------------------------------------------- pages */
const pages = [
  {
    src: 'index', out: 'index.html', path: '/',
    title: 'Suncare Medical Diagnostics | 24/7 Medical Laboratory in Uromi, Edo State',
    description: '24-hour medical laboratory and blood bank in Uromi, Edo State. Full blood count, malaria, genotype, blood group, liver and kidney tests and more. Accurate results, any hour.',
    keywords: 'medical laboratory Uromi, diagnostic centre Uromi, best laboratory in Edo State, blood bank Uromi, 24 hour laboratory Edo State, malaria test Uromi, genotype test Uromi, full blood count Uromi, Suncare Medical Diagnostics',
    preload: '<link rel="preload" as="image" href="assets/img/hero-1.jpg" fetchpriority="high">',
    ld: () => faqLd(FAQ_HOME, SITE.url + '/') + '\n' + ld({ '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE.url}/#website`, url: SITE.url, name: SITE.name, inLanguage: 'en-NG', publisher: { '@id': `${SITE.url}/#lab` } }),
    sitemap: 1.0,
  },
  {
    src: 'tests', out: 'tests.html', path: '/tests.html',
    title: 'Laboratory Test Menu | FBC, Malaria, Genotype, LFT, KFT | Suncare Uromi',
    description: 'Search every laboratory test available at Suncare Medical Diagnostics, Uromi: haematology, chemistry, malaria, urinalysis, serology, hormones and blood bank. Open 24/7.',
    keywords: 'laboratory tests Uromi, full blood count Uromi, malaria test Uromi, genotype test Uromi, blood group test Uromi, liver function test Edo State, kidney function test Edo State, lipid profile Uromi, hormone tests Edo State',
    preload: '',
    ld: () => crumbLd([['Home', '/'], ['Test menu', '/tests.html']]) + '\n' + ld({
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Laboratory test menu', url: `${SITE.url}/tests.html`,
      about: { '@id': `${SITE.url}/#lab` },
      mainEntity: { '@type': 'ItemList', numberOfItems: TESTS.length, itemListElement: TESTS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: `${SITE.url}/tests.html#${t.id}` })) },
    }),
    sitemap: 0.9,
  },
  {
    src: 'blood-bank', out: 'blood-bank.html', path: '/blood-bank.html',
    title: '24/7 Blood Bank in Uromi, Edo State | Suncare Medical Diagnostics',
    description: 'A blood bank in Uromi that never closes. Ask about blood availability, grouping and crossmatching, and donation, any hour of the day. WhatsApp +234 803 826 0161.',
    keywords: 'blood bank Uromi, blood bank Edo State, 24 hour blood bank, blood availability Uromi, blood crossmatching Uromi, blood donation Uromi, blood group test Uromi',
    preload: '',
    ld: () => crumbLd([['Home', '/'], ['Blood bank', '/blood-bank.html']]) + '\n' + faqLd(FAQ_BLOOD, SITE.url + '/blood-bank.html'),
    sitemap: 0.9,
  },
  {
    src: 'services', out: 'services.html', path: '/services.html',
    title: 'Laboratory Services in Uromi | Haematology, Chemistry, Microbiology | Suncare',
    description: 'Six departments under one roof in Uromi, Edo State: haematology, clinical chemistry, microbiology, serology, hormones and a 24/7 blood bank. Open every hour.',
    keywords: 'laboratory services Uromi, medical laboratory Edo State, haematology Uromi, clinical chemistry Uromi, microbiology Uromi, hormone tests Edo State, diagnostic centre Uromi',
    preload: '',
    ld: () => crumbLd([['Home', '/'], ['Services', '/services.html']]) + '\n' + ld({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Laboratory services', url: `${SITE.url}/services.html`, about: { '@id': `${SITE.url}/#lab` }, mainEntity: { '@type': 'ItemList', itemListElement: CATS.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: `${SITE.url}/tests.html#${c.id}` })) } }),
    sitemap: 0.9,
  },
  {
    src: 'about', out: 'about.html', path: '/about.html',
    title: 'About Suncare Medical Diagnostics | 24-Hour Laboratory in Uromi, Edo State',
    description: 'Meet Suncare Medical Diagnostics: a 24-hour medical laboratory and blood bank on Old Agbor Road, Uromi. Accurate results, informed decisions, better outcomes.',
    keywords: 'about Suncare Medical Diagnostics, medical laboratory Uromi, diagnostic centre Edo State, 24 hour laboratory Uromi',
    preload: '',
    ld: () => crumbLd([['Home', '/'], ['About', '/about.html']]) + '\n' + ld({ '@context': 'https://schema.org', '@type': 'AboutPage', name: 'About Suncare Medical Diagnostics', url: `${SITE.url}/about.html`, about: { '@id': `${SITE.url}/#lab` } }),
    sitemap: 0.7,
  },
  {
    src: 'gallery', out: 'gallery.html', path: '/gallery.html',
    title: 'Gallery | Inside the Laboratory | Suncare Medical Diagnostics, Uromi',
    description: 'Photos from inside Suncare Medical Diagnostics, the 24-hour medical laboratory and blood bank in Uromi, Edo State.',
    keywords: 'Suncare laboratory photos, medical laboratory Uromi, diagnostic centre Uromi gallery',
    preload: '',
    ld: () => crumbLd([['Home', '/'], ['Gallery', '/gallery.html']]),
    sitemap: 0.5,
  },
  {
    src: 'faq', out: 'faq.html', path: '/faq.html',
    title: 'FAQs | Opening Hours, Tests, Fasting, Results | Suncare Uromi',
    description: 'Answers to common questions about Suncare Medical Diagnostics in Uromi: 24-hour opening, location, tests offered, fasting, results and blood grouping.',
    keywords: 'laboratory FAQs Uromi, is the lab open 24 hours Uromi, fasting before blood test, genotype test Uromi, medical laboratory Edo State questions',
    preload: '',
    ld: () => crumbLd([['Home', '/'], ['FAQs', '/faq.html']]) + '\n' + faqLd(FAQ_HOME, SITE.url + '/faq.html'),
    sitemap: 0.8,
  },
  {
    src: 'contact', out: 'contact.html', path: '/contact.html',
    title: 'Contact & Location | Suncare Medical Diagnostics, 68 Old Agbor Road, Uromi',
    description: 'Find Suncare Medical Diagnostics at 68 Old Agbor Road, Uromi, Edo State. Open 24 hours. WhatsApp +234 803 826 0161 or send a message.',
    keywords: 'Suncare Medical Diagnostics contact, laboratory Old Agbor Road Uromi, medical laboratory near me Uromi, laboratory address Uromi, WhatsApp laboratory Uromi',
    preload: '',
    ld: () => crumbLd([['Home', '/'], ['Contact', '/contact.html']]) + '\n' + ld({ '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact Suncare Medical Diagnostics', url: `${SITE.url}/contact.html`, about: { '@id': `${SITE.url}/#lab` } }),
    sitemap: 0.8,
  },
  {
    src: '404', out: '404.html', path: '/404.html', robots: 'noindex, follow',
    title: 'Page not found | Suncare Medical Diagnostics',
    description: 'This page could not be found. Return to Suncare Medical Diagnostics, Uromi.',
    keywords: '', preload: '', ld: () => '',
  },
];

const partials = { head: read('src/partials/head.html'), top: read('src/partials/top.html'), footer: read('src/partials/footer.html') };
const secs = Object.fromEntries(['process', 'gallery', 'faq', 'visit'].map((n) => ['SEC_' + n.toUpperCase(), read(`src/partials/${n}.html`)]));

for (const p of pages) {
  const vars = {
    title: esc(p.title), description: esc(p.description), keywords: esc(p.keywords), path: p.path === '/' ? '/' : p.path,
    robots: p.robots || 'index, follow, max-image-preview:large, max-snippet:-1',
    preload: p.preload, ld: p.ld(), LD_BUSINESS: ld(business),
  };
  const head = partials.head.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));
  let body = read(`src/pages/${p.src}.html`)
    .replace('{{TOP}}', partials.top)
    .replace('{{FOOTER}}', partials.footer)
    .replace(/\{\{(SEC_[A-Z]+)\}\}/g, (m, k) => secs[k])
    .replace('{{DEPTS}}', deptsHtml)
    .replace('{{FAQ_HOME}}', faqHtml(FAQ_HOME, 'h'))
    .replace('{{FAQ_BLOOD}}', faqHtml(FAQ_BLOOD, 'b'))
    .replace('{{TESTS}}', testsHtml)
    .replace('{{CHIPS}}', chipsHtml)
    .replace('{{COMBOS}}', combosHtml);
  const g = {
    SITE: SITE.url, WA: SITE.whatsapp, PHONE: SITE.phoneDisplay, STREET: SITE.street, CITY: SITE.city, REGION: SITE.region,
    FACEBOOK: SITE.facebook, TIKTOK: SITE.tiktok, MAPQ: encodeURIComponent(SITE.mapQuery), YEAR: new Date().getFullYear(), TEST_COUNT: TESTS.length,
    MAP_SRC: `https://www.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&output=embed`,
  };
  const fill = (t) => t.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => (k in g ? g[k] : m));
  body = expandButtons(fill(body));
  const html = `<!doctype html>
<html lang="en-NG">
<head>
${fill(head)}
</head>
<body>
${body}
</body>
</html>
`;
  const left = html.match(/\{\{[^}]+\}\}/g);
  if (left) console.warn(`! ${p.out}: unresolved placeholders`, [...new Set(left)]);
  write(p.out, html);
  console.log('built', p.out, Math.round(html.length / 1024) + ' KB');
}

/* ------------------------------------------------------- sitemap / robots / manifest */
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.filter((p) => p.sitemap).map((p) => `  <url>\n    <loc>${SITE.url}${p.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${p.sitemap.toFixed(1)}</priority>\n  </url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
write('site.webmanifest', JSON.stringify({
  name: SITE.name, short_name: SITE.short, description: SITE.slogan, start_url: '/', display: 'standalone',
  background_color: '#062a1c', theme_color: '#062a1c', icons: [{ src: 'assets/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
}, null, 2));
write('assets/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#062a1c"/><g transform="translate(5 5) scale(.75)"><circle cx="20" cy="20" r="7.5" fill="#c2f46b"/><path d="M20 3v6M20 31v6M3 20h6M31 20h6M8 8l4.2 4.2M27.8 27.8L32 32M32 8l-4.2 4.2M12.2 27.8L8 32" stroke="#c2f46b" stroke-width="2.2" stroke-linecap="square" fill="none"/></g></svg>\n`);
console.log('done. tests:', TESTS.length);
