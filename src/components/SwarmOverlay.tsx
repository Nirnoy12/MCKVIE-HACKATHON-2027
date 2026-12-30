import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import SwarmCursor from './SwarmCursor';

/** Desktop-only viewport overlay for the WebGL particle swarm. */
export const SwarmOverlay: React.FC = () => {
  const { pathname } = useLocation();
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
    const sync = () => setFine(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  if (!fine || pathname !== '/teams') return null;

  return (
    <SwarmCursor
      className="swarm-overlay"
      count={800}
      size={2.6}
      spread={90}
      swirl={0.6}
      clickEffect="burst"
      color="#2563EB"
      accentColor="#06B6D4"
      hideCursor={false}
      onlyOnTargets
      targets=".team-mascot"
    />
  );
};

export default SwarmOverlay;
