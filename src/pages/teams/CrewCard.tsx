import React from 'react';
import { CrewMember } from './crew';
import ProfileCard from '../../components/reactbits/ProfileCard';
import { Portrait } from './portrait';

export const CARD_WIDTH = 270;
export const CARD_HEIGHT = 360;

export const initials = (name: string) => {
  const words = name.replace(/\([^)]*\)|\b(Prof|Dr)\./gi, '').trim().split(/\s+/);
  return ((words[0][0] ?? '') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
};

/** The face of the small card. The large view reuses it for its reverse side, so the two match exactly. */
export const CardFace: React.FC<{ member: CrewMember }> = ({ member }) => (
  <ProfileCard
    portrait={<Portrait photo={member.image} initials={initials(member.name)} />}
    name={member.name}
    title=""
    showUserInfo={false}
    radius={0}
    theme="light"
    holo={0}
    glare={0}
    tiltStrength={8}
    intro={false}
    className="h-full"
  />
);

interface Props {
  member: CrewMember;
  /** True while this member's large view is showing: the small card has "left" the deck. */
  lifted: boolean;
  onOpen: (card: HTMLElement) => void;
  /** Sized by its column instead of the fixed deck size. */
  fluid?: boolean;
}

export const CrewCard: React.FC<Props> = ({ member, lifted, onOpen, fluid }) => {
  const open = (e: React.SyntheticEvent<HTMLElement>) => onOpen(e.currentTarget);

  return (
    <div
      role="button"
      tabIndex={0}
      className={`crew-card${member.demo ? ' crew-card--demo' : ''}`}
      style={{ height: fluid ? undefined : CARD_HEIGHT, visibility: lifted ? 'hidden' : undefined }}
      aria-haspopup="dialog"
      aria-label={`${[member.name, member.role].filter(Boolean).join(', ')}. View profile`}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        open(e);
      }}
    >
      <CardFace member={member} />
    </div>
  );
};
