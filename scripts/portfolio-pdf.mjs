import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const pages = JSON.parse(await readFile(new URL('../src/portfolio.json', import.meta.url), 'utf8'));
const baseUrl = (process.env.SITE_URL || 'https://lorozcodesigns.myportfolio.com').replace(/\/$/, '');
const adobeSlugMap = {
  'panecitos-cris': 'copy-of-four-leaf-cafe-and-bakery-branding-and-identity',
};
const routeUrl = (slug) => `${baseUrl}/${process.env.SITE_URL ? slug : (adobeSlugMap[slug] || slug)}`;
const assets = new URL('../public/artwork/', import.meta.url);
const pdf = new URL('../public/lizette-orozco-portfolio.pdf', import.meta.url);
const display = await readFile(new URL('../src/fonts/instrument-serif.woff2', import.meta.url));
const sans = await readFile(new URL('../src/fonts/dm-sans.woff2', import.meta.url));
const artworks = Object.fromEntries(Object.values(pages).flatMap(({ blocks = [] }) =>
  blocks.flatMap(({ pictures = [] }) => pictures.map((picture) => [picture.url, picture]))
));

const sortedProjects = [...pages.work.covers].sort((a, b) =>
  (b.sortDate || b.year).localeCompare(a.sortDate || a.year)
);

const selectionBySlug = {
  'elk-grove-power-sports': [
    ['elk-grove-power-sports-6-1.webp', 'Social media feed & reels system'],
    ['elk-grove-power-sports-7-1.webp', 'Vertical campaign videos & Sportsmen Expo posts'],
  ],
  'panecitos-cris': [
    ['copy-of-four-leaf-cafe-and-bakery-branding-and-identity-1-1.webp', 'Bakery packaging & loyalty card'],
    ['copy-of-four-leaf-cafe-and-bakery-branding-and-identity-10-3.webp', 'Printed collateral & bags'],
  ],
  'four-leaf-cafe': [
    ['four-leaf-cafe-1-1.webp', 'Cup & beverage packaging'],
    ['four-leaf-cafe-10-1.webp', 'Café merchandise & print collateral'],
  ],
  'miocar': [
    ['miocar-1-1.webp', 'Illustrated outreach booklets'],
    ['miocar-1-2.webp', 'Educational coloring book spreads'],
  ],
  'yugen-social-media-design': [
    ['yugen-social-media-design-1-1.webp', 'Beauty & wellness campaign overview'],
    ['yugen-social-media-design-6-1.webp', 'Editorial Instagram carousels'],
  ],
  'beam-circular-internship-work': [
    ['beam-circular-internship-work-1-1.webp', 'Outreach brochure in community use'],
    ['beam-circular-internship-work-6-1.webp', 'Tri-fold bioeconomy print collateral'],
  ],
};

const escape = (value) => value.replace(/[&"<>‑–—]/g, (character) => ({
  '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;', '‑': '-', '–': '-', '—': '-',
})[character]);
const uri = (buffer, type) => `data:${type};base64,${buffer.toString('base64')}`;
async function art([filename, caption], showCaption = true) {
  const picture = artworks[filename];
  const source = uri(await readFile(new URL(filename, assets)), 'image/webp');
  return `<figure><div class="media"><div class="${picture.mat ? 'trim' : 'print-image'}"
    style="--ratio:${picture.width}/${picture.height}"><img src="${source}" alt="${escape(caption)}"></div></div>
    ${showCaption ? `<figcaption>${escape(caption)}</figcaption>` : ''}</figure>`;
}

const email = pages.work.socials[2].replace('mailto:', '');
const footer = (label, number, link, linkText) => `<footer>
  <span>${escape(label)}</span><a href="${escape(link)}">${escape(linkText)} ↗</a><span>${String(number).padStart(2, '0')} / 08</span>
</footer>`;

const coverImages = await Promise.all([
  ['four-leaf-cafe-1-1.webp', 'Four Leaf Café packaging'],
  ['copy-of-four-leaf-cafe-and-bakery-branding-and-identity-10-3.webp', 'Panecitos Cris print applications'],
].map((piece) => art(piece, false)));

const cover = `<section class="sheet cover">
  <div class="cover-heading">
    <p>Selected design &amp; illustration <span>2024–2026</span></p>
    <h1>Lizette Orozco</h1>
    <p class="intro">${escape(pages.work.heroCopy)}</p>
  </div>
  <div class="pieces">${coverImages.join('')}</div>
  ${footer(email, 1, routeUrl('work'), 'View the online portfolio')}
</section>`;

const projectSheets = await Promise.all(sortedProjects.map(async (project, index) => {
  const pieces = selectionBySlug[project.slug];
  const figures = await Promise.all(pieces.map((piece) => art(piece)));
  return `<section class="sheet project">
    <header><div><p class="meta">${escape(project.category)} <span>${escape(project.timeline || project.year)}</span></p><h2>${escape(project.shortTitle || project.title)}</h2></div>
      <p class="description">${escape(project.description)}</p></header>
    <div class="pieces">${figures.join('')}</div>
    ${footer('Lizette Orozco', index + 2, routeUrl(project.slug), 'View the case study')}
  </section>`;
}));

