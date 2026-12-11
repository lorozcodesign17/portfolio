import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import pages from './portfolio.json';
import './style.css';

const root = new URL(
  import.meta.env.DEV ? '/' : document.querySelector('meta[name="portfolio-root"]').content,
  window.location.href,
);
const rawCurrent = window.location.pathname.slice(root.pathname.length).replace(/^\/|\/$/g, '') || 'work';
const legacyRedirects = {
  'copy-of-four-leaf-cafe-and-bakery-branding-and-identity': 'panecitos-cris',
};
const current = legacyRedirects[rawCurrent] || rawCurrent;
if (legacyRedirects[rawCurrent] && window.location.pathname !== new URL(current + '/', root).pathname) {
  window.history.replaceState(null, '', new URL(current + '/', root).href);
}

const page = pages[current];
const work = pages.work;
const projects = [...work.covers].sort((a, b) => (b.sortDate || b.year).localeCompare(a.sortDate || a.year));
const nav = [['work', 'Designs'], ['illustrations', 'Illustrations'], ['contact', 'About Me']];
const isDesign = current === 'work' || projects.some(({ slug }) => slug === current);
const selected = isDesign ? 'work' : current === 'contact' ? 'contact' : 'illustrations';
const project = projects.find(({ slug }) => slug === current);
const href = (slug = '') => new URL(slug ? slug + '/' : '', root).href;
const image = (name) => new URL('artwork/' + name, root).href;
const portfolioPdf = new URL('lizette-orozco-portfolio.pdf', root).href;
const social = ['LinkedIn', 'Instagram', 'Email'].map((name, index) => [name, work.socials[index]]);
const [linkedin, instagram, email] = social;
const repo = import.meta.env.VITE_REPOSITORY_URL || 'https://github.com/lorozcodesign17/portfolio-';

