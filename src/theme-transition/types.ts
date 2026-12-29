export type Theme = 'light' | 'dark';

export type TransitionPhase = 'idle' | 'capturing' | 'animating' | 'fallback';

export interface Point {
  x: number;
  y: number;
}

export interface Snapshot {
  canvas: HTMLCanvasElement;
  theme: Theme;
  width: number;
  height: number;
  scale: number;
  revision: number;
  key: string;
  captureScroll: [number, number];
  viewportOnly: boolean;
}

export interface SnapshotCache {
  light?: Snapshot;
  dark?: Snapshot;
  revision: number;
  width: number;
  height: number;
  scale: number;
  captureScrollY: number;
}

export interface InkParams {
  tendril: number;
  noiseScale: number;
  softness: number;
  drift: number;
  duration: number;
  cleanupStart: number;
  marbleIntensity: number;
  diffusionIntensity: number;
  fibreIntensity: number;
}

export interface RenderUniforms {
  click: Point;
  radius: number;
  cleanup: number;
  elapsed: number;
  seed: [number, number];
  seedRot: number;
  viewport: [number, number];
  scroll: [number, number];
  captureScroll: [number, number];
  headerHeight: number;
  snapSize: [number, number];
  snapScale: number;
  fromIsViewport: boolean;
  renderScale: number;
  quality: number;
  params: InkParams;
}

export interface InkTransitionController {
  toggle(point?: Point): Promise<void>;
  refresh(): Promise<void>;
  setTimeScale(scale: number): void;
  destroy(): void;
  getTheme(): Theme;
  getPhase(): TransitionPhase;
  subscribe(listener: (state: TransitionState) => void): () => void;
}

export interface TransitionState {
  theme: Theme;
  phase: TransitionPhase;
  timeScale: number;
}
