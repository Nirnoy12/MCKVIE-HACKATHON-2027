import React from 'react';
import { useTheme } from '../theme/ThemeProvider';
import type { Point } from '../theme-transition';

const RAYS = Array.from({ length: 8 }, (_, i) => i * 45);

/** Compact circular sun/moon theme switch; ink originates at the pointer. */
export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const onClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    // Keyboard-activated clicks report detail === 0; use the button centre instead.
    const point: Point | undefined = event.detail === 0
      ? undefined
      : { x: event.clientX, y: event.clientY };
    toggleTheme(point);
  };

  return (
    <button
      id="theme-toggle"
      type="button"
      data-ink-live
      data-theme-toggle
      onClick={onClick}
      className={`theme-toggle ${className}`.trim()}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-pressed={isDark}
      title={isDark ? 'Switch to light theme (T)' : 'Switch to dark theme (T)'}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <g className="theme-toggle__rays" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          {RAYS.map((deg) => (
            <line key={deg} x1="12" y1="2.5" x2="12" y2="5" transform={`rotate(${deg} 12 12)`} />
          ))}
        </g>
        <path
          className="theme-toggle__body"
          d="M12 7.5 C14.4853 7.5 16.5 9.5147 16.5 12 C16.5 14.4853 14.4853 16.5 12 16.5 C9.5147 16.5 7.5 14.4853 7.5 12 C7.5 9.5147 9.5147 7.5 12 7.5 Z"
          fill="currentColor"
        />
        <path
          className="theme-toggle__moon"
          d="M15.9 15.8 C14.6 16.6 13.1 17 11.5 17 C7.36 17 4 13.64 4 9.5 C4 7.9 4.4 6.4 5.2 5.1 C5.7 4.4 6.6 4.5 6.9 5.3 C7.8 7.8 10.1 9.6 12.8 9.6 C13.6 9.6 14.3 9.5 15 9.3 C15.9 9.1 16.6 10 15.9 10.8 C15.2 11.6 15.1 12.7 15.6 13.6 C16 14.4 16.5 15.2 15.9 15.8 Z"
          fill="currentColor"
        />
      </svg>
    </button>
  );
};

export default ThemeToggle;