function Icon({ name = 'diagonal', size = 16 }) {
  const shapes = {
    diagonal: 'M5 19 19 5M7 5h12v12',
    down: 'M12 4v16m-6-6 6 6 6-6',
    up: 'M12 20V4m-6 6 6-6 6 6',
    left: 'M20 12H4m7-7-7 7 7 7',
    right: 'M4 12h16m-7-7 7 7-7 7',
    close: 'm6 6 12 12M6 18 18 6',
    menu: 'M4 8h16M4 16h16',
    expand: 'M14 4h6v6m0-6-6 6M10 20H4v-6m0 6 6-6',
    copy: 'M8 8V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-3M5 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z',
    check: 'm5 13 4 4L19 7',
    sort: 'M3 6h14M3 12h10M3 18h6m10-2 3 3 3-3m-3 3V7',
    video: 'm15 10 5-3v10l-5-3ZM4 7h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z',
    music: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={shapes[name]} />
  </svg>;
}

/**
 * Renders a halftone dot print specimen derived from Lizette's four-leaf clover
 * and calligraphic mark directly into the hero canvas. Samples the source composition
 * once and runs at 10 fps only while intersecting the viewport.
 */
function HeroHalftone() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const logicalW = 540;
    const logicalH = 450;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    ctx.scale(dpr, dpr);

    const cell = 10;
    const cols = Math.floor(logicalW / cell);
    const rows = Math.floor(logicalH / cell);

    // Offscreen channels: R = blush accent mask, G = primary paper ink luminance
    const offscreen = document.createElement('canvas');
    offscreen.width = cols;
    offscreen.height = rows;
    const pen = offscreen.getContext('2d', { willReadFrequently: true });
    pen.clearRect(0, 0, cols, rows);

    const cx = cols * 0.56;
    const cy = rows * 0.46;

    // Subtle stipple background ring pattern (Paper channel G)
    const fieldGrad = pen.createRadialGradient(cx, cy, cols * 0.05, cx, cy, cols * 0.48);
    fieldGrad.addColorStop(0, 'rgba(0, 140, 0, 0.36)');
    fieldGrad.addColorStop(0.6, 'rgba(0, 90, 0, 0.22)');
    fieldGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    pen.fillStyle = fieldGrad;
    pen.beginPath();
    pen.arc(cx, cy, cols * 0.48, 0, Math.PI * 2);
    pen.fill();

    // Sweeping calligraphic arc echoing the script L from Lizette's logomark (Paper channel G)
    pen.strokeStyle = 'rgb(0, 210, 0)';
    pen.lineWidth = cols * 0.09;
    pen.lineCap = 'round';
    pen.beginPath();
    pen.moveTo(cols * 0.18, rows * 0.78);
    pen.bezierCurveTo(cols * 0.12, rows * 0.28, cols * 0.52, rows * 0.08, cols * 0.42, rows * 0.42);
    pen.bezierCurveTo(cols * 0.34, rows * 0.68, cols * 0.22, rows * 0.84, cols * 0.78, rows * 0.82);
    pen.stroke();

    // Orbital print registration circle
    pen.strokeStyle = 'rgb(0, 165, 0)';
    pen.lineWidth = 1.1;
    pen.beginPath();
    pen.arc(cx, cy, cols * 0.36, 0, Math.PI * 2);
    pen.stroke();

    // Four-leaf clover petals painted with soft radial volume (Blush channel R)
    const leafRadius = cols * 0.13;
    const offset = cols * 0.13;
    const drawHeartLeaf = (angle) => {
      pen.save();
      pen.translate(cx, cy);
      pen.rotate(angle);
      const grad = pen.createRadialGradient(0, -offset * 1.15, 1, 0, -offset, leafRadius * 1.5);
      grad.addColorStop(0, 'rgb(255, 40, 0)');
      grad.addColorStop(0.7, 'rgb(215, 25, 0)');
      grad.addColorStop(1, 'rgb(130, 10, 0)');
      pen.fillStyle = grad;
      pen.beginPath();
      pen.moveTo(0, -1);
      pen.bezierCurveTo(-leafRadius * 1.25, -offset * 0.9, -leafRadius * 0.95, -offset * 2.1, -leafRadius * 0.2, -offset * 1.85);
      pen.lineTo(0, -offset * 1.55);
      pen.lineTo(leafRadius * 0.2, -offset * 1.85);
      pen.bezierCurveTo(leafRadius * 0.95, -offset * 2.1, leafRadius * 1.25, -offset * 0.9, 0, -1);
      pen.fill();
      pen.restore();
    };

    for (const angle of [-Math.PI / 4, Math.PI / 4, (3 * Math.PI) / 4, -(3 * Math.PI) / 4]) {
      drawHeartLeaf(angle);
    }

    // Tapered stem (Paper channel G)
    pen.strokeStyle = 'rgb(0, 235, 0)';
    pen.lineWidth = 2.2;
    pen.beginPath();
    pen.moveTo(cx, cy + 1);
    pen.quadraticCurveTo(cx + 1, cy + cols * 0.22, cx - cols * 0.08, cy + cols * 0.34);
    pen.stroke();

    const pixels = pen.getImageData(0, 0, cols, rows).data;
    const dots = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;
        const blush = pixels[i] / 255;
        const paper = pixels[i + 1] / 255;
        const light = Math.max(blush, paper);
        if (light < 0.08) continue;
        dots.push({
          x: x * cell + cell / 2,
          y: y * cell + cell / 2,
          light,
          isBlush: blush >= paper,
          phase: (x * 0.28 + y * 0.19),
        });
      }
    }

    let pointer = null;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = (step) => {
      ctx.clearRect(0, 0, logicalW, logicalH);
      for (const dot of dots) {
        const wave = reduced ? 0 : Math.sin(dot.phase - step * 0.18) * 0.07;
        let boost = 0;
        if (pointer && !reduced) {
          const dx = dot.x - pointer.x;
          const dy = dot.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 76) boost = (1 - dist / 76) * 0.22;
        }
        const radius = Math.max(0.8, (dot.light + wave + boost) * (cell * 0.44));
        ctx.fillStyle = dot.isBlush ? '#f0b9d1' : '#f5f6fb';
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    draw(0);
    if (reduced) return;

    const onMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer = {
        x: ((event.clientX - rect.left) / rect.width) * logicalW,
        y: ((event.clientY - rect.top) / rect.height) * logicalH,
      };
    };
    const onLeave = () => { pointer = null; };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);

    let rafId = 0;
    let last = 0;
    let step = 0;
    let visible = true;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    io.observe(canvas);

    const loop = (now) => {
      rafId = requestAnimationFrame(loop);
      if (!visible || now - last < 100) return; // 10 fps print cadence
      last = now;
      draw(step++);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <figure className="hero-specimen" aria-label="Halftone dot specimen of Lizette Orozco four-leaf clover mark">
    <canvas ref={canvasRef} />
  </figure>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef(null);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const headerClass = ['site-header', current === 'work' && 'over-hero',
    scrolled && 'is-scrolled', open && 'menu-open'].filter(Boolean).join(' ');
  return <header className={headerClass} onKeyDown={(event) => {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      menu.current?.focus();
    }
  }}>
    <a className="skip" href="#main">Skip to content</a>
    <div className="header-inner layout">
      <a className="brand" href={href()} aria-label="Lizette Orozco home">
        <img src={image(work.logo)} width="200" height="38" alt="Lizette Orozco" />
      </a>
      <button className="menu-button" ref={menu} type="button" aria-expanded={open}
        aria-controls="navigation" onClick={() => setOpen((prev) => !prev)}>
        {open ? 'Close' : 'Menu'} <Icon name={open ? 'close' : 'menu'} />
      </button>
      <nav id="navigation" className={open ? 'primary-nav is-open' : 'primary-nav'} aria-label="Main">
        {nav.map(([slug, label]) =>
          <a key={slug} href={href(slug === 'work' ? '' : slug)}
            aria-current={selected === slug ? 'page' : undefined}>{label}</a>
        )}
        <a className="mobile-contact" href={email[1]}>Get in touch <Icon /></a>
      </nav>
      <div className="header-actions">
        <a className="header-cta" href={email[1]}>Get in touch <Icon /></a>
      </div>
    </div>
  </header>;
}

