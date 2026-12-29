import html2canvas from 'html2canvas';
import { CAPTURE_BUDGET_MS, qualityProfile } from './params';
import type { Snapshot, SnapshotCache, Theme } from './types';
import { withTimeout } from './utils';

const SNAPSHOT_CSS = `
html.ink-snapshot *, html.ink-snapshot *::before, html.ink-snapshot *::after {
  animation: none !important;
  transition: none !important;
}
html.ink-snapshot .reveal { opacity: 1 !important; transform: none !important; }
html.ink-snapshot .marquee-track,
html.ink-snapshot .ambient-drift,
html.ink-snapshot .beam-layer,
html.ink-snapshot .float-slow,
html.ink-snapshot .float-med,
html.ink-snapshot .neon-pulse,
html.ink-snapshot .glitch,
html.ink-snapshot .descent-cube,
html.ink-snapshot .descent-mascots__row img,
html.ink-snapshot .eq-bar,
html.ink-snapshot .ticker-blink,
html.ink-snapshot .ticker-track,
html.ink-snapshot .scan-sweep { transform: none !important; opacity: 1 !important; }
html.ink-snapshot [data-ink-live] { visibility: hidden !important; }
html.ink-snapshot .ink-canvas { display: none !important; }
html.ink-snapshot .line-sidebar a,
html.ink-snapshot .line-sidebar span { color: var(--text-muted) !important; }
html.ink-snapshot .line-sidebar .line-sidebar__marker { background: var(--primary) !important; }
`;

/** html2canvas clips native input text; render deterministic static text boxes in the clone. */
function stabilizeFormFields(clonedDoc: Document): void {
  const selector = 'input.field, select.field, textarea.field';
  const liveFields = Array.from(document.querySelectorAll(selector)) as Array<
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  >;
  const cloneFields = Array.from(clonedDoc.querySelectorAll(selector));
  const view = clonedDoc.defaultView;
  if (!view) return;

  cloneFields.forEach((el, index) => {
    const live = liveFields[index];
    if (!live) return;
    const cs = view.getComputedStyle(el);
    const box = clonedDoc.createElement('div');
    box.className = el.className;
    box.style.cssText = [
      `width:${cs.width}`, `height:${cs.height}`, 'box-sizing:border-box',
      `display:flex`, `align-items:center`,
      `padding:${cs.padding}`, `background:${cs.backgroundColor}`,
      `border:${cs.border}`, `border-radius:${cs.borderRadius}`,
      `color:${cs.color}`, `font:${cs.font}`, `line-height:${cs.lineHeight}`,
      'white-space:nowrap', 'overflow:hidden',
    ].join(';');

    let text = '';
    let isPlaceholder = false;
    if (live instanceof HTMLSelectElement) {
      text = live.options[live.selectedIndex]?.text ?? '';
    } else {
      text = live.value || '';
      if (!text) {
        text = live.getAttribute('placeholder') ?? '';
        isPlaceholder = true;
      }
    }
    const span = clonedDoc.createElement('span');
    span.textContent = text;
    if (isPlaceholder) span.style.color = '#A99A8D';
    box.appendChild(span);
    el.replaceWith(box);
  });
}

/** Wait for fonts and images so snapshots are deterministic. */
export async function waitForAssets(): Promise<void> {
  await withTimeout(document.fonts?.ready ?? Promise.resolve(), 2500, undefined);
  const images = Array.from(document.images).filter((img) => !img.complete);
  await withTimeout(
    Promise.all(images.map((img) => img.decode().catch(() => undefined))),
    2500,
    undefined,
  );
}

export function computeCaptureScale(
  width: number,
  height: number,
  glMaxTextureSize: number,
): number {
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const { maxDpr } = qualityProfile(width, coarse);
  const dpr = window.devicePixelRatio || 1;
  const pixelBudget = coarse ? 2_500_000 : 5_000_000;
  const budgetScale = Math.sqrt(pixelBudget / Math.max(width * height, 1));
  let scale = Math.min(
    dpr,
    maxDpr,
    glMaxTextureSize / Math.max(width, 1),
    glMaxTextureSize / Math.max(height, 1),
    budgetScale,
  );
  // Never distort or crop; reduce scale to fit GPU limits and memory budget.
  scale = Math.max(0.25, Math.min(scale, 2));
  return Math.round(scale * 100) / 100;
}

export function snapshotKey(
  width: number,
  height: number,
  scale: number,
  revision: number,
  theme: Theme,
  captureScrollY: number,
): string {
  return `${width}x${height}@${scale}:r${revision}:y${Math.round(captureScrollY)}:${theme}`;
}

