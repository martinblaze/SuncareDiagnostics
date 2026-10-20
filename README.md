# Suncare Medical Diagnostics: website

Plain static site (HTML, CSS, JS). No framework, no build step needed to host it.
Upload the project root to any static host (Netlify, Vercel static, cPanel, GitHub Pages).

## Pages
| File | Purpose |
|---|---|
| `index.html` | Home: hero, 24/7 statement, stacking services, blood bank, test menu, promise, explore links |
| `services.html` | The six departments with their key tests and a note that radiology is not offered |
| `tests.html` | Searchable catalogue of every test (crawlable, deep-linkable: `tests.html#genotype`) |
| `blood-bank.html` | Landing page for the 24/7 blood bank |
| `about.html` | Why the lab exists, values, how it works |
| `gallery.html` | Photo mosaic with lightbox |
| `faq.html` | Full FAQ (with FAQ structured data) |
| `contact.html` | Address, hours, map, WhatsApp, and a form that opens WhatsApp with the message pre-filled |
| `404.html` | Not-found page |
| `sitemap.xml`, `robots.txt`, `site.webmanifest` | SEO / PWA basics (sitemap lists all 8 pages) |

## Replacing the stock photos
All imagery is in `assets/img/`. Overwrite a file with the lab's own photo **using the same filename** and nothing else needs to change.

| File | Used for |
|---|---|
| `hero-1.jpg` (also `hero-2`, `collection`) | Home hero slideshow (3 slides, slow zoom) |
| `svc-haematology / chemistry / microbiology / bloodbank.jpg` | Service cards, blood bank background |
| `care-1`, `care-2`, `hero-3`, `reagents` | Intro, promise panels, gallery, process wheel |
| `og.jpg` (1200x630) | Social share image, regenerate from a real photo |

Landscape photos at about 2000px wide, under 300 KB each, keep it fast.

## Editing content
Facts, the test list, and FAQs live in **`tools/data.mjs`**. Page layout lives in `src/pages/*.html`.
After editing either, regenerate the pages:

```
node tools/build.mjs
```

(Requires Node 18+. The generated `.html` files in the root are what you deploy.)

## Before launch: things only the lab / you can confirm
1. **Domain.** `SITE.url` in `tools/data.mjs` is a placeholder (`https://www.suncaremedicaldiagnostics.com`). Set the real domain, rebuild. It feeds canonical tags, sitemap and structured data.
2. **Copy accuracy.** Test descriptions, preparation notes, the "ready same day" style wording, FAQ answers, and the list of nearby towns are sensible defaults. Have the lab confirm them.
3. **Test list.** The brief's list plus common additions. Remove anything the lab does not run.
4. **Phone.** Only the WhatsApp number was provided; it is used for call and WhatsApp.
5. **Geo coordinates.** Add `geo` (latitude/longitude) to the schema in `tools/build.mjs` once confirmed from Google Maps.

## SEO checklist (what moves the needle for "best laboratory in Uromi / Edo State")
Already in the code: keyword-focused titles and descriptions, one H1 per page, LocalBusiness/MedicalBusiness + FAQPage + BreadcrumbList + ItemList structured data, 24/7 opening hours schema, canonical tags, sitemap, robots, Open Graph, semantic headings, alt text, fast static pages.

Off-site steps (these matter as much as the code):
1. **Google Business Profile**: create/claim it, category "Medical laboratory", mark open 24 hours, add the address, WhatsApp number, photos, and the website link. This is the single biggest local-ranking factor.
2. **Google Search Console**: verify the domain, submit `sitemap.xml`.
3. **Reviews**: ask satisfied patients to leave Google reviews. Do not add review markup to the site until real reviews exist.
4. **Consistent NAP**: use the exact same name, address and phone on Facebook, TikTok, directories (Nigerian health/business directories) and the site.
5. **Backlinks**: link the site from the Facebook page and TikTok bio.
6. Keep adding useful content (e.g. short guides: "Genotype test before marriage", "Malaria test: what to expect").

## Tech notes
GSAP + ScrollTrigger and Lenis are vendored locally in `assets/js/vendor/`. Everything degrades gracefully: with `prefers-reduced-motion` or if the libraries fail to load, the site is a clean, fully readable static page.
