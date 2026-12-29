import gsap from 'gsap';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import type { Theme } from './types';

let morphRegistered = false;
function ensureMorph() {
  if (morphRegistered) return true;
  try {
    gsap.registerPlugin(MorphSVGPlugin);
    morphRegistered = true;
    return true;
  } catch {
    return false;
  }
}

const SUN_PATH = 'M12 7.5 C14.4853 7.5 16.5 9.5147 16.5 12 C16.5 14.4853 14.4853 16.5 12 16.5 C9.5147 16.5 7.5 14.4853 7.5 12 C7.5 9.5147 9.5147 7.5 12 7.5 Z';
const MOON_PATH = 'M15.9 15.8 C14.6 16.6 13.1 17 11.5 17 C7.36 17 4 13.64 4 9.5 C4 7.9 4.4 6.4 5.2 5.1 C5.7 4.4 6.6 4.5 6.9 5.3 C7.8 7.8 10.1 9.6 12.8 9.6 C13.6 9.6 14.3 9.5 15 9.3 C15.9 9.1 16.6 10 15.9 10.8 C15.2 11.6 15.1 12.7 15.6 13.6 C16 14.4 16.5 15.2 15.9 15.8 Z';

const RAYS = Array.from({ length: 8 }, (_, i) => i * 45);

/** Live sun/moon icon rendered above the ink canvas, synchronized with the ink front. */
export class ThemeIconAnimator {
  readonly element: HTMLDivElement;
  private bodyPath: SVGPathElement;
  private rays: SVGLineElement[] = [];
  private timeline: gsap.core.Timeline | null = null;
  private anchor: HTMLElement | null = null;
  private hasMorph = ensureMorph();

  constructor() {
    this.element = document.createElement('div');
    this.element.className = 'ink-theme-proxy';
    this.element.setAttribute('data-ink-live', '');
    this.element.setAttribute('aria-hidden', 'true');
    this.element.innerHTML = `
      <span class="ink-theme-proxy__btn">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g class="ink-theme-proxy__rays" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
            ${RAYS.map((deg) => `<line x1="12" y1="2.5" x2="12" y2="5" transform="rotate(${deg} 12 12)" />`).join('')}
          </g>
          <path class="ink-theme-proxy__body" d="${SUN_PATH}" fill="currentColor" />
        </svg>
      </span>
    `;
    document.body.appendChild(this.element);
    this.bodyPath = this.element.querySelector('.ink-theme-proxy__body') as SVGPathElement;
    this.rays = Array.from(this.element.querySelectorAll('.ink-theme-proxy__rays line'));
    gsap.set(this.element, { autoAlpha: 0 });
  }

  attach(anchor: HTMLElement | null): void {
    this.anchor = anchor;
  }

  syncPosition(): void {
    if (!this.anchor) return;
    const r = this.anchor.getBoundingClientRect();
    gsap.set(this.element, {
      position: 'fixed',
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
      borderRadius: r.width / 2,
    });
  }

  /** Set the static start state matching the theme before ink arrives. */
  setState(theme: Theme): void {
    this.timeline?.kill();
    this.timeline = null;
    const isDark = theme === 'dark';
    this.bodyPath.setAttribute('d', isDark ? MOON_PATH : SUN_PATH);
    if (this.hasMorph) {
      gsap.set(this.bodyPath, { attr: { d: isDark ? MOON_PATH : SUN_PATH } });
    }
    gsap.set(this.rays, {
      opacity: isDark ? 0 : 1,
      scale: isDark ? 0.2 : 1,
      rotation: isDark ? 45 : 0,
      transformOrigin: '12px 12px',
    });
  }

  show(): void {
    this.syncPosition();
    gsap.to(this.element, { autoAlpha: 1, duration: 0.08, overwrite: true });
  }

  hide(): void {
    gsap.to(this.element, { autoAlpha: 0, duration: 0.12, overwrite: true });
  }

  /** Morph sun↔moon over `duration` seconds, synced to ink arrival at the button. */
  animate(toTheme: Theme, duration = 0.55): void {
    this.timeline?.kill();
    const toDark = toTheme === 'dark';
    const tl = gsap.timeline();

    if (this.hasMorph) {
      tl.to(this.bodyPath, {
        morphSVG: toDark ? MOON_PATH : SUN_PATH,
        duration,
        ease: 'power2.inOut',
      }, 0);
    } else {
      tl.to(this.bodyPath, {
        scale: toDark ? 0.9 : 1,
        opacity: 1,
        duration: duration * 0.6,
        ease: 'power2.inOut',
        onComplete: () => this.bodyPath.setAttribute('d', toDark ? MOON_PATH : SUN_PATH),
      }, 0);
    }

    tl.to(this.rays, {
      opacity: toDark ? 0 : 1,
      scale: toDark ? 0.2 : 1,
      rotation: toDark ? 45 : 0,
      transformOrigin: '12px 12px',
      duration: duration * 0.72,
      stagger: { each: duration * 0.04, from: 'start' },
      ease: toDark ? 'power2.in' : 'power2.out',
    }, toDark ? 0 : duration * 0.2);

    this.timeline = tl;
  }

  destroy(): void {
    this.timeline?.kill();
    gsap.killTweensOf(this.element);
    this.element.remove();
  }
}
