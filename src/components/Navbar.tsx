import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { ASSETS } from '../assets';

const REPO_URL = 'https://github.com/Nirnoy12/MCKVIE-HACKATHON-2027';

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
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        scrolled || isOpen
          ? 'bg-[#F7F2E9]/95 backdrop-blur-xl border-b border-[#D9C5AD] py-2.5 shadow-[0_12px_40px_-20px_rgba(183,101,73,0.18)]'
          : 'bg-[#F7F2E9]/75 backdrop-blur-md border-b border-[#D9C5AD]/70 py-4'
      }`}
    >
      <div className="container-x flex items-center justify-between gap-4">
        {/* Logo + wordmark */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0" aria-label="MCKVIE Hackathon 2K27 — home">
          <img
            src={ASSETS.mckvieHackathonLogo}
            alt="MCKVIE Hackathon 2K27 logo"
            className="h-10 w-10 sm:h-11 sm:w-11 object-contain"
            loading="eager"
          />
          <div className="hidden sm:flex flex-col leading-none">
            <span className="display text-sm text-[#514239]">
              MCKVIE <span className="text-[#B76549]">2K27</span>
            </span>
            <span className="mono-label mt-1">Hackathon · Howrah</span>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `text-sm transition-colors ${isActive ? 'text-[#B76549]' : 'text-[#827367] hover:text-[#514239]'}`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Link to="/register" className="btn btn--hot hidden sm:inline-flex !py-2.5 !px-4" data-magnetic>
            Register <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            className="lg:hidden p-2.5 rounded-lg border border-[#D9C5AD] bg-[#F7F2E9] text-[#B76549]"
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
          <div className="cyber-panel p-3 grid grid-cols-2 gap-2">
            {navLinks.map((link, i) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `px-3 py-3 rounded-lg font-['JetBrains_Mono'] text-[11px] uppercase tracking-wider transition-colors ${
                    isActive
                      ? 'bg-[#B76549]/15 text-[#B76549] border border-[#B76549]/40'
                      : 'text-[#827367] bg-[#EDE2D1]/60 border border-[#D9C5AD]/70'
                  }`
                }
              >
                <span className="text-[#827367] mr-1.5 text-[9px]">0{i + 1}</span>
                {link.name}
              </NavLink>
            ))}
            <Link to="/register" className="btn btn--hot col-span-2 mt-1" data-magnetic>
              Register now <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
