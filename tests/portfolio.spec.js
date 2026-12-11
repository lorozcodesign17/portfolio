import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

async function expectAlignedRows(rows) {
  const layout = await rows.evaluateAll((nodes) => nodes.map((row) => {
    const bounds = row.getBoundingClientRect();
    return {
      format: row.dataset.format,
      center: bounds.left + bounds.width / 2,
      frames: [...row.querySelectorAll('.artwork-frame')].map((frame) => {
        const { x, y, width, height } = frame.getBoundingClientRect();
        const image = frame.querySelector('img');
        return { x, y, width, height, ratio: Number(image.getAttribute('width')) / Number(image.getAttribute('height')) };
      }),
    };
  }));
  expect(layout.length).toBeGreaterThan(0);
  const singleCol = layout.every(({ frames }) => frames.length <= 2) && (await rows.page().viewportSize()).width <= 640;
  const frameSizes = new Map();
  const ranges = { portrait: [0, .95], square: [.95, 1.17], landscape: [1.17, 1.65], wide: [1.65, Infinity] };
  for (const { center, format, frames } of layout) {
    if (!frameSizes.has(format)) frameSizes.set(format, frames[0]);
    const { width, height } = frameSizes.get(format);
    const [min, max] = ranges[format];
    expect(frames.length).toBeGreaterThanOrEqual(1);
    expect(frames.length).toBeLessThanOrEqual(2);
    for (const frame of frames) {
      expect(frame.width).toBeCloseTo(width, 0);
      expect(frame.height).toBeCloseTo(height, 0);
      expect(frame.ratio).toBeGreaterThanOrEqual(min);
      expect(frame.ratio).toBeLessThanOrEqual(max);
    }
    if (!singleCol) {
      if (frames.length === 1) {
        expect(frames[0].x + frames[0].width / 2).toBeCloseTo(center, 0);
      } else {
        expect(frames[0].y).toBeCloseTo(frames[1].y, 0);
        expect(frames[1].x).toBeGreaterThan(frames[0].x + width);
      }
    }
  }
}

test('hero renders halftone specimen without slop and sorts projects newest-first with date filters', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: /Brand identity, print layout/i })).toBeVisible();
  await expect(page.locator('.hero-feature')).toHaveCount(0);
  await expect(page.locator('.hero-specimen canvas')).toBeVisible();

  await page.getByRole('link', { name: 'Selected work' }).click();
  await expect(page).toHaveURL(/#selected-work$/);

  const cards = page.locator('.work-section .card-link');
  await expect(cards).toHaveCount(6);
  const years = await cards.locator('.card-timeline').allTextContents();
  expect(years).toEqual(['Dec 2025 – Mar 2026', '2026', '2026', '2025', '2025', '2024']);

  await page.getByRole('button', { name: /2026/ }).click();
  await expect(cards).toHaveCount(3);
  await expect(page).toHaveURL(/year=2026/);

  await page.getByRole('button', { name: /2025/ }).click();
  await expect(cards).toHaveCount(2);

  await page.getByRole('button', { name: /All years/ }).click();
  await expect(cards).toHaveCount(6);

  await page.getByRole('button', { name: /Sort order:/ }).click();
  const reversedYears = await cards.locator('.card-timeline').allTextContents();
  expect(reversedYears).toEqual(['2024', '2025', '2025', '2026', '2026', 'Dec 2025 – Mar 2026']);
  await page.getByRole('button', { name: /Sort order:/ }).click();

  const links = await cards.evaluateAll((elements) => elements.map((element) => element.href));
  for (const link of links) {
    expect(new URL(link).pathname).toMatch(/^\/portfolio\/[a-z-]+\/$/);
    expect((await page.goto(link)).ok()).toBe(true);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.case-spec-grid dt')).toHaveCount(4);
    const chapterLinks = page.getByRole('navigation', { name: 'In this project' }).getByRole('link');
    expect(await chapterLinks.count()).toBeGreaterThanOrEqual(2);
    const targets = await chapterLinks.evaluateAll((anchors) =>
      anchors.map(({ hash }) => document.getElementById(hash.slice(1))?.tagName)
    );
    expect(targets).toEqual(Array(targets.length).fill('SECTION'));
    const more = page.getByRole('region', { name: 'Explore more work' }).locator('.card-link');
    await expect(more).toHaveCount(3);
    const suggested = await more.evaluateAll((items) => items.map((item) => item.href));
    expect(new Set(suggested).size).toBe(3);
    expect(suggested).not.toContain(link);
    const artwork = page.getByRole('button', { name: /Enlarge/ }).first();
    await artwork.scrollIntoViewIfNeeded();
    await expect.poll(() => artwork.locator('img').evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    await expectAlignedRows(page.locator('.artwork-row'));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      await page.evaluate(() => window.innerWidth)
    );
  }
  expect(errors).toEqual([]);
});

