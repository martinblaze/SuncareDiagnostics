// Static page builder. Plain Node, zero dependencies.
//   node tools/build.mjs
// Facts, tests, packages and FAQs live in tools/data.mjs. Page markup lives in tools/pages.mjs.
// Writes every .html page, sitemap.xml, robots.txt, site.webmanifest and favicon to the project root.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, TESTS, CATS } from './data.mjs';
import { pages, head, TOP, FOOTER, expand } from './pages.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const write = (p, c) => writeFileSync(join(root, p), c, 'utf8');
const today = new Date().toISOString().slice(0, 10);

for (const p of pages) {
  const body = expand(p.body());
  const html = `<!doctype html>
<html lang="en-NG">
<head>
${head(p)}
</head>
<body class="${p.cls || ''}" data-page="${p.key}">
${TOP(p)}
<main id="main">
${body}
</main>
${FOOTER}


<script src="assets/js/vendor/lenis.min.js" defer></script>
<script src="assets/js/main.js" defer></script>
</body>
</html>
`;
  const left = html.match(/\{\{[^}]+\}\}/g);
  if (left) console.warn(`! ${p.out}: unresolved`, [...new Set(left)]);
  write(p.out, html);
  console.log('built', p.out, Math.round(html.length / 1024) + ' KB');
}

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.filter((p) => p.sitemap).map((p) => `  <url>\n    <loc>${SITE.url}${p.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${p.sitemap.toFixed(1)}</priority>\n  </url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
write('site.webmanifest', JSON.stringify({
  name: SITE.name, short_name: SITE.short, description: SITE.slogan, start_url: '/', display: 'standalone',
  background_color: '#ffffff', theme_color: '#94d1f4', icons: [{ src: 'assets/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
}, null, 2));
write('assets/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#04223f"/><g transform="translate(5 5) scale(.75)"><circle cx="20" cy="20" r="7.5" fill="#4db4f5"/><path d="M20 3v6M20 31v6M3 20h6M31 20h6M8 8l4.2 4.2M27.8 27.8L32 32M32 8l-4.2 4.2M12.2 27.8L8 32" stroke="#ffc62e" stroke-width="2.4" stroke-linecap="square" fill="none"/></g></svg>\n`);
console.log('done. tests:', TESTS.length, 'departments:', CATS.length);