export interface CaptureOptions {
  theme: Theme;
  glMaxTextureSize: number;
  revision: number;
  viewportOnly: boolean;
  width: number;
  height: number;
  captureScroll: [number, number];
  scale: number;
}

export async function captureTheme(options: CaptureOptions): Promise<Snapshot> {
  const { theme, revision, viewportOnly, width, height, captureScroll, scale } = options;
  await waitForAssets();
  const key = snapshotKey(width, height, scale, revision, theme, captureScroll[1]);

  const canvas = await html2canvas(document.body, {
    x: 0,
    y: 0,
    scrollX: 0,
    scrollY: 0,
    width,
    height,
    windowWidth: width,
    windowHeight: document.documentElement.clientHeight,
    scale,
    backgroundColor: theme === 'dark' ? '#211C19' : '#EDE2D1',
    useCORS: true,
    logging: false,
    imageTimeout: 4000,
    ignoreElements: (el) => el.classList?.contains('ink-canvas') || el.hasAttribute('data-html2canvas-ignore'),
    onclone: (clonedDoc) => {
      const root = clonedDoc.documentElement;
      root.setAttribute('data-theme', theme);
      root.style.colorScheme = theme;
      root.classList.add('ink-snapshot');
      clonedDoc.querySelectorAll('[data-ink-live]').forEach((el) => {
        (el as HTMLElement).style.visibility = 'hidden';
      });
      const style = clonedDoc.createElement('style');
      style.textContent = SNAPSHOT_CSS;
      clonedDoc.head.appendChild(style);
      stabilizeFormFields(clonedDoc);
    },
  });

  return { canvas, theme, width, height, scale, revision, key, captureScroll, viewportOnly };
}

/** Dual-theme snapshot cache with revision invalidation and no capture during animation. */
export class SnapshotManager {
  private cache: SnapshotCache = { revision: 0, width: 0, height: 0, scale: 1, captureScrollY: 0 };
  private inflight: Promise<void> | null = null;
  private revision = 0;
  lastCaptureMs = 0;

  constructor(private getMaxTextureSize: () => number) {}

  get currentRevision(): number {
    return this.revision;
  }

  get(theme: Theme): Snapshot | undefined {
    return this.cache[theme];
  }

  invalidate(): void {
    this.revision += 1;
    this.cache.light = undefined;
    this.cache.dark = undefined;
  }

  /** Ensure fresh snapshots for both themes exist; deduplicates concurrent calls. */
  async ensure(force = false): Promise<void> {
    if (this.inflight) return this.inflight;
    const width = document.documentElement.clientWidth;
    const clientHeight = document.documentElement.clientHeight;
    const docHeight = Math.max(document.documentElement.scrollHeight, clientHeight);
    // Documented viewport-only fallback for oversized pages: capture is fast and matches
    // the visible area exactly, avoiding multi-second full-page html2canvas renders.
    const viewportOnly = docHeight > clientHeight * 2.5;
    const height = viewportOnly ? clientHeight : docHeight;
    const captureScroll: [number, number] = [0, 0];
    const scale = computeCaptureScale(width, height, this.getMaxTextureSize());
    const scrollDrift = viewportOnly ? Math.abs(window.scrollY - this.cache.captureScrollY) : 0;
    const fits = !force && this.cache.light && this.cache.dark
      && this.cache.revision === this.revision
      && this.cache.width === width
      && this.cache.height === height
      && this.cache.captureScrollY === captureScroll[1]
      && Math.abs(this.cache.scale - scale) < 0.01
      && scrollDrift < 400;
    if (fits) return;

    this.inflight = (async () => {
      const rev = this.revision;
      const limit = this.getMaxTextureSize();
      const opts = { glMaxTextureSize: limit, revision: rev, viewportOnly, width, height, captureScroll, scale };
      // Capture sequentially to avoid two renders competing for CPU at once.
      const started = performance.now();
      const light = await captureTheme({ ...opts, theme: 'light' });
      const dark = await captureTheme({ ...opts, theme: 'dark' });
      this.lastCaptureMs = Math.round(performance.now() - started);
      if (this.lastCaptureMs > CAPTURE_BUDGET_MS) {
        throw new Error('capture-exceeded-budget');
      }
      this.cache = { light, dark, revision: rev, width, height, scale, captureScrollY: captureScroll[1] };
    })().finally(() => {
      this.inflight = null;
    });
    return this.inflight;
  }

  refresh(): Promise<void> {
    this.invalidate();
    return this.ensure();
  }

  destroy(): void {
    this.cache = { revision: this.revision, width: 0, height: 0, scale: 1, captureScrollY: 0 };
    this.inflight = null;
  }
}
