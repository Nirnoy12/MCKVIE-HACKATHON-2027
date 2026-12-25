import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, Calendar, MapPin, Trophy, Sparkles } from 'lucide-react';
import { ASSETS } from '../assets';
import { CountdownTimer } from './CountdownTimer';
import { HACKATHON_CONFIG } from '../data/mockData';
import './DigitalDescent.css';

const FRAGMENTS = [
  { x: -22, y: -14, r: -8, bx: '0%', by: '0%', bw: '50%', bh: '50%' },
  { x: 20, y: -16, r: 7, bx: '50%', by: '0%', bw: '50%', bh: '50%' },
  { x: -18, y: 14, r: 6, bx: '0%', by: '50%', bw: '50%', bh: '50%' },
  { x: 24, y: 12, r: -9, bx: '50%', by: '50%', bw: '50%', bh: '50%' },
  { x: -6, y: -24, r: 4, bx: '25%', by: '0%', bw: '50%', bh: '45%' },
  { x: 8, y: 22, r: -5, bx: '25%', by: '55%', bw: '50%', bh: '45%' },
];

const TUNNEL_FRAMES = Array.from({ length: 10 }, (_, i) => i);

const CUBE_FACES = ['front', 'back', 'left', 'right', 'top', 'bottom'];

/** Seven-stage, scroll-driven cinematic homepage journey. */
export const DigitalDescent: React.FC = () => {
  const prizePool = HACKATHON_CONFIG.stats.find((s) => s.label === 'Prize Pool')?.value ?? '₹2,50,000+';
  const wrapRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const wrap = wrapRef.current;
      const stage = stageRef.current;
      if (!wrap || !stage) return;
      const rect = wrap.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / span));
      stage.style.setProperty('--p', p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reduced]);

  if (reduced) {
    return (
      <section className="descent-reduced" aria-label="MCKVIE Hackathon 2K27">
        <img src={ASSETS.cityHero} alt="Cyberpunk minion hero artwork" className="descent-reduced__art" />
        <div className="descent-reduced__copy">
          <span className="eyebrow">NEXT-GEN AI // GDG ON CAMPUS MCKVIE</span>
          <h1 className="display">MCKVIE HACKATHON <span>2K27</span></h1>
          <p>{HACKATHON_CONFIG.tagline} · {HACKATHON_CONFIG.dateRange} · Liluah, Howrah · {prizePool} pool</p>
          <p className="descent-reduced__lead">600+ students. 36 hours. One campus in Liluah. Build software or hardware in teams of two to four.</p>
          <CountdownTimer targetDate={HACKATHON_CONFIG.startDateISO} />
          <div className="descent-reduced__actions">
            <Link to="/contact" className="btn btn--hot">Register your team <ArrowRight className="w-4 h-4" /></Link>
            <a href="#tracks" className="btn btn--ghost">Explore tracks</a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={wrapRef} className="descent-wrap" aria-label="The Digital Descent">
      <div ref={stageRef} className="descent-stage" style={{ '--p': 0 } as React.CSSProperties}>
        {/* STAGE 01 — living futuristic city, multi-layer parallax */}
        <div className="descent-city">
          <div className="descent-city__layer descent-city__far" style={{ backgroundImage: `url(${ASSETS.cityWide})` }} />
          <div className="descent-city__layer descent-city__mid" style={{ backgroundImage: `url(${ASSETS.cityHero})` }} />
          <div className="descent-city__layer descent-city__near" style={{ backgroundImage: `url(${ASSETS.cityWide})` }} />
          <div className="descent-city__haze" />
        </div>

        {/* STAGE 01 overlay - identity + verified event essentials */}
        <div className="descent-title">
          <span className="eyebrow">REGISTRATION OPEN // NEXT-GEN AI · MCKVIE</span>
          <h1 className="display">MCKVIE<br />HACKATHON <span>2K27</span></h1>
          <p className="descent-title__tagline">{HACKATHON_CONFIG.tagline}</p>
          <p className="descent-title__lead">600+ students. 36 hours. One campus in Liluah. Build software or hardware in teams of two to four.</p>
          <div className="descent-title__facts mono-label">
            <span><Calendar className="w-3.5 h-3.5" />{HACKATHON_CONFIG.dateRange}</span>
            <span><MapPin className="w-3.5 h-3.5" />Liluah, Howrah</span>
            <span><Trophy className="w-3.5 h-3.5" />{prizePool} pool</span>
          </div>
          <div className="descent-title__countdown"><CountdownTimer targetDate={HACKATHON_CONFIG.startDateISO} /></div>
          <div className="descent-title__actions">
            <Link to="/contact" className="btn btn--hot">Register your team <ArrowRight className="w-4 h-4" /></Link>
            <a href="#tracks" className="btn btn--ghost">Explore tracks</a>
          </div>
          <div className="descent-scroll">
            <span>SCROLL TO DESCEND</span>
            <ArrowDown className="w-4 h-4" />
          </div>
        </div>
        <div className="descent-caption mono-label" aria-hidden="true">
          <span>The city never sleeps</span>
          <span>36 hours · 6 tracks · 1 campus</span>
        </div>

        {/* STAGE 02 — city fragmentation */}
        <div className="descent-fragments">
          {FRAGMENTS.map((f, i) => (
            <div
              key={i}
              className="descent-fragment"
              style={{
                '--fx': `${f.x}px`,
                '--fy': `${f.y}px`,
                '--fr': `${f.r}deg`,
                backgroundImage: `url(${ASSETS.cityWide})`,
                backgroundPosition: `${f.bx} ${f.by}`,
                backgroundSize: '200% 200%',
              } as React.CSSProperties}
            />
          ))}
          <div className="descent-sparkles" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => <span key={i} style={{ '--i': i } as React.CSSProperties} />)}
          </div>
        </div>

        {/* STAGE 03 — holographic cube */}
        <div className="descent-cube-stage">
          <div className="descent-cube-wrap">
            <div className="descent-cube">
              {CUBE_FACES.map((face) => (
                <div key={face} className={`descent-cube__face descent-cube__face--${face}`} style={{ backgroundImage: `url(${ASSETS.cityWide})` }} />
              ))}
            </div>
          </div>
          <div className="descent-cube__plate">DIGITAL CIVILIZATION // COMPRESSED</div>
        </div>

        {/* STAGE 04 — digital descent tunnel */}
        <div className="descent-tunnel">
          {TUNNEL_FRAMES.map((i) => (
            <div key={i} className="descent-tunnel__frame" style={{ '--i': i } as React.CSSProperties}>
              <span className="descent-tunnel__beam" />
            </div>
          ))}
        </div>

        {/* STAGE 05 — hackathon intelligence inside the tunnel */}
        <div className="descent-intel">
          <div className="intel-panel intel-panel--lead">
            <span className="eyebrow">// HACKATHON INTELLIGENCE</span>
            <h2>MCKVIE HACKATHON 2K27</h2>
            <p>{HACKATHON_CONFIG.dateRange} · {HACKATHON_CONFIG.venue}</p>
          </div>
          <div className="intel-grid">
            {HACKATHON_CONFIG.stats.map((stat) => (
              <div key={stat.label} className="intel-panel">
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* STAGE 06 — mascot encounter */}
        <div className="descent-mascots">
          <span className="eyebrow">// YOUR GUIDES IN THE SYSTEM</span>
          <div className="descent-mascots__row">
            <img src={ASSETS.mascotDuo} alt="Two hacker mascots collaborating" />
            <img src={ASSETS.mascotGuitar} alt="Guitar-playing hacker mascot" />
            <img src={ASSETS.mascotSelfie} alt="Selfie hacker mascot" />
            <img src={ASSETS.mascotTrophy} alt="Trophy-winning hacker mascot" />
          </div>
        </div>

        {/* STAGE 07 — final reveal into the full website */}
        <div className="descent-final">
          <Sparkles className="w-6 h-6 text-[#B76549] mx-auto" />
          <span className="eyebrow">// COMMAND INTERFACE UNLOCKED</span>
          <h2 className="display">ENTER THE NEXT GENERATION</h2>
          <p>WHERE HUMAN CREATIVITY MEETS NEXT-GEN AI</p>
          <div className="descent-final__actions">
            <Link to="/contact" className="btn btn--hot">Register your team <ArrowRight className="w-4 h-4" /></Link>
            <Link to="/teams" className="btn btn--ghost">Meet the organizers</Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DigitalDescent;
