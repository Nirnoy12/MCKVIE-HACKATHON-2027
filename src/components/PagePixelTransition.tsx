import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/** Digital glitch + warm holographic reveal between routes (500-700ms). */
export const usePageTransition = () => {
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const [active, setActive] = useState(false);
  const first = useRef(true);
  const timers = useRef<number[]>([]);
  const currentPath = useRef(location.pathname);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      currentPath.current = location.pathname;
      return;
    }
    if (location.pathname === currentPath.current) return;
    currentPath.current = location.pathname;
    timers.current.forEach((id) => window.clearTimeout(id));

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayLocation(location);
      return;
    }

    setActive(true);
    timers.current = [
      window.setTimeout(() => {
        setDisplayLocation(location);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }, 240),
      window.setTimeout(() => setActive(false), 620),
    ];
  }, [location]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  return { displayLocation, active };
};

export const PagePixelOverlay: React.FC<{ active: boolean }> = ({ active }) => (
  <div className={`holo-route-wipe${active ? ' is-active' : ''}`} aria-hidden="true" />
);
