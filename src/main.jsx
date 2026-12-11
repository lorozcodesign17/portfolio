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
const projects = work.covers;
const nav = [['work', 'Designs'], ['illustrations', 'Illustrations'], ['contact', 'About Me']];
const isDesign = current === 'work' || projects.some(({ slug }) => slug === current);
const selected = isDesign ? 'work' : current === 'contact' ? 'contact' : 'illustrations';
const project = projects.find(({ slug }) => slug === current);
const href = (slug = '') => new URL(slug ? slug + '/' : '', root).href;
const image = (name) => new URL('artwork/' + name, root).href;
const portfolioPdf = new URL('lizette-orozco-portfolio.pdf', root).href;
const social = ['LinkedIn', 'Instagram', 'Email'].map((name, index) => [name, work.socials[index]]);
const [linkedin, instagram, email] = social;
const repo = import.meta.env.VITE_REPOSITORY_URL || 'https://github.com/lorozcodesign17/portfolio';
const chapterId = (label) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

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
    video: 'm15 10 5-3v10l-5-3ZM4 7h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z',
    music: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={shapes[name]} />
  </svg>;
}

/**
 * Renders a circular halftone gradient field framing Lizette's pink four-leaf clover
 * emblem directly into the hero canvas. Samples the bitmap once on mount and runs
 * at 10 fps only while intersecting the viewport.
 */
