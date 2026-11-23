# Suncare Medical Diagnostics: website

Static site (HTML, CSS, JS). No framework and no build step needed to host it.
Upload the project root to any static host. The generated `.html` files in the root are what you deploy.

## Pages
`index`, `tests` (searchable menu of 54 tests), `packages` (9 health packages), `services`, `blood-bank`, `partners`, `about`, `gallery`, `faq`, `contact`, `404`.

## Editing content
- Facts, hours, phones, tests, packages, quality points, partner types, FAQs: **`tools/data.mjs`**
- Page layout and copy: **`tools/pages.mjs`**
- Regenerate pages, sitemap, robots and manifest: `node tools/build.mjs` (Node 18+)

Open items in `tools/data.mjs`: `SITE.url` (real domain) and `SITE.email` (add once the lab has a domain email).

## Design system (assets/css/style.css)
Studied from three reference sites (Altitude, Jack & Jill, Mintlify) and rebuilt for a laboratory.
- White canvas, near-black ink `#0b0c0e`, sky blue `#94d1f4` / `#1493e6`, night `#07121c` for the footer.
- Geist (regular weight, tight leading) for interface and headlines, Fraunces (soft serif, italic accents and content titles) for editorial moments, Geist Mono for micro labels. Fonts are self-hosted in `assets/fonts/`. Photos in `assets/img/` carry a consistent grade (normalised, slightly desaturated). `assets/video/lab-reel.mp4` is a Ken Burns montage of lab photos used in one hero scene (swap in real footage later, same filename).
- One easing curve throughout: `cubic-bezier(.23, 1, .32, 1)`. Pill buttons, 24px panels, hairline dividers.
- Product-style components built in HTML/CSS: sample lab report, blood group card, culture and sensitivity card, package card, WhatsApp result thread.
- Painted-sky surfaces: `assets/img/sky-*.webp` (generated, no stock photography).

## Motion (assets/js/main.js)
Native scroll with Lenis smoothing the wheel, IntersectionObserver reveals, CSS transitions, no animation framework.
- Hero: the headline word and the stage move together. Six scenes (report, malaria, genotype, packages, ultrasound, blood bank) change with the word; the progress dots are clickable.
- Manifesto statement lights up word by word with inline photos; the "what do you need tested?" tabs swap a package panel.
- "Follow a sample" timeline draws its line and warms each photo as you scroll; the visit section is photo-led with a parallax background.
- Who-we-serve cards support arrows and mouse drag with a cursor label; the footer ends with a giant wordmark and a perforated photo-stamp strip.
- Hero headline swaps its service word (with a thumbnail) in a sliding mask.
- Services section keeps a sticky stage that swaps sheets as each row scrolls into the centre (desktop); each row shows its own panel on mobile.
- Rubber buttons: a fill grows from where the cursor enters, a small spring stretches the button toward the pointer (mouse only).
- Scattered photos drift at different speeds; the nav blurs, hides on scroll down and turns white over dark sections.
- `prefers-reduced-motion` disables smoothing, reveals, marquees and the swap.

## Images
Optimised real photos live in `assets/img/*.webp`. Replace a file with the same name to swap it.
The originals stay in `SUNCARE NOV_DEC CONTENT/` and are not part of the site.
