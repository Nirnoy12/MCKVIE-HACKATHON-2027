import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createInkTransitionController,
  getTheme,
  initTheme,
  type InkTransitionController,
  type Point,
  type Theme,
  type TransitionPhase,
} from '../theme-transition';

interface ThemeContextValue {
  theme: Theme;
  phase: TransitionPhase;
  toggleTheme: (point?: Point) => void;
  refreshSnapshots: () => Promise<void>;
  setTimeScale: (scale: number) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Single client-only bridge between the authoritative HTML theme attribute and React. */
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const controllerRef = useRef<InkTransitionController | null>(null);
  const [theme, setTheme] = useState<Theme>(() =>
    typeof document === 'undefined' ? 'light' : getTheme(),
  );
  const [phase, setPhase] = useState<TransitionPhase>('idle');

  useEffect(() => {
    initTheme();
    const controller = createInkTransitionController();
    controllerRef.current = controller;
    const unsubscribe = controller.subscribe((state) => {
      setTheme(state.theme);
      setPhase(state.phase);
    });
    return () => {
      unsubscribe();
      controller.destroy();
      controllerRef.current = null;
    };
  }, []);

  const toggleTheme = useCallback((point?: Point) => {
    void controllerRef.current?.toggle(point);
  }, []);

  const refreshSnapshots = useCallback(async () => {
    await controllerRef.current?.refresh();
  }, []);

  const setTimeScale = useCallback((scale: number) => {
    controllerRef.current?.setTimeScale(scale);
  }, []);

  const value = useMemo(
    () => ({ theme, phase, toggleTheme, refreshSnapshots, setTimeScale }),
    [theme, phase, toggleTheme, refreshSnapshots, setTimeScale],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

export default ThemeProvider;
