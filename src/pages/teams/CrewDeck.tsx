import React, { Suspense, lazy, useEffect, useState } from 'react';
import { CrewMember } from './crew';
import { CrewCard } from './CrewCard';
import { webglAvailable } from './webgl';

// Loaded only where it runs, so phones never download it.
const CrewSwarm = lazy(() => import('./CrewSwarm'));

/** Big enough for the swarm, and motion is welcome. */
const QUERY = '(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)';

interface Props {
  members: CrewMember[];
  openId: string | null;
  onOpen: (id: string, card: HTMLElement) => void;
}

/** Wide screens: the particle swarm builds each portrait. Phones and tablets: a still grid. */
export const CrewDeck: React.FC<Props> = ({ members, openId, onOpen }) => {
  const [wide, setWide] = useState(() => window.matchMedia(QUERY).matches);
  useEffect(() => {
    const media = window.matchMedia(QUERY);
    const update = () => setWide(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const card = (member: CrewMember) => (
    <CrewCard fluid member={member} lifted={openId === member.id} onOpen={(el) => onOpen(member.id, el)} />
  );

  if (wide && webglAvailable()) {
    return (
      <Suspense fallback={<div style={{ minHeight: '100svh' }} />}>
        <CrewSwarm members={members} card={card} />
      </Suspense>
    );
  }

  return (
    <ul className="crew-mosaic">
      {members.map((member) => (
        <li key={member.id}>{card(member)}</li>
      ))}
    </ul>
  );
};