function HeroHalftone() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = 480;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cell = 8;
    const cols = Math.floor(size / cell);
    const rows = Math.floor(size / cell);

    // Offscreen channels: R = pink four-leaf clover, G = soft cobalt-periwinkle circular gradient
    const offscreen = document.createElement('canvas');
    offscreen.width = cols;
    offscreen.height = rows;
    const pen = offscreen.getContext('2d', { willReadFrequently: true });
    pen.clearRect(0, 0, cols, rows);

    const cx = cols * 0.5;
    const cy = rows * 0.5;
    const circleRadius = cols * 0.45;

    // Circular radial gradient dot backdrop (subtle periwinkle tint fading into cobalt)
    const fieldGrad = pen.createRadialGradient(cx, cy, cols * 0.04, cx, cy, circleRadius);
    fieldGrad.addColorStop(0, 'rgb(0, 175, 0)');
    fieldGrad.addColorStop(0.45, 'rgb(0, 130, 0)');
    fieldGrad.addColorStop(0.78, 'rgb(0, 68, 0)');
    fieldGrad.addColorStop(1, 'rgb(0, 0, 0)');
    pen.fillStyle = fieldGrad;
    pen.beginPath();
    pen.arc(cx, cy, circleRadius, 0, Math.PI * 2);
    pen.fill();

    // Subtle circular border ring in the same periwinkle channel
    pen.strokeStyle = 'rgb(0, 140, 0)';
    pen.lineWidth = 1;
    pen.beginPath();
    pen.arc(cx, cy, cols * 0.41, 0, Math.PI * 2);
    pen.stroke();

    // Symmetrical four-leaf clover emblem centered inside the circle (Blush channel R)
    const leafRadius = cols * 0.132;
    const offset = cols * 0.132;
    const drawHeartLeaf = (angle) => {
      pen.save();
      pen.translate(cx, cy);
      pen.rotate(angle);
      const grad = pen.createRadialGradient(0, -offset * 1.15, 0.5, 0, -offset * 1.1, leafRadius * 1.45);
      grad.addColorStop(0, 'rgb(255, 0, 0)');
      grad.addColorStop(0.7, 'rgb(225, 0, 0)');
      grad.addColorStop(1, 'rgb(165, 0, 0)');
      pen.fillStyle = grad;
      pen.beginPath();
      pen.moveTo(0, -cols * 0.032);
      pen.bezierCurveTo(-leafRadius * 1.32, -offset * 0.92, -leafRadius * 0.96, -offset * 2.15, -leafRadius * 0.2, -offset * 1.88);
      pen.lineTo(0, -offset * 1.56);
      pen.lineTo(leafRadius * 0.2, -offset * 1.88);
      pen.bezierCurveTo(leafRadius * 0.96, -offset * 2.15, leafRadius * 1.32, -offset * 0.92, 0, -cols * 0.032);
      pen.fill();
      pen.restore();
    };

    for (const angle of [-Math.PI / 4, Math.PI / 4, (3 * Math.PI) / 4, -(3 * Math.PI) / 4]) {
      drawHeartLeaf(angle);
    }

    const pixels = pen.getImageData(0, 0, cols, rows).data;
    const dots = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;
        const blush = pixels[i] / 255;
        const circle = pixels[i + 1] / 255;
        const isClover = blush > 0.25;
        const strength = isClover ? blush : circle;
        if (strength < 0.07) continue;

        const px = x * cell + cell / 2;
        const py = y * cell + cell / 2;
        const radialRatio = Math.min(1, Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / circleRadius);

        dots.push({
          x: px,
          y: py,
          strength,
          isClover,
          radialRatio,
          phase: x * 0.22 + y * 0.16,
        });
      }
    }

    let pointer = null;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = (step) => {
      ctx.clearRect(0, 0, size, size);
      for (const dot of dots) {
        const wave = reduced ? 0 : Math.sin(dot.phase - step * 0.18) * 0.045;
        let boost = 0;
        if (pointer && !reduced) {
          const dist = Math.hypot(dot.x - pointer.x, dot.y - pointer.y);
          if (dist < 76) boost = (1 - dist / 76) * 0.22;
        }
        const radius = Math.max(0.7, (dot.strength + wave + boost) * (cell * 0.43));
        if (dot.isClover) {
          ctx.fillStyle = dot.strength > 0.85 ? '#ffd6e9' : '#f0b9d1';
        } else {
          const alpha = Math.max(0.14, 0.72 - dot.radialRatio * 0.5);
          ctx.fillStyle = `rgba(148, 168, 246, ${alpha.toFixed(2)})`;
        }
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
        x: ((event.clientX - rect.left) / rect.width) * size,
        y: ((event.clientY - rect.top) / rect.height) * size,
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
      if (!visible || now - last < 100) return;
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

  return <figure className="hero-specimen" aria-label="Circular gradient halftone specimen framing Lizette Orozco four-leaf clover emblem">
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

function Designs() {
  return <>
    <Hero />
    <section className="work-section layout" id="selected-work" aria-labelledby="work-title">
      <div className="section-heading">
        <div>
          <h2 id="work-title">Selected work</h2>
          <p className="section-sub">Case studies across brand identity systems, print publications, and social campaigns</p>
        </div>
        <a className="text-link" href={portfolioPdf} download>Download portfolio PDF <Icon name="down" /></a>
      </div>
      <Cards covers={projects} />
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

function ArtworkFigure({ picture, index, galleryOrder, name, onOpen, eager = false, gridItem = false }) {
  const { url, alt, width, height, mat, caption, frame, fit } = picture;
  const imgProps = {
    src: image(url),
    alt: alt || caption || `${name} artwork ${index + 1}`,
    width,
    height,
    loading: 'eager',
    decoding: eager ? 'sync' : 'async',
  };
  return <figure className={gridItem ? 'artwork-grid-tile' : undefined}>
    <button className="artwork-frame" type="button"
      onClick={(event) => onOpen(galleryOrder, index, name, event.currentTarget)}
      aria-label={`Enlarge ${alt || caption || name + ' artwork ' + (index + 1)}`}>
      <span className="artwork-image" data-mat={mat}
        data-fit={fit}
        data-badge={frame === 'badge' ? 'true' : undefined}>
        <img {...imgProps} />
      </span>
      <span className="zoom-icon"><Icon name="expand" /></span>
    </button>
    {caption && <figcaption className="art-caption">{caption}</figcaption>}
  </figure>;
}

function Artwork({ pictures, name, onOpen, eager = false, layout = 'rows' }) {
  if (layout === 'grid') {
    const ratio = pictures[0] ? pictures[0].width / pictures[0].height : 1;
    const gridFormat = ratio < 0.9 ? 'portrait' : ratio <= 1.15 ? 'square' : 'landscape';
    return <div className="artwork-grid" data-format={gridFormat}>
      {pictures.map((picture, index) => (
        <ArtworkFigure key={picture.url} picture={picture} index={index} galleryOrder={pictures}
          name={name} onOpen={onOpen} eager={eager && index < 3} gridItem />
      ))}
    </div>;
  }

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
    const hasCoverFit = group.every((item) => item.fit === 'cover');
    const mixed = !hasCoverFit && Math.max(...ratios) / Math.min(...ratios) > 1.14;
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
      {items.map((picture) => (
        <ArtworkFigure key={picture.url} picture={picture} index={galleryOrder.indexOf(picture)}
          galleryOrder={galleryOrder} name={name} onOpen={onOpen} eager={eager && rowIndex === 0} />
      ))}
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
                <span>Load interactive Spotify player</span>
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
                <span>Interactive Adobe Cloud Video player</span>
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

const subheadingLabels = new Set([
  'Deliverables', 'Skills', 'Tools', 'Strategic Focus', 'Strategic focus', 'Key Skills', 'Short-form production',
]);

function Copy({ paragraphs, contact, anchors }) {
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
    {(lines.length > 0 || anchors?.length > 0) && <div className="copy-body">
      {lines.map((line, index) => {
        if (subheadingLabels.has(line)) return <h3 key={index}>{line}</h3>;
        if (contact && line.startsWith('+1')) return <p key={index}><a href="tel:+12098516503">{line}</a></p>;
        if (contact && line.includes('@')) return <p key={index}><a href={email[1]}>{line}</a></p>;
        return <p key={index} className={index === 0 && !line.endsWith('.') && lines.length > 1 ? 'project-meta' : undefined}>{line}</p>;
      })}
      {anchors?.length > 0 && <div className="project-links">{anchors.map(({ text, url }) =>
        <a className="text-link" href={url} key={url} target="_blank" rel="noreferrer">{text} <Icon /></a>
      )}</div>}
    </div>}
  </div>;
}

function Blocks({ blocks, onOpen, start = 0 }) {
  return blocks.map((block, index) => {
    const id = block.chapter ? chapterId(block.chapter) : `project-section-${index + start + 1}`;
    const hasVisuals = Boolean(block.pictures?.length || block.frames?.length);
    const hasInlineAnchors = Boolean(block.paragraphs && hasVisuals && block.anchors?.length);
    const mediaHeading = block.chapter && !block.paragraphs;
    return <section className="project-block" id={id} key={id}
      tabIndex={block.chapter ? -1 : undefined}
      aria-labelledby={mediaHeading ? `${id}-heading` : undefined}>
      {mediaHeading && <h2 className="project-media-heading" id={`${id}-heading`}>{block.chapter}</h2>}
      {block.paragraphs && <Copy paragraphs={block.paragraphs} contact={current === 'contact'}
        anchors={hasInlineAnchors ? block.anchors : undefined} />}
      {block.pictures && <Artwork pictures={block.pictures} name={page.title} onOpen={onOpen}
        eager={index + start === 0} layout={block.layout || 'rows'} />}
      {block.frames?.length > 0 && <ProjectMedia urls={block.frames} titles={block.frameTitles} singleTitle={block.frameTitle} />}
      {block.caption && <p className="art-caption">{block.caption}</p>}
      {!hasInlineAnchors && block.anchors?.length > 0 && <div className="project-links">{block.anchors.map(({ text, url }) =>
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

function CaseOpening({ meta, onOpen }) {
  const [activeChapter, setActiveChapter] = useState(null);
  const chapters = useMemo(
    () => page.blocks.slice(1).filter((b) => b.chapter).map((b) => ({
      label: b.chapter,
      id: chapterId(b.chapter),
    })),
    [],
  );

  useEffect(() => {
    if (!chapters.length) return;
    setActiveChapter(chapters[0].id);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible) setActiveChapter(visible.target.id);
      },
      { rootMargin: '-128px 0px -55% 0px' },
    );
    for (const { id } of chapters) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [chapters]);

  const specs = page.specs;
  const leadVisual = page.blocks[0];

  return <>
    <header className="case-opening">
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

      {leadVisual?.pictures && <div className="case-lead-media">
        <Artwork pictures={leadVisual.pictures} name={page.title} onOpen={onOpen} eager />
      </div>}

      {page.highlights?.length > 0 && <div className="case-highlights">
        {page.highlights.map((item) => <div key={item.label} className="case-highlight-card">
          <strong>{item.value}</strong>
          <span>{item.label}</span>
        </div>)}
      </div>}
    </header>

    {chapters.length > 0 && <nav className="project-chapters" aria-label="In this project">
      {chapters.map(({ label, id }) => (
        <a href={`#${id}`} key={id} onClick={() => setActiveChapter(id)}
          aria-current={activeChapter === id ? 'true' : undefined}>
          {label}
        </a>
      ))}
    </nav>}
  </>;
}

function Project({ onOpen }) {
  const index = projects.indexOf(project);
  const previous = index > 0 ? projects[index - 1] : null;
  const next = index < projects.length - 1 ? projects[index + 1] : null;
  const moreProjects = [...projects.slice(index + 1), ...projects.slice(0, index)].slice(0, 3);

  return <article className="layout detail-page case-study project-edition"
    style={{ '--project-accent': page.accent }}>
    <CaseOpening meta={project} onOpen={onOpen} />
    <div className="detail-content">
      <Blocks blocks={page.blocks.slice(1)} onOpen={onOpen} start={1} />
    </div>

    {(previous || next) && <nav className="case-pager" aria-label="Project sequence">
      {previous
        ? <a className="case-pager-link" href={href(previous.slug)}>
            <span className="case-pager-dir"><Icon name="left" /> Previous project</span>
            <strong>{previous.shortTitle || previous.title}</strong>
          </a>
        : <a className="case-pager-link" href={href()}>
            <span className="case-pager-dir"><Icon name="left" /> Back to gallery</span>
            <strong>All selected work</strong>
          </a>}
      {next && <a className="case-pager-link case-pager-link--next" href={href(next.slug)}>
        <span className="case-pager-dir">Next project <Icon name="right" /></span>
        <strong>{next.shortTitle || next.title}</strong>
      </a>}
    </nav>}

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
  const columnCount = useMasonryColumnCount();

  // Shortest-column distribution keeps multi-column gallery bottoms aligned
  const columns = useMemo(() => {
    const cols = Array.from({ length: columnCount }, () => []);
    const heights = Array(columnCount).fill(0);
    allPictures.forEach((pic, index) => {
      let shortest = 0;
      for (let i = 1; i < columnCount; i++) {
        if (heights[i] < heights[shortest]) shortest = i;
      }
      cols[shortest].push({ pic, index });
      heights[shortest] += pic.height / pic.width + 0.16;
    });
    return cols;
  }, [allPictures, columnCount]);

  return <article className="layout detail-page">
    <PageHeading title={galleryPage.title} description={galleryPage.description} back={['work', 'All selected work']} />

    <div className="gallery-masonry">
      {columns.map((items, colIdx) => <div key={colIdx} className="gallery-column">
        {items.map(({ pic, index }) => <figure key={pic.url} className="gallery-tile">
          <button type="button" className="gallery-tile-btn" data-paper={pic.paperBg ? 'true' : undefined}
            onClick={(e) => onOpen(allPictures, index, galleryPage.title, e.currentTarget)}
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
  const [selection, setSelection] = useState({ pictures: [], index: 0, name: '' });
  const dialog = useRef(null);
  const trigger = useRef(null);
  const open = (pictures, index, name, element) => {
    trigger.current = element;
    setSelection({ pictures, index, name });
    dialog.current?.showModal();
  };
  useEffect(() => {
    document.title = current === 'work' ? 'Lizette Orozco | Graphic Designer & Illustrator'
      : current === 'illustrations' ? 'Illustrations | Lizette Orozco'
      : `${page?.title || 'Portfolio'} | Lizette Orozco`;
  }, []);

  let body;
  if (current === 'work') body = <Designs />;
  else if (current === 'illustrations' || current === 'digital-illustrations') body = <IllustrationsGallery onOpen={open} />;
  else if (current === 'contact') body = <About onOpen={open} />;
  else if (project) body = <Project onOpen={open} />;
  else body = <article className="layout detail-page">
    <PageHeading title="Page not found" description="Try another project or illustration gallery page" back={['work', 'All selected work']} />
  </article>;

  return <>
    <div id="top" />
    <Header />
    <main id="main" tabIndex={-1}>{body}</main>
    <Footer />
    <Lightbox dialog={dialog} selection={selection} setSelection={setSelection} onClose={() => {
      setSelection({ pictures: [], index: 0, name: '' });
      trigger.current?.focus();
    }} />
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
