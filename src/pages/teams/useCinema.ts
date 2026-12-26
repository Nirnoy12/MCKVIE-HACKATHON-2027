import { useEffect, useState } from 'react';

/**
 * The full choreography: pinned chapters, the travelling mascot, scroll-driven cards and the particle intro.
 * Wide screens only (four cards fan out side by side). Phones and tablets get a calm version of the same page.
 */
const QUERY = '(min-width: 1216px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)';

export const useCinema = () => {
  const [cinema, setCinema] = useState(() => window.matchMedia(QUERY).matches);
  useEffect(() => {
    const media = window.matchMedia(QUERY);
    const update = () => setCinema(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return cinema;
};
