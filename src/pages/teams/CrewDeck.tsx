import React, { Suspense, lazy } from 'react';
import { CrewMember } from './crew';
import { CrewCard } from './CrewCard';

// Loaded only where it runs, so phones never download it.
const CrewSwarm = lazy(() => import('./CrewSwarm'));

interface Props {
  animated?: boolean;
  members: CrewMember[];
  openId: string | null;
  onOpen: (id: string, card: HTMLElement) => void;
}

/** Wide screens: the particle swarm builds each portrait. Phones and tablets: a still grid. */
export const CrewDeck: React.FC<Props> = ({ members, openId, onOpen, animated }) => {
  const card = (member: CrewMember) => (
    <CrewCard fluid member={member} lifted={openId === member.id} onOpen={(el) => onOpen(member.id, el)} />
  );

  if (animated) {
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
