import React, { useEffect, useRef, useState } from 'react';

const HalftoneReveal = React.lazy(() => import('../../components/reactbits/HalftoneReveal'));


const PAPER = '#EEF1F6';
const INK = '#0F172A';
const CELL = 5;
// The live effect uncovers its source under the cursor, so that lettering stays in the theme rather than black.


/** Placeholder art for members without a photo: their initials set large, printed in halftone. */
export const placeholder = (initials: string, fill = '#000000') =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="604" viewBox="0 0 560 604">
      <rect width="560" height="604" fill="#ffffff"/>
      <text x="280" y="320" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="240" letter-spacing="-10" fill="${fill}">${initials}</text>
    </svg>`
  )}`;

/** Where the halftone dots of an image fall in a w x h box, as [x, y, radius]. The swarm lands on these. */
export const halftone = (image: HTMLImageElement, w: number, h: number) => {
  const dots: [number, number, number][] = [];
  const sample = document.createElement('canvas');
  const cols = (sample.width = Math.ceil(w / CELL));
  const rows = (sample.height = Math.ceil(h / CELL));
  const sctx = sample.getContext('2d', { willReadFrequently: true });
  if (!sctx) return dots;

  const scale = Math.max(cols / image.width, rows / image.height);
  sctx.fillStyle = '#fff';
  sctx.fillRect(0, 0, cols, rows);
  sctx.drawImage(image, (cols - image.width * scale) / 2, (rows - image.height * scale) / 2, image.width * scale, image.height * scale);
  const data = sctx.getImageData(0, 0, cols, rows).data;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      const light = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      const r = Math.max(0, 0.88 - light) * CELL * 0.72;
      if (r >= 0.35) dots.push([(x + 0.5) * CELL, (y + 0.5) * CELL, r]);
    }
  }
  return dots;
};

/** One static halftone print on a 2D canvas, so ten cards cost no WebGL contexts. */
const drawDots = (canvas: HTMLCanvasElement, image: HTMLImageElement) => {
  const { clientWidth: w, clientHeight: h } = canvas;
  if (!w || !h) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(dpr, dpr);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = INK;
  for (const [x, y, r] of halftone(image, w, h)) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
};

export const Portrait: React.FC<{ photo?: string; initials: string }> = ({ photo, initials }) => {
  // A missing or mistyped file falls back to the initials instead of leaving the card blank.
  const [broken, setBroken] = useState<string>();
  const image = photo && photo !== broken ? photo : undefined;
  const src = image ?? placeholder(initials);
  const canvas = useRef<HTMLCanvasElement>(null);
  const portrait = useRef<HTMLDivElement>(null);
  const pointerFrame = useRef(0);
  const burstTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [burst, setBurst] = useState(false);

  const triggerBurst = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (burstTimer.current) clearTimeout(burstTimer.current);
    setBurst(true);
    burstTimer.current = setTimeout(() => setBurst(false), 1200);
  };

  const moveReveal = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const x = event.clientX;
    const y = event.clientY;
    if (pointerFrame.current) cancelAnimationFrame(pointerFrame.current);
    pointerFrame.current = requestAnimationFrame(() => {
      const element = portrait.current;
      if (!element) return;
      const bounds = element.getBoundingClientRect();
      element.style.setProperty('--reveal-x', `${x - bounds.left}px`);
      element.style.setProperty('--reveal-y', `${y - bounds.top}px`);
      pointerFrame.current = 0;
    });
  };

  useEffect(() => () => {
    cancelAnimationFrame(pointerFrame.current);
    if (burstTimer.current) clearTimeout(burstTimer.current);
  }, []);


  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const source = new Image();
    const paint = () => source.complete && source.naturalWidth && drawDots(el, source);
    source.onload = paint;
    source.onerror = () => setBroken(src);
    const resize = new ResizeObserver(paint);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      source.src = src;
      resize.observe(el);
    }, { rootMargin: '350px' });
    observer.observe(el);
    return () => {
      source.onload = source.onerror = null;
      observer.disconnect();
      resize.disconnect();
    };
  }, [src]);

  return (
    <div
      ref={portrait}
      className="crew-portrait relative w-full h-full"
      onPointerMove={moveReveal}
      onPointerDown={triggerBurst}
    >
      <canvas ref={canvas} className="absolute inset-0 w-full h-full" aria-hidden="true" />
      {image && <img className="portrait-reveal" src={image} alt="" loading="lazy" decoding="async" />}
      {burst && (
        <React.Suspense fallback={null}>
          <HalftoneReveal
            src={src}
            fit="cover"
            mode="mono"
            shape="dot"
            cellSize={CELL}
            angle={45}
            inkColor={INK}
            paperColor={PAPER}
            revealRadius={90}
            linger={0.45}
            intro
            wander={false}
            clickBurst
            className="!absolute inset-0 halftone-live"
          />
        </React.Suspense>
      )}
      {!image && <span className="crew-pending">Photo pending</span>}
    </div>
  );
};
