import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import PixelTransition from './PixelTransition';

const HALF_MS = 300;

/** Holds the outgoing route until the pixel mosaic covers the screen, then swaps. */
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
      }, HALF_MS),
      window.setTimeout(() => setActive(false), HALF_MS + 60),
    ];
  }, [location]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  return { displayLocation, active };
};

export const PagePixelOverlay: React.FC<{ active: boolean }> = ({ active }) => (
  <div className="fixed inset-0 z-[300] pointer-events-none" aria-hidden="true" style={{ pointerEvents: 'none' }}>
    <PixelTransition
      active={active}
      trigger="click"
      firstContent={null}
      secondContent={null}
      pixelColor="#000000"
      gridSize={360}
      mosaic={0.35}
      animationStepDuration={0.3}
      pattern="random"
      randomness={0.4}
      pixelAnimation="pop"
      pixelShape="square"
      aspectRatio="1 / 1"
      className="!w-full !h-full !rounded-none"
      style={{ width: '100%', height: '100%' }}
    />
  </div>
);
