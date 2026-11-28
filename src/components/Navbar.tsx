import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, Terminal, Sparkles, ExternalLink, ArrowRight } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Schedule', path: '/schedule' },
    { name: 'Events', path: '/events' },
    { name: 'Teams', path: '/teams' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Sponsors', path: '/sponsors' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0D0E12]/95 backdrop-blur-md border-b border-[#141C2B] shadow-lg shadow-black/60 py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#F7A81B] via-[#FFAE33] to-[#1B75BC] p-[1.5px] shadow-lg shadow-[#F7A81B]/20 group-hover:shadow-[#F7A81B]/40 transition-shadow">
              <div className="w-full h-full bg-[#0D0E12] rounded-[10px] flex items-center justify-center">
                <Terminal className="w-5 h-5 text-[#F7A81B] group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-black tracking-wider text-[#F4F6F9] flex items-center gap-1.5">
                MCKVIE <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F7A81B] via-[#FFAE33] to-[#1B75BC]">HACKATHON</span>
                <span className="text-[10px] bg-[#F7A81B]/10 text-[#F7A81B] border border-[#F7A81B]/40 px-1.5 py-0.5 rounded font-mono font-bold">2027</span>
              </span>
              <span className="text-[10px] text-[#6E7785] font-mono tracking-tight -mt-0.5">MCKV Institute of Engineering</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-1.5 bg-[#141C2B]/80 border border-[#6E7785]/25 rounded-full px-4 py-1.5 backdrop-blur-md">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-full text-xs lg:text-sm font-medium transition-all ${
                    isActive
                      ? 'text-[#F7A81B] bg-[#F7A81B]/15 border border-[#F7A81B]/40 font-semibold shadow-sm'
                      : 'text-[#6E7785] hover:text-[#F4F6F9] hover:bg-[#141C2B]'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </nav>

          {/* Action CTAs */}
          <div className="hidden lg:flex items-center gap-3">
            <a
              href="https://github.com/Nirnoy12/MCKVIE-HACKATHON-2027"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl text-[#6E7785] hover:text-[#F4F6F9] hover:bg-[#141C2B] transition-colors border border-transparent hover:border-[#6E7785]/30"
              title="GitHub Repository"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#F7A81B] via-[#FFAE33] to-[#1B75BC] text-[#0D0E12] shadow-md shadow-[#F7A81B]/20 hover:shadow-[#F7A81B]/40 hover:scale-[1.02] active:scale-95 transition-all gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 fill-[#0D0E12]" />
              <span>Register Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-xl bg-[#141C2B] border border-[#6E7785]/30 text-[#6E7785] hover:text-[#F4F6F9] focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {isOpen ? <X className="w-6 h-6 text-[#F7A81B]" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden bg-[#0D0E12] border-b border-[#141C2B] px-4 pt-4 pb-6 mt-3 shadow-2xl animate-in slide-in-from-top duration-200">
          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F7A81B]/15 text-[#F7A81B] border border-[#F7A81B]/40'
                      : 'text-[#6E7785] hover:text-[#F4F6F9] hover:bg-[#141C2B]'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
            <div className="pt-4 border-t border-[#141C2B] flex flex-col gap-2">
              <Link
                to="/contact"
                className="w-full text-center py-2.5 px-4 rounded-xl text-sm font-bold bg-[#F7A81B] text-[#0D0E12] shadow-lg shadow-[#F7A81B]/25 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 fill-[#0D0E12]" />
                <span>Register for 2027</span>
              </Link>
              <a
                href="https://github.com/Nirnoy12/MCKVIE-HACKATHON-2027"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full text-center py-2 px-4 rounded-xl text-xs font-medium text-[#6E7785] hover:text-[#F4F6F9] bg-[#141C2B] border border-[#6E7785]/30 flex items-center justify-center gap-1.5"
              >
                <span>View on GitHub</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
