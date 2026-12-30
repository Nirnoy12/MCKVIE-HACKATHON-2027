import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { Github, Linkedin, X } from 'lucide-react';
import { animate, motion, useIsPresent, useReducedMotion } from 'motion/react';
import { CrewMember } from './crew';
import { MemberPhoto } from './CrewCard';
import { useTouchDeck } from './useCinema';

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
  origin: { x: number; y: number };
  /** Where the small card is, so the large one can grow out of it and fly back onto it. */
  card: DOMRect;
  onClose: () => void;
}

// Draw a paper mask and its loose ink on one surface, leaving the original photo underneath.
function InkReveal({ origin, touch }: Pick<Props, 'origin'> & { touch: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef(0);
  const opening = useIsPresent();

  useLayoutEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const dpr = Math.min(window.devicePixelRatio, touch ? 1.25 : 1.5);
    el.width = Math.ceil(w * dpr);
    el.height = Math.ceil(h * dpr);
    ctx.scale(dpr, dpr);
    const x = w * origin.x;
    const y = h * origin.y;
    const reach = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 2;
    const count = touch ? 72 : 144;

    // Four bands of ink unwind from the click. The aperture and its advancing
    // particles share a contour so closing retraces the exact opening path.
    const draw = (t: number) => {
      progress.current = t;
      ctx.clearRect(0, 0, w + 1, h + 1);
      if (t >= 1) return;
      const radius = reach * t;
      const spread = Math.max(0, Math.sin(Math.PI * t));
      const contour = (angle: number) => radius + Math.min(radius * 0.3, 18 * spread) *
        (Math.sin(4 * angle - t * 7) + 0.45 * Math.cos(8 * angle + t * 4));
      ctx.fillStyle = '#EEF1F6';
      ctx.beginPath();
      ctx.rect(0, 0, w + 1, h + 1);
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count;
        const r = contour(angle);
        const px = x + r * Math.cos(angle);
        const py = y + r * Math.sin(angle);
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fill('evenodd');
      if (t <= 0) return;

      ctx.lineWidth = 1;
      ctx.strokeStyle = '#DCE1EA';
      ctx.stroke();
      ctx.lineCap = 'round';
      for (let i = 0; i < count; i++) {
        const lane = i % 4;
        const angle = Math.PI * 2 * i / count + t * (lane % 2 ? 0.85 : -0.55);
        const edge = contour(angle);
        const distance = edge + spread * (lane * 12 - 8 + 6 * Math.cos(5 * angle + t * 9));
        const px = x + Math.cos(angle) * distance;
        const py = y + Math.sin(angle) * distance;
        if (px < -4 || px > w + 4 || py < -4 || py > h + 4) continue;
        ctx.strokeStyle = distance < edge ? '#FFFFFF' : lane === 3 ? '#D97706' : '#2563EB';
        ctx.lineWidth = (1.8 + i % 5 * 0.75) * Math.sqrt(spread);
        // Every fourth trace lands on a contact. The same contour drives
        // both ends so the circuit closes back onto the original press.
        if (i % 16 === 3) {
          const length = spread * (touch ? 11 : 19);
          const dx = Math.cos(angle) * length;
          const dy = Math.sin(angle) * length;
          ctx.lineWidth = 1.35 * spread;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + dx, py + dy);
          ctx.lineTo(px + dx * 1.5, py + dy);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(px + dx * 1.5, py + dy, 3 * spread, 0, Math.PI * 2);
          ctx.stroke();
          continue;
        }
        const trail = spread * (lane === 2 ? 12 : 2);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - trail * Math.cos(angle + 0.4), py - trail * Math.sin(angle + 0.4));
        ctx.stroke();
      }
    };

    draw(progress.current);
    const animation = animate(progress.current, opening ? 1 : 0, {
      delay: opening && !touch ? 0.28 : 0,
      duration: opening ? (touch ? 0.48 : 0.58) : 0.32,
      ease: opening ? [0.24, 0.55, 0.35, 1] : [0.42, 0, 0.75, 0.65],
      onUpdate: draw,
    });
    return () => animation.stop();
  }, [opening, origin, touch]);

  return <canvas className="member-modal__wave" aria-hidden="true" ref={canvas} />;
}

export const MemberModal: React.FC<Props> = ({ member, card, origin, onClose }) => {
  const reduce = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const links = [
    { url: profileUrl(member.linkedin), label: 'LinkedIn', Icon: Linkedin },
    { url: profileUrl(member.github), label: 'GitHub', Icon: Github },
  ].flatMap((l) => (l.url ? [{ ...l, url: l.url }] : []));

  const touch = useTouchDeck();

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
    initial: reduce ? false : ({ opacity: 0, y: touch ? 8 : 18 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: touch ? 0.25 : 0.45, delay: touch ? i * 0.025 : 0.38 + i * 0.07, ease: EASE },
  });

  return (
    <div className="member-modal">
      <motion.div
        className="member-modal__backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: reduce ? 0.15 : touch ? 0.34 : 0.55, ease: 'easeInOut' } }}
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
            : touch
              ? { card: { opacity: 0, y: 32, scale: 0.97, transition: { duration: 0.36, ease: 'easeIn' } }, open: { opacity: 1, y: 0, scale: 1 } }
              : { card: overCard, open: { x: 0, y: 0, scaleX: 1, scaleY: 1, rotateY: 0 } }
        }
        custom={card}
        initial="card"
        animate="open"
        exit="card"
        transition={{ duration: reduce ? 0.15 : touch ? 0.3 : 0.6, ease: touch ? EASE : FLIGHT }}
        style={{ transformPerspective: 1600 }}
      >
        {/* The reverse side, seen while the card is turning. */}
        {!touch && !reduce && <div className="member-modal__reverse" aria-hidden="true">
          <MemberPhoto member={member} />
        </div>}

        <div className="member-modal__face">
          <div className="member-modal__content">
          <div className="member-modal__portrait">
            <MemberPhoto member={member} />
            {!reduce && <InkReveal origin={origin} touch={touch} />}
          </div>
          <motion.div className="member-modal__about" exit={{ opacity: 0, transition: { duration: 0.18 } }}>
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
          </motion.div>
          <button type="button" className="member-modal__close" onClick={onClose} aria-label="Close profile">
            <X className="w-5 h-5" />
          </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
