import type { InkParams } from './types';

/** Centralized shader and timing parameters. */
export const inkParams: InkParams = {
  tendril: 1.0,
  noiseScale: 1.0,
  softness: 1.4,
  drift: 1.0,
  duration: 2.2,
  cleanupStart: 0.45,
  marbleIntensity: 1.0,
  diffusionIntensity: 1.0,
  fibreIntensity: 1.0,
};

export const CANVAS_FADE_DURATION = 0.15;
export const CSS_FADE_DURATION = 450;

export const CAPTURE_DEBOUNCE = {
  resize: 250,
  mutation: 300,
} as const;

/** If html2canvas cannot capture both themes within this budget, use CSS cross-fade. */
export const CAPTURE_BUDGET_MS = 3000;

/** Pages this large make html2canvas stall the main thread; skip ink capture entirely. */
export function isHeavyPage(): boolean {
  const vh = document.documentElement.clientHeight;
  const vw = document.documentElement.clientWidth;
  const docHeight = Math.max(document.documentElement.scrollHeight, vh);
  return docHeight > vh * 2.5 || document.getElementsByTagName('*').length > 1200 || vw * vh > 2_200_000;
}

export const STORAGE_KEY = 'mckvie-theme';

export const MOBILE_BREAKPOINT = 640;

export function qualityProfile(viewportWidth: number, coarsePointer: boolean) {
  const lowPower = typeof navigator !== 'undefined' && (navigator.hardwareConcurrency || 8) <= 4;
  const mobile = viewportWidth < MOBILE_BREAKPOINT || coarsePointer || lowPower;
  return {
    isMobile: mobile,
    maxDpr: coarsePointer ? 1.5 : 2,
    renderDprCap: mobile ? 0.85 : 1.0,
    // Mobile keeps the marbled band and organic boundary, with fewer noise octaves.
    shaderQuality: mobile ? 0 : 1,
  };
}
