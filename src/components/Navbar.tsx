import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight, Cpu } from 'lucide-react';
import { ASSETS } from '../assets';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'Schedule', path: '/schedule' },
  { name: 'Events', path: '/events' },
  { name: 'Teams', path: '/teams' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Sponsors', path: '/sponsors' },
  { name: 'Contact', path: '/contact' },
];

export const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setIsOpen(false); }, [location.pathname]);

  // UTOPIA drawer spring: stiffness 300, damping 32, mass 1.
  useEffect(() => {
    const el = drawerRef.current;
    if (!el || !isOpen) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.opacity = '1';
      el.style.transform = 'none';
      return;
    }
    let x = 0;
    let v = 0;
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.032);
      last = now;
      const acceleration = (-300 * (x - 1) - 32 * v);
      v += acceleration * dt;
      x += v * dt;
      const p = Math.min(Math.max(x, 0), 1.2);
      el.style.opacity = String(Math.min(p, 1));
      el.style.transform = `translateY(${(1 - p) * -16}px)`;
      if (Math.abs(x - 1) > 0.002 || Math.abs(v) > 0.01) {
        frame = requestAnimationFrame(tick);
      } else {
        el.style.opacity = '1';
        el.style.transform = 'none';
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  return (
    <header
      data-site-navbar
      style={{ fontFamily: "'DM Sans', 'Space Grotesk', sans-serif" }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled || isOpen
          ? 'bg-[#FAF6EE]/92 backdrop-blur-xl border-b border-[#C9AE96]/60 py-2.5 shadow-[0_14px_38px_-18px_rgba(43,33,27,0.22),inset_0_-1px_0_rgba(255,255,255,0.6)]'
          : 'bg-[#FAF6EE]/72 backdrop-blur-lg border-b border-[#D9C5AD]/55 py-3.5 shadow-[0_8px_24px_-18px_rgba(43,33,27,0.12)]'
      }`}
    >
      <div className="container-x flex items-center justify-between gap-4">
        {/* Logo + unified editorial wordmark */}
        <Link to="/" className="flex items-center gap-3 group shrink-0" aria-label="MCKVIE Hackathon 2K27 — home">
          <div className="rounded-xl bg-[#FAF6EE] p-1 shadow-[0_6px_16px_-6px_rgba(43,33,27,0.2)] ring-1 ring-[#D9C5AD] transition-transform duration-200 group-hover:scale-105">
            <img
              src={ASSETS.mckvieHackathonLogo}
              alt="MCKVIE Hackathon 2K27 logo"
              className="h-9 w-9 sm:h-10 sm:w-10 object-contain"
              loading="eager"
            />
          </div>
          <div className="hidden sm:flex flex-col leading-none">
            <span
              className="text-[15px] font-extrabold tracking-[-0.03em] text-[#2B211B] flex items-center gap-1.5"
              style={{ fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" }}
            >
              MCKVIE <span className="text-[#B76549]">2K27</span>
            </span>
            <span className="mt-1 inline-flex items-center gap-1 font-['JetBrains_Mono'] text-[10px] font-medium uppercase tracking-[0.12em] text-[#1F7A8C]">
              <Cpu className="h-2.5 w-2.5" />
              Next-Gen AI · Howrah
            </span>
          </div>
        </Link>

        {/* Desktop nav inside refined pill bar */}
        <nav
          className="hidden lg:flex items-center gap-1 rounded-full border border-[#D9C5AD]/80 bg-[#EDE2D1]/70 p-1 shadow-[inset_0_1px_2px_rgba(43,33,27,0.06)] backdrop-blur-md"
          aria-label="Main navigation"
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#FAF6EE] text-[#B76549] font-semibold shadow-[0_4px_12px_-4px_rgba(43,33,27,0.18),inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-[#D9C5AD]/70'
                    : 'text-[#5C4C42] hover:text-[#2B211B] hover:bg-[#FAF6EE]/55'
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/register"
            data-magnetic
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#B76549] to-[#D47A4E] px-5 py-2.5 text-[13px] font-semibold text-[#FAF6EE] shadow-[0_10px_24px_-10px_rgba(183,101,73,0.68),inset_0_1px_0_rgba(255,255,255,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-10px_rgba(183,101,73,0.75)]"
          >
            Register Now <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            className="lg:hidden p-2.5 rounded-xl border border-[#D9C5AD] bg-[#FAF6EE] text-[#B76549] shadow-sm"
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isOpen}
            aria-controls="mobile-nav"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {isOpen && (
        <nav ref={drawerRef} id="mobile-nav" className="lg:hidden container-x mt-3 pb-5" aria-label="Mobile navigation" style={{ opacity: 0 }}>
          <div className="rounded-2xl border border-[#D9C5AD] bg-[#FAF6EE]/96 p-3.5 shadow-[0_24px_48px_-16px_rgba(43,33,27,0.28)] grid grid-cols-2 gap-2 backdrop-blur-xl">
            {navLinks.map((link, i) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `px-3.5 py-3 rounded-xl font-['JetBrains_Mono'] text-[11px] uppercase tracking-wider transition-colors ${
                    isActive
                      ? 'bg-[#B76549]/12 text-[#B76549] border border-[#B76549]/45 font-semibold'
                      : 'text-[#5C4C42] bg-[#EDE2D1]/55 border border-[#D9C5AD]/60 hover:text-[#2B211B]'
                  }`
                }
              >
                <span className="text-[#1F7A8C] mr-1.5 text-[9px]">0{i + 1}</span>
                {link.name}
              </NavLink>
            ))}
            <Link
              to="/register"
              className="col-span-2 mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B76549] to-[#D47A4E] py-3 text-xs font-bold uppercase tracking-wider text-[#FAF6EE] shadow-md"
              data-magnetic
            >
              Register now <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
