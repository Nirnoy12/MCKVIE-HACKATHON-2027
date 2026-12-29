import gsap from 'gsap';
import { SnapshotManager } from './capture';
import { CANVAS_FADE_DURATION, CSS_FADE_DURATION, inkParams, isHeavyPage, qualityProfile } from './params';
import { InkRenderer } from './renderer';
import { applyThemeAttribute, getTheme, saveTheme, watchSystemTheme } from './theme';
import { ThemeIconAnimator } from './themeIcon';
import type {
  InkTransitionController,
  Point,
  RenderUniforms,
  Theme,
  TransitionPhase,
  TransitionState,
} from './types';
import {
  clamp,
  debounce,
  distanceToFarthestCorner,
  distanceToRect,
  nextSeeds,
  power3Out,
  timeToReach,
} from './utils';

type Listener = (state: TransitionState) => void;

export class InkTransition implements InkTransitionController {
  private renderer: InkRenderer | null;
  private snapshots: SnapshotManager;
  private icon: ThemeIconAnimator;
  private phase: TransitionPhase = 'idle';
  private timeScale = 1;
  private tween: gsap.core.Tween | null = null;
  private fadeTween: gsap.core.Tween | null = null;
  private iconCall: gsap.core.Tween | null = null;
  private lastUniforms: RenderUniforms | null = null;
  private fromIsViewport = false;
  private queuedRefresh = false;
  private warmup?: number;
  private lastCaptureAt = 0;
  private degraded = false;
  private listeners = new Set<Listener>();
  private destroyed = false;
  private unwatchSystem: () => void = () => undefined;
  private cleanupObservers: Array<() => void> = [];

  constructor() {
    // Keep the 2.2s ink timeline accurate on slow GPUs by avoiding ticker lag stretching.
    gsap.ticker.lagSmoothing(0);
    this.renderer = new InkRenderer(
      () => this.handleContextLost(),
      () => this.handleContextRestored(),
    );
    this.snapshots = new SnapshotManager(() => this.renderer?.maxTextureSize ?? 4096);
    this.icon = new ThemeIconAnimator();
    this.attach();
    // Expose for development slow-motion inspection (controller.setTimeScale(0.15)).
    (window as unknown as { __inkTransition?: InkTransition }).__inkTransition = this;
    // Warm snapshots only when the browser is idle, never during initial page load.
    this.warmup = window.setTimeout(() => {
      this.warmup = undefined;
      if (!this.destroyed && this.phase === 'idle' && !isHeavyPage()) void this.refresh();
    }, 1800);
  }

  getPhase(): TransitionPhase {
    return this.phase;
  }

  getTheme(): Theme {
    return getTheme();
  }

  /** Development/QA access to the cached html2canvas snapshot for fidelity comparison. */
  getSnapshotDataUrl(theme: Theme): string | null {
    return this.snapshots.get(theme)?.canvas.toDataURL('image/png') ?? null;
  }

  getSnapshotRevision(): number {
    return this.snapshots.currentRevision;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener({ theme: this.getTheme(), phase: this.phase, timeScale: this.timeScale });
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    const state: TransitionState = { theme: this.getTheme(), phase: this.phase, timeScale: this.timeScale };
    this.listeners.forEach((listener) => listener(state));
  }

  private setPhase(phase: TransitionPhase): void {
    this.phase = phase;
    this.emit();
  }

  private getToggleButton(): HTMLElement | null {
    return document.getElementById('theme-toggle') ?? document.querySelector('[data-theme-toggle]');
  }

