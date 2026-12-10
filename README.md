# Lizette Orozco Portfolio

A React portfolio with six design case studies, a digital illustration gallery, and an About Me page. Artwork is bundled with the site. Spotify and the case-study videos retain their original embed providers.

## Run locally

Use Node.js 24.

```sh
npm ci
npm run dev
```

```sh
npm run build
npm run preview
```

The build writes to `dist/`. Every page has its own HTML entry so direct links work on GitHub Pages, including under a repository subpath.

## Run the browser checks

```sh
npx playwright install chromium webkit
npm test
```

The suite previews the production build under `/portfolio/` and exercises desktop Chromium and iPhone-sized viewports in Chromium and WebKit. To use installed Chrome for Chromium checks, set `PLAYWRIGHT_CHANNEL=chrome` in your environment.

## Edit the portfolio

- Edit the page copy and media references in `src/portfolio.json`.
- Put artwork in `public/artwork/`.
- Edit the layout, palette, and featured artwork reveal in `src/style.css`.
- Set `VITE_REPOSITORY_URL` to the GitHub repository URL at build time to show a GitHub link in the footer.

## Update the downloadable PDF

After changing the selected work, run `npm run pdf` with Playwright Chromium installed. The script prints the landscape portfolio into `public/lizette-orozco-portfolio.pdf`. It uses the same artwork and project descriptions as the site, with print-specific artwork selections in `scripts/portfolio-pdf.mjs`. Commit the regenerated PDF when publishing the update.

## Deploy to GitHub Pages

Use the contents of this React folder as the repository root, including the hidden `.github/` directory. In GitHub, open **Settings → Pages**, set **Source** to **GitHub Actions**, and push to `main` or run **Deploy portfolio to GitHub Pages** from the Actions tab. The workflow builds and publishes `dist/` and links to the resulting Pages URL.

For the optional footer link, create an Actions repository variable called `VITE_REPOSITORY_URL` using the repository's public URL.