function Hero() {
  return <section className="hero">
    <div className="hero-inner layout">
      <div className="hero-copy">
        <p className="hero-eyebrow">{work.heroEyebrow}</p>
        <h1>{work.heroTitle}</h1>
        <p className="hero-intro">{work.heroCopy}</p>
        <div className="hero-actions">
          <a className="btn-hero-primary" href="#selected-work">Selected work <Icon name="down" /></a>
          <a className="btn-hero-secondary" href={portfolioPdf} download>Download portfolio PDF <Icon name="down" /></a>
        </div>
      </div>
      <HeroHalftone />
    </div>
  </section>;
}

function Cards({ covers, compact = false }) {
  return <div className={compact ? 'cards more-cards' : 'cards'}>
    {covers.map((cover) =>
      <article key={cover.slug} className="card">
        <a className="card-link" href={href(cover.slug)}
          aria-label={`${cover.shortTitle || cover.title}, ${cover.category}, ${cover.timeline || cover.year}`}>
          <div className="card-art">
            <img src={image(cover.image.url)} alt={cover.image.alt || cover.title}
              loading="eager" decoding="sync" width={cover.image.width} height={cover.image.height} />
          </div>
          <div className="card-details">
            <p className="card-category">
              <span>{cover.category}</span>
              {cover.timeline && <span className="card-timeline">{cover.timeline}</span>}
            </p>
            <div className="card-title">
              <h3>{cover.shortTitle || cover.title}</h3>
              <span className="card-arrow"><Icon /></span>
            </div>
            {!compact && cover.description && <p className="card-description">{cover.description}</p>}
            {!compact && cover.impact && <p className="card-footer-meta">{cover.role} — {cover.impact}</p>}
          </div>
        </a>
      </article>
    )}
  </div>;
}

const yearFilters = [
  ['all', 'All years'],
  ['2026', '2026'],
  ['2025', '2025'],
  ['2024', '2024'],
];
const disciplineFilters = [
  ['all', 'All'],
  ['identity', 'Brand identity'],
  ['social', 'Social & content'],
  ['print', 'Print & layout'],
];