  private buttonCenter(): Point {
    const btn = this.getToggleButton();
    if (!btn) return { x: window.innerWidth / 2, y: 40 };
    const r = btn.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  private attach(): void {
    const button = this.getToggleButton();
    this.icon.attach(button);
    this.icon.setState(this.getTheme());

    const onResize = debounce(() => {
      if (this.destroyed) return;
      this.icon.syncPosition();
      this.renderer?.setSize(
        document.documentElement.clientWidth,
        document.documentElement.clientHeight,
        this.renderScale(),
      );
      this.requestRefresh();
    }, 250);

    const onBodyResize = debounce(() => this.requestRefresh(), 250);
    const onMutation = debounce((records: MutationRecord[]) => {
      // Ignore high-frequency live UI (countdown ticks, timers, marquees) so we never
      // invalidate full-page snapshots every second and stall the main thread.
      const relevant = records.some((record) => {
        const node = record.target.nodeType === Node.ELEMENT_NODE
          ? record.target as Element
          : record.target.parentElement;
        return node && !node.closest('[data-ink-dynamic], [data-ink-live], .ink-canvas, .ink-theme-proxy');
      });
      if (relevant) this.requestRefresh();
    }, 300);

    window.addEventListener('resize', onResize);
    const bodyRO = new ResizeObserver(() => onBodyResize());
    bodyRO.observe(document.body);
    const main = document.querySelector('main');
    const mutationMO = new MutationObserver((records) => onMutation(records));
    if (main) mutationMO.observe(main, { childList: true, subtree: true, characterData: true });

    this.cleanupObservers.push(
      () => window.removeEventListener('resize', onResize),
      () => bodyRO.disconnect(),
      () => mutationMO.disconnect(),
      () => onResize.cancel?.(),
      () => onBodyResize.cancel?.(),
      () => onMutation.cancel?.(),
    );

    this.unwatchSystem = watchSystemTheme((next) => {
      if (this.phase !== 'idle') return;
      applyThemeAttribute(next);
      this.snapshots.refresh().catch(() => undefined);
      this.icon.setState(next);
      this.emit();
    });

    document.addEventListener('keydown', this.onKeyDown);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  private onKeyDown = (event: KeyboardEvent) => {
    if (event.key.toLowerCase() !== 't' || event.repeat) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target && (
      target.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
    )) return;
    event.preventDefault();
    void this.toggle(this.buttonCenter());
  };

  private onVisibility = () => {
    if (document.hidden && this.tween) this.tween.pause();
    else if (!document.hidden && this.tween && this.phase === 'animating') this.tween.resume();
  };

  private renderScale(): number {
    const width = document.documentElement.clientWidth;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const { renderDprCap } = qualityProfile(width, coarse);
    const dpr = window.devicePixelRatio || 1;
    const limit = this.renderer?.maxTextureSize ?? 4096;
    return Math.max(0.5, Math.min(dpr, renderDprCap, limit / Math.max(width, 1), limit / Math.max(document.documentElement.clientHeight, 1)));
  }

  private canInk(): boolean {
    if (this.destroyed) return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('gl') === '0' || this.degraded || isHeavyPage()) return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    return !!this.renderer?.isReady;
  }

  private requestRefresh(): void {
    if (this.destroyed) return;
    if (this.phase === 'animating' || this.phase === 'capturing') {
      this.queuedRefresh = true;
      return;
    }
    void this.refresh();
  }

  async refresh(force = false): Promise<void> {
    if (this.destroyed) return;
    if (this.phase === 'animating' || this.phase === 'capturing') {
      this.queuedRefresh = true;
      return;
    }
    if (isHeavyPage()) return;
    if (!force && performance.now() - this.lastCaptureAt < 4000) return;
    this.lastCaptureAt = performance.now();
    try {
      await this.snapshots.refresh();
    } catch {
      // Fallback will be used on next toggle.
    }
  }

  setTimeScale(scale: number): void {
    this.timeScale = clamp(scale, 0.05, 4);
    this.emit();
  }

  async toggle(point?: Point): Promise<void> {
    if (this.destroyed) return;
    if (this.warmup !== undefined) {
      window.clearTimeout(this.warmup);
      this.warmup = undefined;
    }
    const origin = point ?? this.buttonCenter();
    const interrupted = this.phase === 'animating';
    const dest: Theme = this.getTheme() === 'dark' ? 'light' : 'dark';

    if (!interrupted && !this.canInk()) {
      await this.cssFallback(dest);
      return;
    }

    await this.runTransition(origin, dest, interrupted);
  }

