import React, { useEffect, useState } from 'react';
import SwarmCursor from './SwarmCursor';

/** Desktop-only viewport overlay for the WebGL particle swarm. */
export const SwarmOverlay: React.FC = () => {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
    const sync = () => setFine(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  if (!fine) return null;

  return (
    <SwarmCursor
      className="swarm-overlay"
      count={800}
      size={2.6}
      spread={90}
      swirl={0.6}
      clickEffect="burst"
      color="#E5FF00"
      accentColor="#FF8A00"
      hideCursor={false}
      targets="a, button, [data-swarm-target], .flip-card"
    />
  );
};

export default SwarmOverlay;
