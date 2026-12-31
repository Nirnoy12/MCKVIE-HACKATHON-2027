import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { CrewMember } from './crew';
import { CrewCard, MemberPhoto } from './CrewCard';
import { CrewStage, Wedge } from './Chapters';
import { CrewBadges } from './CrewBadges';
import { useTouchDeck } from './useCinema';

interface Props {
  animated?: boolean;
  members: CrewMember[];
  openId: string | null;
  onOpen: (id: string, card: HTMLElement, click?: React.MouseEvent) => void;
}

const number = (n: number) => String(n).padStart(2, '0');

function TouchDeck({ members, onOpen }: Props) {
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const last = members.length - 1;

  // Symmetric end margins put the first and last passes at the same snap point.
  const go = (index: number, instant = false) => {
    const el = rail.current;
    if (!el || last <= 0) return;
    el.scrollTo({
      left: (el.scrollWidth - el.clientWidth) * index / last,
      behavior: instant || reduce ? 'instant' : 'smooth',
    });
  };

  return (
    <section className="crew-passes" aria-label="Team members" aria-roledescription="carousel">
      <div className="crew-passes__rail" ref={rail} onScroll={({ currentTarget: el }) => {
        const progress = el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth);
        setActive(Math.round(Math.min(1, Math.max(0, progress)) * last));
      }}>
        {members.map((member, i) => (
          <button key={member.id} type="button" className="crew-pass" aria-current={active === i}
            aria-label={`View ${member.name}, ${member.role ?? 'team member'}`} aria-haspopup="dialog"
            onFocus={e => { if (e.currentTarget.matches(':focus-visible')) go(i); }}
            onClick={e => onOpen(member.id, e.currentTarget, e)}>
            <span className="crew-pass__stamp" aria-hidden="true">MCKVIE / 2K27 <span>№ {number(i + 1)}</span></span>
            <span className="crew-pass__art"><MemberPhoto member={member} lazy /></span>
            <span className="crew-pass__stub">
              <span><strong>{member.name}</strong>{member.role}</span>
              <ArrowUpRight aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
      <div className="crew-passes__controls">
        <button type="button" aria-label="Previous member" disabled={!active} onClick={() => go(active - 1)}><ArrowLeft /></button>
        <span aria-live="polite">{number(active + 1)} / {number(members.length)}</span>
        <input type="range" min={0} max={last} value={active} aria-label="Choose member"
          aria-valuetext={members[active]?.name} onChange={e => go(e.target.valueAsNumber, true)} />
        <button type="button" aria-label="Next member" disabled={active === last} onClick={() => go(active + 1)}><ArrowRight /></button>
      </div>
    </section>
  );
}

export const CrewDeck: React.FC<Props> = ({ members, openId, onOpen, animated }) => {
  const touch = useTouchDeck();
  const card = (member: CrewMember) => (
    <CrewCard key={member.id} fluid member={member} lifted={openId === member.id}
      onOpen={(el, click) => onOpen(member.id, el, click)} />
  );

  if (touch || !animated) {
    return (
      <section className="chapter chapter--calm" aria-labelledby="organisers-title">
        <Wedge className="wedge--surface" />
        <div className="chapter__surface">
          <div className="container-x">
            <h2 className="chapter__title" id="organisers-title">Core team</h2>
            <div className="chapter__rule" aria-hidden="true" />
            <p className="team-lead chapter__note">The students building the event.</p>
            {touch ? <TouchDeck members={members} onOpen={onOpen} openId={openId} /> :
              <ul className="crew-mosaic">{members.map(m => <li key={m.id}>{card(m)}</li>)}</ul>}
          </div>
        </div>
      </section>
    );
  }

  return (
    <CrewStage>{heading => (
      <CrewBadges members={members} heading={heading}>
        {members.map(m => <li key={m.id}>{card(m)}</li>)}
      </CrewBadges>
    )}</CrewStage>
  );
};
