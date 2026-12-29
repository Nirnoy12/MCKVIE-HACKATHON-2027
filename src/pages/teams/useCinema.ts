import { useEffect, useState } from 'react';

/**
 * The full choreography: the travelling mascot, chapter transitions and particle intro.
 * Wide screens only (four cards fan out side by side). Phones and tablets get a calm version of the same page.
 */
const QUERY = '(min-width: 1216px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)';

export const useMedia = (query: string) => {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
};

export const useCinema = () => useMedia(QUERY);
export const useTouchDeck = () => useMedia('(max-width: 1023px), (pointer: coarse)');
