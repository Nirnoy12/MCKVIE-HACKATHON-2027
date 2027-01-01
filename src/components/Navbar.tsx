import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight, Sparkles } from 'lucide-react';
import { ASSETS } from '../assets';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/#why-join' },
  { name: 'Problems', path: '/problems' },
  { name: 'Schedule', path: '/schedule' },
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

  useEffect(() => { setIsOpen(false); }, [location.pathname, location.hash]);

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

  const isLinkActive = (path: string) => {
    if (path === '/') return location.pathname === '/' && location.hash !== '#why-join';
    if (path === '/#why-join') return location.pathname === '/' && location.hash === '#why-join';
    return location.pathname === path;
  };

  return (
    <header
      data-site-navbar
      style={{ fontFamily: "'DM Sans', 'Space Grotesk', sans-serif" }}
      className="fixed top-0 inset-x-0 z-50 px-3 sm:px-5 pt-2.5 sm:pt-3 pointer-events-none"
    >
      <div
        className={`pointer-events-auto relative mx-auto max-w-[1380px] rounded-2xl border transition-all duration-300 ${
          scrolled || isOpen
            ? 'border-[#0F172A]/12 bg-white/94 px-3.5 py-2 shadow-[0_8px_22px_-6px_rgba(15,23,42,0.12),0_26px_54px_-18px_rgba(15,23,42,0.18),inset_0_1px_0_#FFFFFF] backdrop-blur-2xl'
            : 'border-white bg-white/88 px-4 py-2.5 shadow-[0_4px_12px_-3px_rgba(15,23,42,0.08),0_18px_40px_-16px_rgba(15,23,42,0.14),inset_0_1px_0_#FFFFFF] backdrop-blur-xl'
        }`}
      >
        {/* Top precision dual-polarity prism line (Cobalt -> Violet -> Solar Amber) */}
        <span
          className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] rounded-full opacity-80"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, #2563EB 28%, #6366F1 50%, #F59E0B 74%, transparent 100%)',
          }}
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-3">
          {/* Brand Lockup */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0" aria-label="MCKVIE Hackathon 2K27 — home">
            <div className="relative rounded-xl bg-[#F4F6FA] p-1 shadow-xs ring-1 ring-[#0F172A]/10 transition-transform duration-200 group-hover:scale-105">
              <img
                src={ASSETS.mckvieHackathonLogo}
                alt="MCKVIE Hackathon 2K27 logo"
                className="h-8 w-8 sm:h-9 sm:w-9 object-contain"
                loading="eager"
              />
            </div>
            <div className="relative rounded-xl bg-[#F4F6FA] p-1 shadow-xs ring-1 ring-[#0F172A]/10 transition-transform duration-200 group-hover:scale-105">
              <img
                src="/assets/mckvie%20logo.jpg"
                alt="MCKV Institute of Engineering logo"
                className="h-8 w-8 sm:h-9 sm:w-9 object-contain"
                loading="eager"
              />
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span
                className="text-[14.5px] font-extrabold tracking-[-0.03em] text-[#0B0F19] flex items-center gap-1.5"
                style={{ fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" }}
              >
                MCKVIE{' '}
                <span className="bg-gradient-to-r from-[#2563EB] to-[#D97706] bg-clip-text text-transparent">
                  2K27
                </span>
              </span>
              <span className="mt-1 inline-flex items-center gap-1 font-['JetBrains_Mono'] text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#525C6D]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] animate-pulse" aria-hidden="true" />
                AI · HUD // HOWRAH
              </span>
            </div>
          </Link>

          {/* Platinum Glass Navigation Capsule (8 items) */}
          <nav
            className="hidden lg:flex items-center gap-0.5 xl:gap-1 rounded-full border border-[#E2E6EE] bg-[#F3F5F8]/90 p-1 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur-md"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => {
              const active = isLinkActive(link.path);
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={() =>
                    `px-2.5 xl:px-3 py-1.5 rounded-full text-[12px] xl:text-[12.5px] font-medium whitespace-nowrap transition-all duration-200 ${
                      active
                        ? 'bg-[#0F172A] text-white font-semibold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.5)] ring-1 ring-[#2563EB]/30'
                        : 'text-[#525C6D] hover:text-[#0F172A] hover:bg-white'
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              );
            })}
          </nav>

          {/* Action CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/register"
              data-magnetic
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-[12.5px] font-semibold text-white shadow-[0_10px_22px_-8px_rgba(15,23,42,0.5),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2563EB] hover:shadow-[0_14px_28px_-8px_rgba(37,99,235,0.55)]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
              <span>Register</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl border border-[#DCE1EA] bg-white text-[#0F172A] shadow-sm hover:border-[#2563EB]"
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
              aria-controls="mobile-nav"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {isOpen && (
        <nav
          ref={drawerRef}
          id="mobile-nav"
          className="pointer-events-auto lg:hidden mx-auto max-w-[1380px] mt-2.5 pb-4"
          aria-label="Mobile navigation"
          style={{ opacity: 0 }}
        >
          <div className="rounded-2xl border border-[#DCE1EA] bg-white/95 p-3.5 shadow-[0_24px_50px_-14px_rgba(15,23,42,0.2)] grid grid-cols-2 gap-2 backdrop-blur-2xl">
            {navLinks.map((link, i) => {
              const active = isLinkActive(link.path);
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={() =>
                    `px-3.5 py-2.5 rounded-xl font-['JetBrains_Mono'] text-[11px] uppercase tracking-wider transition-colors ${
                      active
                        ? 'bg-[#0F172A] text-white font-semibold shadow-sm'
                        : 'text-[#525C6D] bg-[#F4F6F9] border border-[#E2E6EE] hover:text-[#0F172A]'
                    }`
                  }
                >
                  <span className={active ? 'text-[#38BDF8] mr-1.5 text-[9px]' : 'text-[#2563EB] mr-1.5 text-[9px]'}>
                    0{i + 1}
                  </span>
                  {link.name}
                </NavLink>
              );
            })}
            <Link
              to="/register"
              className="col-span-2 mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-[#2563EB]"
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
