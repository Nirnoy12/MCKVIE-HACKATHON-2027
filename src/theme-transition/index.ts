import './ink-transition.css';

export { createInkTransitionController, InkTransition } from './inkTransition';
export { inkParams, qualityProfile, STORAGE_KEY } from './params';
export { applyThemeAttribute, getTheme, initTheme, readStoredTheme, saveTheme, watchSystemTheme } from './theme';
export type {
  InkTransitionController,
  Point,
  Theme,
  TransitionPhase,
  TransitionState,
} from './types';