function Designs() {
  const initial = new URLSearchParams(window.location.search);
  const [year, setYear] = useState(() => (['all', '2026', '2025', '2024'].includes(initial.get('year')) ? initial.get('year') : 'all'));
  const [discipline, setDiscipline] = useState(() => (['all', 'identity', 'social', 'print'].includes(initial.get('discipline')) ? initial.get('discipline') : 'all'));
  const [sortOrder, setSortOrder] = useState(() => (initial.get('sort') === 'oldest' ? 'oldest' : 'newest'));

  useEffect(() => {
    const params = new URLSearchParams();
    if (year !== 'all') params.set('year', year);
    if (discipline !== 'all') params.set('discipline', discipline);
    if (sortOrder !== 'newest') params.set('sort', sortOrder);
    const qs = params.toString();
    const target = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', target);
  }, [year, discipline, sortOrder]);

  const yearCounts = useMemo(() => {
    const counts = { all: projects.length, '2026': 0, '2025': 0, '2024': 0 };
    for (const p of projects) if (counts[p.year] !== undefined) counts[p.year] += 1;
    return counts;
  }, []);

  const visibleProjects = useMemo(() => {
    const list = projects.filter((p) =>
      (year === 'all' || p.year === year) && (discipline === 'all' || p.discipline === discipline)
    );
    return sortOrder === 'newest' ? list : [...list].reverse();
  }, [year, discipline, sortOrder]);

  return <>
    <Hero />
    <section className="work-section layout" id="selected-work" aria-labelledby="work-title">
      <div className="section-heading">
        <div>
          <h2 id="work-title">Selected work</h2>
          <p className="section-sub">Six case studies sorted newest first from 2026 to 2024 across identity systems, print publications, and social campaigns</p>
        </div>
        <a className="text-link" href={portfolioPdf} download>Download portfolio PDF <Icon name="down" /></a>
      </div>

      <div className="filter-bar" role="region" aria-label="Filter projects by date and discipline">
        <div className="filter-groups">
          <div className="filter-group" role="group" aria-label="Filter by year">
            <span className="filter-group-label">Date:</span>
            {yearFilters.map(([key, label]) =>
              <button key={key} type="button" className="filter-pill"
                aria-pressed={year === key} onClick={() => setYear(key)}>
                {label} <span className="filter-pill-count">{yearCounts[key]}</span>
              </button>
            )}
          </div>
          <div className="filter-group" role="group" aria-label="Filter by discipline">
            <span className="filter-group-label">Discipline:</span>
            {disciplineFilters.map(([key, label]) =>
              <button key={key} type="button" className="filter-pill"
                aria-pressed={discipline === key} onClick={() => setDiscipline(key)}>
                {label}
              </button>
            )}
          </div>
        </div>
        <button type="button" className="sort-toggle"
          aria-label={`Sort order: ${sortOrder === 'newest' ? 'Newest first' : 'Chronological'}`}
          onClick={() => setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))}>
          <Icon name="sort" />
          {sortOrder === 'newest' ? 'Newest first' : 'Chronological'}
        </button>
      </div>

      {visibleProjects.length > 0
        ? <Cards covers={visibleProjects} />
        : <div className="filter-empty">
            <p>No projects match {year} in {disciplineFilters.find(([k]) => k === discipline)?.[1]}</p>
            <button type="button" className="action-button" onClick={() => { setYear('all'); setDiscipline('all'); }}>
              Reset filters
            </button>
          </div>}
    </section>
  </>;
}

function Footer() {
  const profiles = [instagram, linkedin, ...(repo ? [['GitHub', repo]] : [])];
  return <footer className="footer">
    <div className="layout footer-grid">
      <div className="footer-signature">
        <a className="footer-name" href={href()}>Lizette Orozco</a>
        <a className="footer-email" href={email[1]}>{email[1].slice(7)} <Icon /></a>
      </div>
      <nav className="footer-nav" aria-label="Footer">
        {nav.map(([slug, label]) => <a key={slug} href={href(slug === 'work' ? '' : slug)}>{label}</a>)}
        <a href={work.resumeUrl} target="_blank" rel="noreferrer">Resume <Icon /></a>
      </nav>
    </div>
    <div className="layout footer-bottom">
      <div className="footer-resources">
        <a href={portfolioPdf} download>Portfolio PDF <Icon name="down" /></a>
        {profiles.map(([label, url]) =>
          <a key={label} href={url} target="_blank" rel="noreferrer">{label} <Icon /></a>
        )}
      </div>
      <a href="#top">Back to top <Icon name="up" /></a>
    </div>
  </footer>;
}

function Artwork({ pictures, name, onOpen, eager = false }) {
  const aspect = (picture) => picture.width / picture.height;
  const formats = new Map();
  for (const picture of pictures) {
    const ratio = aspect(picture);
    const format = ratio < .95 ? 'portrait' : ratio <= 1.17 ? 'square' : ratio <= 1.65 ? 'landscape' : 'wide';
    if (!formats.has(format)) formats.set(format, []);
    formats.get(format).push(picture);
  }
  const rows = [];
  for (const [format, group] of formats) {
    const ratios = group.map(aspect);
    const mixed = Math.max(...ratios) / Math.min(...ratios) > 1.14;
    const ordered = mixed ? group.toSorted((a, b) => aspect(a) - aspect(b)) : group;
    let outlier;
    if (mixed && ordered.length % 2) {
      const narrowEndGap = aspect(ordered[1]) / aspect(ordered[0]);
      const wideEndGap = aspect(ordered.at(-1)) / aspect(ordered.at(-2));
      outlier = narrowEndGap > wideEndGap ? ordered.shift() : ordered.pop();
    }
    for (let start = 0; start < ordered.length; start += 2) {
      const items = ordered.slice(start, start + 2).sort((a, b) => group.indexOf(a) - group.indexOf(b));
      rows.push({ format, items });
    }
    if (outlier) rows.push({ format, items: [outlier] });
  }
  const galleryOrder = rows.flatMap(({ items }) => items);
  return <div className="artwork">
    {rows.map(({ format, items }, rowIndex) => <div key={items[0].url} className="artwork-row" data-format={format}>
      {items.map((picture) => {
        const { url, alt, width, height, mat, caption, frame } = picture;
        const index = galleryOrder.indexOf(picture);
        return <figure key={url}>
          <button className="artwork-frame" type="button"
            onClick={(event) => onOpen(galleryOrder, index, name, event.currentTarget)}
            aria-label={`Enlarge ${alt || caption || name + ' artwork ' + (index + 1)}`}>
            <span className="artwork-image" data-mat={mat} data-badge={frame === 'badge' ? 'true' : undefined}>
              <img src={image(url)} alt={alt || caption || `${name} artwork ${index + 1}`} width={width} height={height}
                loading={eager && rowIndex === 0 ? 'eager' : 'lazy'} decoding="async" />
            </span>
            <span className="zoom-icon"><Icon name="expand" /></span>
          </button>
          {caption && <figcaption className="art-caption">{caption}</figcaption>}
        </figure>;
      })}
    </div>)}
  </div>;
}

