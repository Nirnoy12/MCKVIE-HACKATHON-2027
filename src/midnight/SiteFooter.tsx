import { Github, Hand, Linkedin, Mail, MapPin, Phone, Twitter } from 'lucide-react';
import { useRef, type RefObject } from 'react';
import { FooterBackgroundGradient, MeltingWord } from '../components/ui/hover-footer';
import { HACKATHON_CONFIG } from '../data/mockData';
import { createRider, type Rider } from './rider';

// Same details as src/components/Footer.tsx, the footer on the rest of the site.
const REPO = 'https://github.com/Nirnoy12/MCKVIE-HACKATHON-2027';
const EMAIL = 'nirnoychatterjee2004@gmail.com';

const COLUMNS = [
  {
    title: 'Explore',
    links: [
      ['Home', '/'],
      ['About', '/#why-join'],
      ['Problems', '/problems'],
      ['Schedule', '/schedule'],
      ['Teams', '/teams'],
      ['Gallery', '/gallery'],
      ['Sponsors', '/sponsors'],
      ['Contact', '/contact'],
    ],
  },
  {
    title: 'Resources',
    links: [
      ['Problem tracks', '/problems'],
      ['Workshops and events', '/events'],
      ['36-hour timeline', '/schedule'],
      ['Sponsorship tiers', '/sponsors'],
      ['GitHub source', REPO],
    ],
  },
];
const CONTACT = [
  { Icon: Mail, text: EMAIL, href: `mailto:${EMAIL}` },
  { Icon: Phone, text: '+91 33 2654 9315 / 17', href: 'tel:+913326549315' },
  { Icon: MapPin, text: HACKATHON_CONFIG.venue },
];
const SOCIAL = [
  { Icon: Github, label: 'GitHub', href: REPO },
  { Icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' },
  { Icon: Twitter, label: 'Twitter', href: 'https://twitter.com' },
];

const link = 'inline-block py-1 transition-colors hover:text-[#FF8FBF]';
const out = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

/**
 * The mascot sitting on the M. Press him and he takes you back to the top. On big screens
 * (`live`) the page's 3D stage draws him into the canvas (see useMidnight), and he can be
 * held and set on any other letter (see rider.ts). On phones he is a still picture.
 */
function Seat({ live, seat, onPress }: { live?: boolean; seat: RefObject<HTMLButtonElement>; onPress: () => void }) {
  return (
    <button type="button" className={live ? 'mn-seat' : 'mn-seat is-still'} ref={seat} onClick={onPress} onContextMenu={(e) => e.preventDefault()}>
      <i>
        <img src="/mascot-seat.webp" width="380" height="380" alt="" loading="lazy" draggable={false} />
        {live && <canvas aria-hidden="true" />}
      </i>
      <span>
        <b>Back to top</b>
        {live && (
          <>
            <small>
              <Hand size={17} strokeWidth={1.75} aria-hidden="true" />
              Hold me to sit on another letter
            </small>
            <em aria-hidden="true">Drop me on a letter</em>
          </>
        )}
      </span>
    </button>
  );
}

/** `live`: the mascot is the page's own 3D one, not a picture */
export function SiteFooter({ live, onTop }: { live?: boolean; onTop: () => void }) {
  const seat = useRef<HTMLButtonElement>(null);
  const rider = useRef<Rider | null>(null);
  const press = () => {
    const el = seat.current!;
    if (rider.current?.carried() || el.dataset.off) return;
    // He hops first, then the page goes.
    el.dataset.off = 'true';
    setTimeout(onTop, 330);
    setTimeout(() => delete el.dataset.off, 1400);
  };
  return (
    <footer className="mn-footer">
      <div className="relative z-10 mx-auto max-w-7xl px-5 pt-10 sm:px-10 md:pt-14 lg:px-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 pb-8 md:gap-12 md:pb-12 lg:grid-cols-[1.4fr_.8fr_1fr_1.5fr] lg:gap-14">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-3">
              <img
                src="/logo/logo-small.webp"
                alt=""
                className="h-12 w-12 rounded-xl object-cover"
                loading="lazy"
              />
              <span className="text-2xl text-white">MCKVIE 2K27</span>
            </div>
            <p className="mt-4 max-w-sm text-base md:mt-5">
              East India&apos;s premier 36-hour next-gen AI and emerging-tech collegiate hackathon, hosted by the
              Department of Computer Science &amp; Engineering at MCKV Institute of Engineering.
            </p>
          </div>

          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3>{column.title}</h3>
              <ul className="text-base md:space-y-1">
                {column.links.map(([label, href]) => (
                  <li key={label}>
                    <a className={link} href={href} {...out(href)}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="col-span-2 md:col-span-1">
            <h3>Contact</h3>
            <ul className="space-y-1 text-base md:space-y-3">
              {CONTACT.map(({ Icon, text, href }) => (
                <li key={text} className="flex items-start gap-3">
                  <Icon size={18} className="mt-2 shrink-0 text-[#DE4968]" aria-hidden="true" />
                  {href ? (
                    <a className={link + ' min-w-0 [overflow-wrap:anywhere]'} href={href}>
                      {text}
                    </a>
                  ) : (
                    <span className="py-1">{text}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-white/15 py-4 text-[15px] md:py-6">
          <p>
            © 2027 MCKVIE Hackathon<span className="hidden sm:inline">, MCKV Institute of Engineering</span>
          </p>
          <div className="-mr-3 flex md:mr-0 md:gap-2">
            {SOCIAL.map(({ Icon, label, href }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="grid h-11 w-11 place-items-center transition-colors hover:text-[#FF8FBF]"
                {...out(href)}
              >
                <Icon size={20} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <MeltingWord
        className={`relative z-10 mx-auto max-w-[1500px] px-3 ${live ? 'pt-24' : 'pt-14 md:pt-20'}`}
        onWord={(word, still) => {
          if (!live || !seat.current) return;
          const mine = (rider.current = createRider(seat.current, word, still));
          word.ride(mine.step);
          return () => mine.dispose();
        }}
      >
        <Seat live={live} seat={seat} onPress={press} />
      </MeltingWord>
      <FooterBackgroundGradient />
    </footer>
  );
}
