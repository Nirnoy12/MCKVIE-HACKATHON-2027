import React, { useEffect, useState } from 'react';
import { ASSETS } from '../assets';
import './CinematicIntro.css';

const STORAGE_KEY = 'mckvie-2k27-intro-seen';

/** Full-screen cinematic opening, played once per browser session. */
export const CinematicIntro: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [phase, setPhase] = useState<0 | 1 | 2 | 3>(0);
  const [leaving, setLeaving] = useState(false);

  const finish = () => {
    setLeaving(true);
    try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch {}
    window.setTimeout(onDone, 450);
  };

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try { seen = sessionStorage.getItem(STORAGE_KEY) === '1'; } catch {}
    if (reduced || seen) {
      onDone();
      return;
    }
    const t1 = window.setTimeout(() => setPhase(1), 900);
    const t2 = window.setTimeout(() => setPhase(2), 2100);
    const t3 = window.setTimeout(() => setPhase(3), 3300);
    const t4 = window.setTimeout(finish, 4100);
    return () => { [t1, t2, t3, t4].forEach(window.clearTimeout); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`intro-screen${leaving ? ' intro-screen--out' : ''}`} role="dialog" aria-label="Opening sequence">
      <div className="intro-scanlines" aria-hidden="true" />
      <div className="intro-grid" aria-hidden="true" />

      {/* Phase 0 — system initialization */}
      <div className={`intro-phase intro-phase--boot ${phase === 0 ? 'is-active' : ''}`}>
        <div className="intro-terminal">
          <p>&gt; INIT MCKVIE_2K27 // NEXT-GEN AI</p>
          <p>&gt; LOADING NEURAL INTERFACE .......... OK</p>
          <p>&gt; MOUNTING DIGITAL CIVILIZATION ..... OK</p>
          <p>&gt; ESTABLISHING HOLOGRAPHIC LINK ..... OK</p>
        </div>
      </div>

      {/* Phase 1 — mascot reveal */}
      <div className={`intro-phase intro-phase--mascot ${phase >= 1 ? 'is-active' : ''}`}>
        <div className="intro-mascot-frame">
          <img src={ASSETS.cityHero} alt="MCKVIE Hackathon 2K27 cyberpunk minion" />
        </div>
      </div>

      {/* Phase 2/3 — event identity reveal */}
      <div className={`intro-phase intro-phase--identity ${phase >= 2 ? 'is-active' : ''}`}>
        <span className="intro-eyebrow">NEXT-GEN AI // GDG ON CAMPUS MCKVIE</span>
        <h1 className="intro-title display">MCKVIE<br />HACKATHON <span>2K27</span></h1>
        <p className="intro-tagline">ENTER THE NEXT GENERATION. BUILD THE FUTURE.</p>
      </div>

      <button type="button" className="intro-skip" onClick={finish}>
        Skip Intro →
      </button>
    </div>
  );
};

export default CinematicIntro;