function ProjectMedia({ urls, titles = [], singleTitle }) {
  const [loaded, setLoaded] = useState({});
  const [first] = urls;
  if (new URL(first).hostname === 'open.spotify.com') {
    const external = new URL(first);
    external.pathname = external.pathname.replace('/embed', '');
    external.search = '';
    const active = Boolean(loaded[first]);
    return <div className="playlist embed-card">
      <div className="embed-shell playlist-frame">
        {active
          ? <iframe src={first} title="Spotify playlist" height="352"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
          : <button type="button" className="embed-facade" onClick={() => setLoaded({ ...loaded, [first]: true })}>
              <div className="embed-facade-content">
                <span className="embed-facade-badge"><Icon name="music" /> Spotify playlist</span>
                <strong>{singleTitle || 'Latest Tunes playlist on Spotify'}</strong>
                <span>Click to load interactive player, or open in Spotify below</span>
              </div>
            </button>}
      </div>
      <a className="text-link" href={external.href} target="_blank" rel="noreferrer">Open playlist on Spotify <Icon /></a>
    </div>;
  }

  const posters = ['elk-grove-power-sports-7-1.webp', 'elk-grove-power-sports-6-1.webp'];
  return <div className="embeds">{urls.map((url, index) => {
    const label = titles[index] || `Short-form video ${index + 1}`;
    const active = Boolean(loaded[url]);
    return <figure key={url} className="embed-card">
      <div className="embed-shell video-frame">
        {active
          ? <iframe src={url} title={label} allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen className="video-frame" />
          : <button type="button" className="embed-facade" onClick={() => setLoaded({ ...loaded, [url]: true })}>
              <img className="embed-facade-bg" src={image(posters[index % posters.length])} alt="" width="1200" height="659" />
              <div className="embed-facade-content">
                <span className="embed-facade-badge"><Icon name="video" /> Play reel</span>
                <strong>{label}</strong>
                <span>Loads Adobe Creative Cloud video embed inside this frame</span>
              </div>
            </button>}
      </div>
      <figcaption className="embed-caption-title">{label}</figcaption>
      <a className="text-link" href={url} target="_blank" rel="noreferrer">Watch externally <Icon /></a>
    </figure>;
  })}</div>;
}

function Lightbox({ dialog, selection, setSelection, onClose }) {
  const { pictures, index, name } = selection;
  const move = (offset) => setSelection({ pictures, index: (index + offset + pictures.length) % pictures.length, name });
  const picture = pictures[index];
  return <dialog ref={dialog} className="lightbox" aria-label="Artwork viewer" onClose={onClose}
    onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }}
    onKeyDown={(event) => {
      if (pictures.length > 1 && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }}>
    <button className="lightbox-close" type="button" onClick={() => dialog.current.close()} aria-label="Close artwork"><Icon name="close" size={18} /></button>
    {picture && <figure>
      <div className="lightbox-image" data-mat={picture.mat}>
        <img src={image(picture.url)} alt={picture.alt || picture.title || `${name} artwork ${index + 1}`}
          width={picture.width} height={picture.height} />
      </div>
      <figcaption>
        {picture.title || picture.caption || picture.alt || name}
        {picture.medium ? ` (${picture.medium})` : ''}
        {pictures.length > 1 && ` — ${index + 1} / ${pictures.length}`}
      </figcaption>
    </figure>}
    {pictures.length > 1 && <div className="lightbox-controls">
      <button type="button" onClick={() => move(-1)} aria-label="Previous artwork"><Icon name="left" size={18} /></button>
      <button type="button" onClick={() => move(1)} aria-label="Next artwork"><Icon name="right" size={18} /></button>
    </div>}
  </dialog>;
}

