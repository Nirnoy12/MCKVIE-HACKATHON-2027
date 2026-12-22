import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/** Radial-iris wipe played on route change (UTOPIA-style navigateWithTransition). */
export const RouteWipe: React.FC = () => {
  const { pathname } = useLocation();
  const first = useRef(true);
  const [key, setKey] = useState(0);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setKey((k) => k + 1);
    const timer = window.setTimeout(() => setKey(0), 700);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  if (!key) return null;
  return <div key={key} className="route-wipe" aria-hidden="true" />;
};

export default RouteWipe;
