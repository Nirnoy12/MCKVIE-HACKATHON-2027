import React, { useEffect, useRef } from 'react';
import { Github, Linkedin, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { CrewMember } from './crew';
import { CardFace, initials, CARD_WIDTH, CARD_HEIGHT } from './CrewCard';
import { Portrait } from './portrait';

const EASE = [0.16, 1, 0.3, 1] as const;
const FLIGHT = [0.65, 0, 0.35, 1] as const;

// Must match .member-modal__panel in Teams.css.
const panelSize = () => {
  // The overlay is what the panel is centred in. Before it exists, the root has the same size.
  const { clientWidth: vw, clientHeight: vh } = document.querySelector('.member-modal') ?? document.documentElement;
  return { vw, vh, width: Math.min(880, vw - 32), height: vw <= 640 ? vh - 32 : Math.min(540, vh - 32) };
};

/** The transform that lays the centred panel exactly over a small card. */
const overCard = (card: DOMRect) => {
  const { vw, vh, width, height } = panelSize();
  return {
    x: card.left + card.width / 2 - vw / 2,
    y: card.top + card.height / 2 - vh / 2,
    scaleX: card.width / width,
    scaleY: card.height / height,
    rotateY: -180,
  };
};

/** The URL if it points at a profile; anything empty, bare or mistyped is left out. */
const profileUrl = (value?: string) => {
  if (!value?.trim()) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.pathname.length > 1 ? url.href : null;
  } catch {
    return null;
  }
};

interface Props {
  member: CrewMember;
  /** Where the small card is, so the large one can grow out of it and fly back onto it. */
  card: DOMRect;
  onClose: () => void;
}

export const MemberModal: React.FC<Props> = ({ member, card, onClose }) => {
  const reduce = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const links = [
    { url: profileUrl(member.linkedin), label: 'LinkedIn', Icon: Linkedin },
    { url: profileUrl(member.github), label: 'GitHub', Icon: Github },
  ].flatMap((l) => (l.url ? [{ ...l, url: l.url }] : []));

  // Sizes the reverse side so it reads as the small card once the panel has shrunk onto it.
  const { width, height } = panelSize();
  const face = { width: CARD_WIDTH, height: CARD_HEIGHT, transform: `scale(${width / CARD_WIDTH}, ${height / CARD_HEIGHT})` };

  useEffect(() => {
    panel.current?.focus();
    const overflow = document.body.style.overflow;
    // Keep the scrollbar's space, so the page (and the card to fly back to) does not shift.
    document.documentElement.style.scrollbarGutter = 'stable';
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose();
      if (e.key !== 'Tab' || !panel.current) return;
      // Keep Tab inside the dialog.
      const items = panel.current.querySelectorAll<HTMLElement>('a[href], button');
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === panel.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      document.documentElement.style.scrollbarGutter = '';
    };
  }, [onClose]);

  const rise = (i: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 18 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.45, delay: 0.38 + i * 0.07, ease: EASE },
  });

  return (
    <div className="member-modal">
      <motion.div
        className="member-modal__backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.55, ease: 'easeInOut' } }}
        transition={{ duration: 0.35 }}
        onClick={onClose}
      />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-name"
        tabIndex={-1}
        className="member-modal__panel"
        variants={
          reduce
            ? { card: { opacity: 0 }, open: { opacity: 1 } }
            : { card: overCard, open: { x: 0, y: 0, scaleX: 1, scaleY: 1, rotateY: 0 } }
        }
        custom={card}
        initial="card"
        animate="open"
        exit="card"
        transition={{ duration: reduce ? 0.15 : 0.6, ease: FLIGHT }}
        style={{ transformPerspective: 1600 }}
      >
        {/* The reverse side, seen while the card is turning. */}
        <div className="member-modal__reverse" aria-hidden="true">
          <div className="member-modal__reverse-card crew-card" style={face}>
            <CardFace member={member} />
          </div>
        </div>

        <div className="member-modal__face">
          {/* Fades first on close, so text is never seen being squeezed. */}
          <motion.div className="member-modal__content" exit={{ opacity: 0, transition: { duration: 0.18 } }}>
          <div className="member-modal__portrait">
            <Portrait photo={member.image} initials={initials(member.name)} />
          </div>
          <div className="member-modal__about">
            {member.tag && !member.demo && <motion.p className="member-modal__tag" {...rise(0)}>{member.tag}</motion.p>}
            <motion.h3 id="member-name" {...rise(1)}>{member.name}</motion.h3>
            {member.role && <motion.p className="member-modal__role" {...rise(2)}>{member.role}</motion.p>}
            {member.affiliation && <motion.p className="member-modal__muted" {...rise(3)}>{member.affiliation}</motion.p>}
            <motion.div className="member-modal__bio" {...rise(4)}>
              <h4>About</h4>
              {(member.about || 'Contribution details coming soon.').split('\n').map((line) => (
                <p key={line}>{line}</p>
              ))}
            </motion.div>
            {!links.length && (
              <motion.p className="member-modal__muted mt-6" {...rise(6)}>LinkedIn and GitHub not added yet.</motion.p>
            )}
            {!!links.length && (
              <motion.div className="member-modal__links" {...rise(6)}>
                {links.map(({ url, label, Icon }) => (
                  <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on ${label}`}>
                    <Icon className="w-4 h-4" /> {label}
                  </a>
                ))}
              </motion.div>
            )}
          </div>
          <button type="button" className="member-modal__close" onClick={onClose} aria-label="Close profile">
            <X className="w-5 h-5" />
          </button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};