function Copy({ paragraphs, contact }) {
  const [title, ...lines] = paragraphs.flatMap((text) => text.split(/\n+/))
    .filter((line) => line !== 'Resume' || !contact);
  if (contact && lines.every((line) => line.includes(':'))) {
    return <div className="project-copy">
      <h2>{title}</h2>
      <dl className="about-skills">{lines.map((line) => {
        const colon = line.indexOf(':');
        return <div key={line}>
          <dt>{line.slice(0, colon)}</dt>
          <dd>{line.slice(colon + 1).trim()}</dd>
        </div>;
      })}</dl>
    </div>;
  }
  return <div className="project-copy">
    <h2>{title}</h2>
    {lines.length > 0 && <div className="copy-body">{lines.map((line, index) => {
      if (['Deliverables', 'Skills', 'Tools', 'Strategic Focus', 'Key Skills'].includes(line)) {
        return <h3 key={index}>{line}</h3>;
      }
      if (contact && line.startsWith('+1')) return <p key={index}><a href="tel:+12098516503">{line}</a></p>;
      if (contact && line.includes('@')) return <p key={index}><a href={email[1]}>{line}</a></p>;
      return <p key={index} className={index === 0 && !line.endsWith('.') && lines.length > 1 ? 'project-meta' : undefined}>{line}</p>;
    })}</div>}
  </div>;
}

const projectSection = (index) => `project-section-${index + 1}`;

function Blocks({ blocks, onOpen, start = 0 }) {
  return blocks.map((block, index) => {
    const id = projectSection(index + start);
    const mediaHeading = block.chapter && !block.paragraphs;
    return <section className="project-block" id={id} key={id}
      tabIndex={block.chapter ? -1 : undefined}
      aria-labelledby={mediaHeading ? `${id}-heading` : undefined}>
      {mediaHeading && <h2 className="project-media-heading" id={`${id}-heading`}>{block.chapter}</h2>}
      {block.paragraphs && <Copy paragraphs={block.paragraphs} contact={current === 'contact'} />}
      {block.pictures && <Artwork pictures={block.pictures} name={page.title} onOpen={onOpen} eager={index + start === 0} />}
      {block.frames?.length > 0 && <ProjectMedia urls={block.frames} titles={block.frameTitles} singleTitle={block.frameTitle} />}
      {block.caption && <p className="art-caption">{block.caption}</p>}
      {block.anchors?.length > 0 && <div className="project-links">{block.anchors.map(({ text, url }) =>
        <a className="text-link" href={url} key={url} target="_blank" rel="noreferrer">{text} <Icon /></a>
      )}</div>}
    </section>;
  });
}

function PageHeading({ title, description, back }) {
  return <div className="page-heading">
    {back && <a className="back-link" href={href(back[0] === 'work' ? '' : back[0])}><Icon name="left" /> {back[1]}</a>}
    <div className="page-heading-content">
      <h1>{title}</h1>
      {description && <p className="page-description">{description}</p>}
    </div>
  </div>;
}

function CaseOpening({ meta }) {
  const [activeChapter, setActiveChapter] = useState(null);
  useEffect(() => {
    const headings = page.blocks
      .map((b, i) => (b.chapter ? projectSection(i) : null))
      .filter(Boolean);
    if (!headings.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible) setActiveChapter(visible.target.id);
      },
      { rootMargin: '-120px 0px -55% 0px' },
    );
    for (const id of headings) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const specs = page.specs;
  return <header className="case-opening">
    <a className="back-link" href={href()}><Icon name="left" /> All selected work</a>
    <div className="case-lead">
      <div>
        <p className="case-meta">{meta.category} <span>{meta.timeline || meta.year}</span></p>
        <h1>{meta.shortTitle || page.title}{meta.subtitle && <span>{meta.subtitle}</span>}</h1>
      </div>
      <p className="case-brief">{page.description}</p>
    </div>

    {specs && <dl className="case-spec-grid" aria-label="Project specifications">
      <div className="case-spec-item"><dt>Role</dt><dd>{specs.role}</dd></div>
      <div className="case-spec-item"><dt>Timeline</dt><dd>{specs.timeline}</dd></div>
      <div className="case-spec-item"><dt>Discipline</dt><dd>{specs.discipline}</dd></div>
      <div className="case-spec-item"><dt>Tools</dt><dd>{specs.tools}</dd></div>
    </dl>}

    {page.highlights?.length > 0 && <div className="case-highlights">
      {page.highlights.map((item) => <div key={item.label} className="case-highlight-card">
        <strong>{item.value}</strong>
        <span>{item.label}</span>
      </div>)}
    </div>}

    <nav className="project-chapters" aria-label="In this project">
      {page.blocks.map(({ chapter }, index) => {
        if (!chapter) return null;
        const target = projectSection(index);
        return <a href={`#${target}`} key={chapter} aria-current={activeChapter === target ? 'true' : undefined}>
          {chapter} <Icon name="down" />
        </a>;
      })}
    </nav>
  </header>;
}