  private async runTransition(origin: Point, dest: Theme, interrupted: boolean): Promise<void> {
    const renderer = this.renderer;
    if (!renderer || !renderer.isReady) {
      await this.cssFallback(dest);
      return;
    }
    if (!interrupted) this.setPhase('capturing');

    try {
      await this.snapshots.ensure();
    } catch (err) {
      console.warn('[ink-transition] snapshot failure:', err);
      this.degraded = true;
      this.tween?.kill();
      this.fadeTween?.kill();
      this.iconCall?.kill();
      this.renderer?.hide();
      this.icon.hide();
      await this.cssFallback(dest);
      return;
    }

    const fromSnap = this.snapshots.get(this.getTheme());
    const toSnap = this.snapshots.get(dest);
    if (!fromSnap || !toSnap) {
      if (!interrupted) await this.cssFallback(dest);
      return;
    }

    this.tween?.kill();
    this.fadeTween?.kill();
    this.iconCall?.kill();

    const width = document.documentElement.clientWidth;
    const height = document.documentElement.clientHeight;
    const scale = this.renderScale();
    renderer.setSize(width, height, scale);

    let fromIsViewport = false;
    if (interrupted && this.lastUniforms && renderer.freezeCurrent(this.lastUniforms)) {
      // Current composited WebGL frame becomes the new source; no unbounded texture growth.
      fromIsViewport = true;
    } else {
      fromIsViewport = !renderer.uploadSnapshot(fromSnap.canvas, 'from');
    }
    if (!renderer.uploadSnapshot(toSnap.canvas, 'to')) {
      await this.cssFallback(dest);
      return;
    }
    this.fromIsViewport = fromIsViewport;

    const maxDist = distanceToFarthestCorner(origin, width, height);
    const seeds = nextSeeds();
    const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 0;
    const fromSnapToUse = fromIsViewport
      ? { w: width * scale, h: height * scale, s: scale }
      : { w: fromSnap.canvas.width, h: fromSnap.canvas.height, s: fromSnap.scale };

    const duration = inkParams.duration / this.timeScale;
    const state = { linear: 0 };
    const uniforms: RenderUniforms = {
      click: origin,
      radius: 0,
      cleanup: 0,
      elapsed: 0,
      seed: seeds.seed,
      seedRot: seeds.seedRot,
      viewport: [width, height],
      scroll: [window.scrollX, window.scrollY],
      captureScroll: fromIsViewport ? [0, 0] : fromSnap.captureScroll,
      headerHeight,
      snapSize: [fromSnapToUse.w, fromSnapToUse.h],
      snapScale: fromSnapToUse.s,
      fromIsViewport,
      renderScale: scale,
      quality: qualityProfile(width, window.matchMedia?.('(pointer: coarse)').matches ?? false).shaderQuality,
      params: inkParams,
    };
    this.lastUniforms = uniforms;

    renderer.show();
    renderer.render(uniforms);
    if (renderer.measureFirstFrame() > 180) {
      // Very slow GPU: fall back to CSS cross-fade instead of lagging the whole site.
      this.degraded = true;
      renderer.hide();
      this.icon.hide();
      this.cssFallback(dest);
      return;
    }

    // Authoritative theme change happens immediately beneath the frozen old-theme snapshot.
    applyThemeAttribute(dest);
    saveTheme(dest);
    this.icon.setState(this.getTheme());
    this.icon.syncPosition();
    this.icon.show();
    this.setPhase('animating');

    // Synchronize icon morph with ink arrival at the visible button.
    const btn = this.getToggleButton();
    const distToButton = btn ? distanceToRect(origin, btn.getBoundingClientRect()) : 0;
    const arrival = timeToReach(distToButton, maxDist, duration);
    const onIconArrival = () => this.icon.animate(dest, Math.max(0.35, Math.min(0.65, duration * 0.32)));
    if (distToButton <= 1) onIconArrival();
    else this.iconCall = gsap.delayedCall(arrival, onIconArrival);

    this.tween = gsap.to(state, {
      linear: 1,
      duration,
      ease: 'power3.out',
      onUpdate: () => {
        const progress = power3Out(state.linear);
        uniforms.radius = progress * 0.7 * maxDist;
        const post = Math.max(0, (state.linear - inkParams.cleanupStart) / (1 - inkParams.cleanupStart));
        uniforms.cleanup = maxDist * (
          0.4 * Math.pow(post, 2) +
          Math.max(0, (state.linear - 0.97) / 0.03)
        );
        uniforms.elapsed = state.linear * duration;
        uniforms.scroll = [window.scrollX, window.scrollY];
        renderer.render(uniforms);
      },
      onComplete: () => {
        uniforms.radius = 0.7 * maxDist;
        uniforms.cleanup = maxDist * 1.4;
        uniforms.elapsed = duration;
        renderer.render(uniforms);
        this.fadeTween = gsap.to(renderer.canvas, {
          opacity: 0,
          duration: CANVAS_FADE_DURATION,
          ease: 'power1.out',
          onComplete: () => {
            renderer.hide();
            this.icon.hide();
            this.tween = null;
            this.fadeTween = null;
            this.lastUniforms = null;
            this.fromIsViewport = false;
            this.setPhase('idle');
            if (this.queuedRefresh) {
              this.queuedRefresh = false;
              void this.refresh();
            }
          },
        });
      },
    });
  }

  private cssFallback(dest: Theme): void {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    this.tween?.kill();
    this.fadeTween?.kill();
    this.iconCall?.kill();
    this.renderer?.hide();
    this.icon.hide();
    this.setPhase('fallback');
    if (!reduced) document.documentElement.classList.add('theme-fade');
    applyThemeAttribute(dest);
    saveTheme(dest);
    this.emit();
    window.setTimeout(() => {
      document.documentElement.classList.remove('theme-fade');
      this.setPhase('idle');
      if (this.queuedRefresh) {
        this.queuedRefresh = false;
        void this.refresh();
      }
    }, reduced ? 0 : CSS_FADE_DURATION);
  }

  private handleContextLost(): void {
    this.tween?.kill();
    this.fadeTween?.kill();
    this.iconCall?.kill();
    this.renderer?.hide();
    this.icon.hide();
    this.setPhase('fallback');
  }

  private handleContextRestored(): void {
    this.snapshots.invalidate();
    this.setPhase('idle');
    void this.refresh();
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.tween?.kill();
    this.fadeTween?.kill();
    this.iconCall?.kill();
    this.unwatchSystem();
    this.cleanupObservers.forEach((off) => off());
    this.cleanupObservers = [];
    document.removeEventListener('keydown', this.onKeyDown);
    document.removeEventListener('visibilitychange', this.onVisibility);
    document.documentElement.classList.remove('theme-fade');
    this.snapshots.destroy();
    this.icon.destroy();
    this.renderer?.destroy();
    this.renderer = null;
    this.listeners.clear();
    const w = window as unknown as { __inkTransition?: InkTransition };
    if (w.__inkTransition === this) delete w.__inkTransition;
  }
}

export function createInkTransitionController(): InkTransitionController {
  return new InkTransition();
}