const illustrations = await Promise.all([
  ['digital-illustrations-1-4.webp', 'Starlit Pastel Clouds'],
  ['digital-illustrations-1-5.webp', 'Smiski & Four-Leaf Clovers'],
  ['digital-illustrations-1-7.webp', 'Rosewater Koi & Lotus Pond'],
].map((piece) => art(piece, false)));

const last = `<section class="sheet project illustrations">
  <header><div><p class="meta">Procreate &amp; Photoshop</p><h2>Digital illustrations</h2></div>
    <p class="description">Selected artwork from the Digital Illustration Gallery</p></header>
  <div class="pieces">${illustrations.join('')}</div>
  <div class="contacts"><a href="mailto:${escape(email)}">${escape(email)}</a>
    <a href="${escape(pages.work.socials[0])}">LinkedIn ↗</a>
    <a href="${escape(pages.work.socials[1])}">Instagram ↗</a></div>
  ${footer('Lizette Orozco', 8, routeUrl('illustrations'), 'View the illustration gallery')}
</section>`;

const browser = await chromium.launch(
  process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {},
);
try {
  const page = await browser.newPage({ viewport: { width: 1056, height: 816 } });
  await page.setContent(`<!doctype html><html lang="en"><head><meta charset="UTF-8"><title>Lizette Orozco | Portfolio</title><style>
    @font-face { font-family: Instrument; src: url(${uri(display, 'font/woff2')}); }
    @font-face { font-family: DM; src: url(${uri(sans, 'font/woff2')}); font-weight: 400 700; }
    @page { size: 11in 8.5in; margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; color: #202c65; background: #faf9f6; font: 16px/1.45 DM, sans-serif; }
    h1, h2, p, figure { margin: 0; }
    a { color: inherit; text-underline-offset: 3px; }
    .sheet { width: 11in; height: 8.5in; padding: 50px 56px 37px; break-after: page;
      display: grid; grid-template-rows: auto minmax(0, 1fr) auto; gap: 22px; }
    .sheet:last-child { break-after: auto; }
    .cover { background: #22337f; color: #f7f8fc; }
    .cover-heading > p:first-child { font-weight: 600; border-top: 1px solid #c2c8e2; padding-top: 13px; }
    .cover-heading span { float: right; }
    h1, h2 { font-family: Instrument, Georgia, serif; font-weight: 400; letter-spacing: -.025em; line-height: .92; }
    h1 { font-size: 120px; color: #ffe3f0; margin: 24px 0 13px; }
    .intro { max-width: 56ch; }
    .pieces { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: stretch; min-height: 0; }
    .pieces figure { display: grid; grid-template-rows: minmax(0, 1fr) auto; gap: 10px; min-width: 0; min-height: 0; }
    .media { display: grid; place-items: center; min-height: 0; }
    .print-image { width: 100%; height: 100%; min-height: 0; }
    img { width: 100%; height: 100%; object-fit: contain; display: block; }
    .trim { width: 100%; max-width: 100%; aspect-ratio: 1154 / 869; max-height: 100%;
      position: relative; overflow: hidden; border-radius: 4.7% / 6.15%; }
    .trim img { position: absolute; width: 103.99%; height: auto; top: -2.99%; left: -2%; }
    figcaption { font-size: 14px; color: #454d75; padding-top: 8px; border-top: 1px solid #dadceb; }
    .cover .pieces figure { grid-template-rows: minmax(0, 1fr); }
    .cover .trim { width: min(100%, 440px); }
    .project header { display: grid; grid-template-columns: 1.45fr 1fr; gap: 36px; align-items: end; border-top: 1px solid #9ba5ce; padding-top: 14px; }
    .meta { font-weight: 600; font-size: 14px; margin-bottom: 12px; }
    .meta span { margin-left: 12px; color: #50587e; }
    h2 { font-size: 64px; text-wrap: balance; }
    .description { font-size: 15.5px; }
    footer { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 18px; font-size: 13px;
      border-top: 1px solid #9ba5ce; padding-top: 12px; }
    footer span:last-child { justify-self: end; }
    .illustrations { grid-template-rows: auto minmax(0, 1fr) auto auto; }
    .illustrations .pieces { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .contacts { display: flex; flex-wrap: wrap; gap: 16px 28px; padding: 14px 0; }
  </style></head><body><main>${cover}${projectSheets.join('')}${last}</main></body></html>`);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(async (image) => {
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d');
      context.fillStyle = '#faf9f6';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0);
      image.src = canvas.toDataURL('image/jpeg', .92);
      await image.decode();
    }));
    for (const sheet of document.querySelectorAll('.sheet')) {
      if (sheet.scrollHeight > sheet.clientHeight) throw new Error(`Overflow on ${sheet.querySelector('h1, h2').textContent}`);
    }
  });
  const bytes = await page.pdf({ path: fileURLToPath(pdf),
    printBackground: true, preferCSSPageSize: true, tagged: true, outline: true });
  console.log(`Wrote ${Math.round(bytes.length / 1024)} KiB to public/lizette-orozco-portfolio.pdf`);
} finally {
  await browser.close();
}