test('opens direct aspect-preserving illustration gallery and verifies about/contact interactions', async ({ page, isMobile }) => {
  await page.goto('./work/');
  if (isMobile) {
    const menu = page.getByRole('button', { name: 'Menu' });
    await menu.click();
    await expect(page.getByRole('button', { name: 'Close' })).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    await menu.click();
  }
  await page.getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Illustrations', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Digital Illustration Gallery' })).toBeVisible();

  const artworks = page.locator('.gallery-tile-btn');
  await expect(artworks).toHaveCount(12);
  await page.getByRole('button', { name: /Posters & events/ }).click();
  await expect(artworks).toHaveCount(3);
  await page.getByRole('button', { name: /All illustrations/ }).click();
  await expect(artworks).toHaveCount(12);

  await artworks.first().click();
  const dialog = page.getByRole('dialog', { name: 'Artwork viewer' });
  await expect(dialog.locator('figcaption')).toContainText('1 / 12');
  await page.keyboard.press('ArrowRight');
  await expect(dialog.locator('figcaption')).toContainText('2 / 12');
  await page.keyboard.press('ArrowRight');
  await expect(dialog.locator('img')).toHaveAttribute('src', /digital-illustrations-1-3\.webp$/);
  await dialog.getByRole('button', { name: 'Close artwork' }).click();
  await expect(dialog).toBeHidden();
  await expect(artworks.first()).toBeFocused();

  await page.goto('./digital-illustrations/');
  await expect(page.locator('.gallery-tile-btn')).toHaveCount(12);

  await page.goto('./contact/');
  await expect(page.getByRole('heading', { level: 1, name: 'About Me' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Links and music/i })).toHaveCount(1);
  await expect(page.locator('.about-skills dt')).toHaveCount(6);
  const portrait = page.locator('.about-bio img');
  await expect(portrait).toHaveCount(1);
  await expect(portrait).toHaveAttribute('src', /contact-1-1\.webp$/);
  const [photo, copy] = await Promise.all([portrait.boundingBox(), page.locator('.about-bio .project-copy').boundingBox()]);
  if (page.viewportSize().width > 760) {
    expect(photo.x + photo.width).toBeLessThan(copy.x);
  } else {
    expect(photo.y + photo.height).toBeLessThan(copy.y);
  }
  await expect(page.locator('.personal-mosaic figure')).toHaveCount(7);
  await expect(page.locator('.personal-mosaic img').last()).toHaveJSProperty('complete', true);
  await expect(page.locator('.social-tile')).toHaveCount(4);
  await expect(page.getByRole('link', { name: 'Open playlist on Spotify' })).toHaveAttribute('href', /^https:\/\/open.spotify.com\/playlist\//);
  await page.getByRole('button', { name: /Spotify playlist/i }).click();
  await expect(page.locator('iframe[title="Spotify playlist"]')).toBeVisible();
  await expect(page.getByRole('link', { name: 'View Resume' })).toHaveAttribute('href', /^https:\/\/drive.google.com/);
  await expect(page.getByRole('link', { name: 'lorozcodesign@gmail.com' }).first()).toHaveAttribute('href', 'mailto:lorozcodesign@gmail.com');
});

test('honors reduced motion, redirects legacy slug, and fits narrow to ultrawide viewports', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.locator('.hero-copy')).toHaveCSS('animation-name', 'none');
  for (const width of [320, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    )).toBe(true);
  }
  await page.goto('./copy-of-four-leaf-cafe-and-bakery-branding-and-identity/');
  await expect(page).toHaveURL(/\/panecitos-cris\/$/);
});

test('keeps Four Leaf mat geometry cleanly aligned and Elk Grove embeds 9:16', async ({ page }) => {
  await page.goto('./four-leaf-cafe/');
  const first = page.locator('.case-study .artwork-frame').first();
  await expect(first.locator('.artwork-image')).toHaveAttribute('data-mat', 'four-leaf');
  await expect(first.locator('img')).toHaveCSS('max-height', 'none');

  await page.goto('./elk-grove-power-sports/');
  const players = page.locator('.video-frame');
  await expect(players).toHaveCount(2);
  const frames = await players.evaluateAll((items) =>
    items.map((frame) => ({ width: frame.clientWidth, height: frame.clientHeight }))
  );
  expect(frames[0]).toEqual(frames[1]);
  for (const frame of frames) expect(frame.width / frame.height).toBeCloseTo(9 / 16, 2);
  await page.getByRole('button', { name: /Play reel/i }).first().click();
  await expect(page.locator('iframe.video-frame')).toHaveCount(1);
});

test('downloads valid updated portfolio PDF and checks chapter anchors & footer consistency', async ({ page }) => {
  await page.goto('./work/');
  const started = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download portfolio PDF' }).first().click();
  const download = await started;
  expect(download.suggestedFilename()).toBe('lizette-orozco-portfolio.pdf');
  const file = await readFile(await download.path());
  expect(file.subarray(0, 5).toString()).toBe('%PDF-');
  expect(file.length).toBeGreaterThan(100_000);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./elk-grove-power-sports/');
  const jump = page.getByRole('navigation', { name: 'In this project' })
    .getByRole('link', { name: 'Video highlights' });
  await jump.press('Enter');
  await expect(page).toHaveURL(/#project-section-5$/);

  const footer = page.getByRole('contentinfo');
  const common = await footer.getByRole('link').evaluateAll((items) => items.map((item) => item.textContent.trim()));
  expect(common).toEqual(expect.arrayContaining([
    'Lizette Orozco', 'lorozcodesign@gmail.com', 'Designs', 'Illustrations', 'About Me', 'Resume',
    'Portfolio PDF', 'Instagram', 'LinkedIn', 'GitHub', 'Back to top',
  ]));
});
