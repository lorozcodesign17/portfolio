import { mkdir, readFile, writeFile } from 'node:fs/promises';

const pages = JSON.parse(await readFile('src/portfolio.json', 'utf8'));
const homepage = await readFile('dist/index.html', 'utf8');
const escapeHtml = (value) => value.replace(/[&<>"]/g, (letter) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
})[letter]);

for (const [slug, page] of Object.entries(pages)) {
  const title = slug === 'work' ? 'Designs' : slug === 'illustrations' ? 'Illustrations' : page.title;
  const html = homepage
    .replaceAll(/(src|href)="\.\/assets\//g, '$1="../assets/')
    .replace('name="portfolio-root" content="./"', 'name="portfolio-root" content="../"')
    .replace(/<title>.*<\/title>/, () => `<title>${escapeHtml(title)} | Lizette Orozco</title>`);
  await mkdir(`dist/${slug}`, { recursive: true });
  await writeFile(`dist/${slug}/index.html`, html);
}

// Keep legacy Adobe slug reachable via static redirect to the clean case-study URL.
await mkdir('dist/copy-of-four-leaf-cafe-and-bakery-branding-and-identity', { recursive: true });
await writeFile(
  'dist/copy-of-four-leaf-cafe-and-bakery-branding-and-identity/index.html',
  `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta http-equiv="refresh" content="0; url=../panecitos-cris/"><link rel="canonical" href="../panecitos-cris/"><title>Panecitos Cris | Lizette Orozco</title></head><body><p>Redirecting to <a href="../panecitos-cris/">Panecitos Cris Brand Identity</a>…</p></body></html>`,
);

await writeFile('dist/.nojekyll', '');
