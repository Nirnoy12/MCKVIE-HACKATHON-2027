import { lazy, Suspense, useEffect, useState } from 'react';
import './midnight.css';

// Two pages behind one address, so a phone never downloads the 3D scenes or their models.
const Desktop = lazy(() => import('./Desktop'));
const Phone = lazy(() => import('./Phone'));
const SMALL = '(max-width: 860px), (pointer: coarse)';

export default function Midnight() {
  const [small, setSmall] = useState(() => matchMedia(SMALL).matches);
  useEffect(() => {
    const query = matchMedia(SMALL);
    const change = () => setSmall(query.matches);
    query.addEventListener('change', change);
    const title = document.title;
    document.title = 'MCKVIE Hackathon 2K27';
    return () => {
      query.removeEventListener('change', change);
      document.title = title;
    };
  }, []);
  return <Suspense fallback={<div className="mn-wait" />}>{small ? <Phone /> : <Desktop />}</Suspense>;
}