function Project({ onOpen }) {
  const index = projects.indexOf(project);
  const moreProjects = [...projects.slice(index + 1), ...projects.slice(0, index)].slice(0, 3);
  return <article className="layout detail-page case-study project-edition"
    style={{ '--project-accent': page.accent }}>
    <CaseOpening meta={project} />
    <div className="detail-content"><Blocks blocks={page.blocks} onOpen={onOpen} /></div>
    <section className="more-projects" aria-labelledby="more-work-title">
      <div className="section-heading">
        <div>
          <h2 id="more-work-title">Explore more work</h2>
          <p className="section-sub">Additional brand identity, print, and social strategy case studies</p>
        </div>
        <a className="text-link" href={href()}>All selected work <Icon /></a>
      </div>
      <Cards covers={moreProjects} compact />
    </section>
  </article>;
}

const galleryCategories = [
  ['all', 'All illustrations'],
  ['posters', 'Posters & events'],
  ['scenes', 'Scenes & characters'],
  ['sketches', 'Sketchbook studies'],
];

function useMasonryColumnCount() {
  const getCount = () => {
    if (window.matchMedia('(max-width: 640px)').matches) return 1;
    if (window.matchMedia('(max-width: 760px)').matches) return 2;
    return 3;
  };
  const [count, setCount] = useState(getCount);
  useEffect(() => {
    const update = () => setCount(getCount());
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);
  return count;
}

function IllustrationsGallery({ onOpen }) {
  const galleryPage = pages['digital-illustrations'];
  const allPictures = galleryPage.blocks[0].pictures;
  const initialFilter = new URLSearchParams(window.location.search).get('filter') || 'all';
  const [filter, setFilter] = useState(
    galleryCategories.some(([k]) => k === initialFilter) ? initialFilter : 'all',
  );
  const columnCount = useMasonryColumnCount();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (filter === 'all') params.delete('filter');
    else params.set('filter', filter);
    const qs = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
  }, [filter]);

  const counts = useMemo(() => {
    const map = { all: allPictures.length, posters: 0, scenes: 0, sketches: 0 };
    for (const pic of allPictures) if (map[pic.category] !== undefined) map[pic.category] += 1;
    return map;
  }, [allPictures]);

  const filtered = useMemo(
    () => (filter === 'all' ? allPictures : allPictures.filter((p) => p.category === filter)),
    [allPictures, filter],
  );

  // Shortest-column distribution keeps multi-column gallery bottoms aligned
  const columns = useMemo(() => {
    const cols = Array.from({ length: columnCount }, () => []);
    const heights = Array(columnCount).fill(0);
    filtered.forEach((pic, index) => {
      let shortest = 0;
      for (let i = 1; i < columnCount; i++) {
        if (heights[i] < heights[shortest]) shortest = i;
      }
      cols[shortest].push({ pic, index });
      heights[shortest] += pic.height / pic.width + 0.16;
    });
    return cols;
  }, [filtered, columnCount]);

  return <article className="layout detail-page">
    <PageHeading title={galleryPage.title} description={galleryPage.description} back={['work', 'All selected work']} />

    <div className="filter-bar gallery-toolbar" role="region" aria-label="Filter illustrations by category">
      <div className="filter-groups">
        <div className="filter-group" role="group" aria-label="Illustration category">
          {galleryCategories.map(([key, label]) =>
            <button key={key} type="button" className="filter-pill"
              aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {label} <span className="filter-pill-count">{counts[key]}</span>
            </button>
          )}
        </div>
      </div>
      <span className="filter-group-label">Select any illustration to open full size</span>
    </div>

    <div className="gallery-masonry">
      {columns.map((items, colIdx) => <div key={colIdx} className="gallery-column">
        {items.map(({ pic, index }) => <figure key={pic.url} className="gallery-tile">
          <button type="button" className="gallery-tile-btn" data-paper={pic.paperBg ? 'true' : undefined}
            onClick={(e) => onOpen(filtered, index, galleryPage.title, e.currentTarget)}
            aria-label={`Enlarge ${pic.title} (${pic.medium})`}>
            <img src={image(pic.url)} alt={pic.alt} width={pic.width} height={pic.height}
              loading="eager" decoding="sync" />
          </button>
          <figcaption className="gallery-tile-caption">
            <strong>{pic.title}</strong>
            <span>{pic.year ? `${pic.medium}, ${pic.year}` : pic.medium}</span>
          </figcaption>
        </figure>)}
      </div>)}
    </div>
  </article>;
}

