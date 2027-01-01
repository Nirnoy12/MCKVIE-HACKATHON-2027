import React from 'react';
import { CrewMember } from './crew';
import { Portrait, placeholder } from './portrait';

export const CARD_HEIGHT = 360;

export const initials = (name: string) => {
  const words = name.replace(/\([^)]*\)|\b(Prof|Dr)\./gi, '').trim().split(/\s+/);
  return ((words[0][0] ?? '') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
};

export const MemberPhoto = ({ member, lazy = false }: { member: CrewMember; lazy?: boolean }) => (
  <img
    className={member.demo ? 'member-photo' : 'member-photo member-photo--initials'}
    src={member.image || placeholder(initials(member.name), '#E6EEFF', '#1E2F70')}
    loading={lazy ? 'lazy' : 'eager'}
    alt=""
    draggable={false}
    onError={event => {
      if (!event.currentTarget.src.startsWith('data:')) event.currentTarget.src = placeholder(initials(member.name), '#E6EEFF', '#1E2F70');
    }}
  />
);

const StaticFace = ({ name }: { name: string }) => (
  <div className="crew-static"><span>{initials(name)}</span><strong>{name}</strong></div>
);

// Keep the button mounted and focusable even if the desktop tilt chunk is unavailable.
const ProfileCard = React.lazy<React.ComponentType<React.ComponentProps<typeof import('../../components/reactbits/ProfileCard').default>>>(async () => {
  try {
    return await import('../../components/reactbits/ProfileCard');
  } catch {
    return { default: ({ name }) => <StaticFace name={name ?? ''} /> };
  }
});

const CardFace: React.FC<{ member: CrewMember }> = ({ member }) => (
  <ProfileCard
    portrait={<Portrait photo={member.image} initials={initials(member.name)} />}
    name={member.name}
    title={member.role ?? ""}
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
  onOpen: (card: HTMLElement, click?: React.MouseEvent) => void;
  /** Sized by its column instead of the fixed deck size. */
  fluid?: boolean;
}

export const CrewCard: React.FC<Props> = ({ member, lifted, onOpen, fluid }) => {
  const fallback = <StaticFace name={member.name} />;

  return (
    <div
      role="button"
      tabIndex={0}
      className={`crew-card${member.demo ? ' crew-card--demo' : ''}`}
      style={{ height: fluid ? undefined : CARD_HEIGHT, opacity: lifted ? 0 : undefined, pointerEvents: lifted ? 'none' : undefined }}
      aria-haspopup="dialog"
      aria-label={`${[member.name, member.role].filter(Boolean).join(', ')}. View profile`}
      onClick={e => onOpen(e.currentTarget, e)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        onOpen(e.currentTarget);
      }}
    >
      <React.Suspense fallback={fallback}><CardFace member={member} /></React.Suspense>
    </div>
  );
};