function About({ onOpen }) {
  const [bio, skills, contactBlock, personalBlock, keepInTouchBlock, playlistBlock] = page.blocks;
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('lorozcodesign@gmail.com');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = email[1];
    }
  };

  return <article className="layout detail-page about">
    <PageHeading title={page.title} description={page.description} back={['work', 'All selected work']} />

    <section className="about-bio">
      <div className="portrait-frame">
        <button className="artwork-frame" type="button"
          onClick={(e) => onOpen(bio.pictures, 0, 'Lizette Orozco', e.currentTarget)}
          aria-label={`Enlarge ${bio.pictures[0].alt}`}>
          <span className="artwork-image">
            <img src={image(bio.pictures[0].url)} alt={bio.pictures[0].alt}
              width={bio.pictures[0].width} height={bio.pictures[0].height} fetchPriority="high" />
          </span>
        </button>
      </div>
      <Copy paragraphs={bio.paragraphs} />
    </section>

    <div className="about-details">
      <Copy paragraphs={skills.paragraphs} contact />
      <aside className="contact-card" aria-label="Direct contact and hiring resources">
        <h2>Work with me</h2>
        <div className="contact-list">
          <a href="tel:+12098516503">+1 (209) 851-6503</a>
          <a href={email[1]}>lorozcodesign@gmail.com</a>
        </div>
        <div className="contact-actions">
          <a className="action-button action-button--primary" href={contactBlock.anchors[0].url} target="_blank" rel="noreferrer">
            {contactBlock.anchors[0].text} <Icon />
          </a>
          <a className="action-button" href={portfolioPdf} download>
            Portfolio PDF <Icon name="down" />
          </a>
          <button type="button" className="action-button" onClick={copyEmail}>
            <Icon name={copied ? 'check' : 'copy'} />
            {copied ? 'Email copied' : 'Copy email'}
          </button>
        </div>
        <span aria-live="polite" className="skip">{copied ? 'Copied lorozcodesign@gmail.com to clipboard.' : ''}</span>
      </aside>
    </div>

    <section className="detail-content">
      <div className="project-block">
        <Copy paragraphs={personalBlock.paragraphs} />
        <div className="personal-mosaic">
          {personalBlock.pictures.map((pic, index) => <figure key={pic.url}>
            <button type="button" className="artwork-frame"
              onClick={(e) => onOpen(personalBlock.pictures, index, 'Outside of work', e.currentTarget)}
              aria-label={`Enlarge ${pic.caption || pic.alt}`}>
              <span className="artwork-image">
                <img src={image(pic.url)} alt={pic.alt} width={pic.width} height={pic.height} loading="eager" decoding="sync" />
              </span>
              <span className="zoom-icon"><Icon name="expand" /></span>
            </button>
            <figcaption className="art-caption">{pic.caption}</figcaption>
          </figure>)}
        </div>
      </div>

      <div className="social-hub">
        <div>
          <Copy paragraphs={keepInTouchBlock.paragraphs} />
          <div className="social-links-grid">
            {page.socials.map((item) => <a key={item.label} className="social-tile" href={item.url} target="_blank" rel="noreferrer">
              <div>
                <strong>{item.label}</strong>
                <span>{item.handle}</span>
              </div>
              <Icon />
            </a>)}
          </div>
        </div>
        <ProjectMedia urls={playlistBlock.frames} singleTitle={playlistBlock.frameTitle} />
      </div>
    </section>
  </article>;
}

function App() {
  const dialog = useRef(null);
  const opener = useRef(null);
  const [selection, setSelection] = useState({ pictures: [], index: 0, name: '' });
  const open = (pictures, index, name, trigger) => {
    opener.current = trigger;
    setSelection({ pictures, index, name });
    dialog.current.showModal();
  };

  return <>
    <div id="top" tabIndex={-1} />
    <Header />
    <main id="main">
      {!page && current !== 'illustrations' && <div className="layout detail-page">
        <PageHeading title="Page not found" description="That portfolio route could not be found" back={['work', 'All selected work']} />
      </div>}
      {current === 'work' && <Designs />}
      {(current === 'illustrations' || current === 'digital-illustrations') && <IllustrationsGallery onOpen={open} />}
      {current === 'contact' && <About onOpen={open} />}
      {project && <Project onOpen={open} />}
    </main>
    <Footer />
    <Lightbox dialog={dialog} selection={selection} setSelection={setSelection}
      onClose={() => opener.current?.focus({ preventScroll: true })} />
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
