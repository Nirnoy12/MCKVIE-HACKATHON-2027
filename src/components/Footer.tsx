import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Github, Linkedin, Twitter, ArrowUpRight } from 'lucide-react';
import { ASSETS } from '../assets';
import { HACKATHON_CONFIG } from '../data/mockData';

const REPO_URL = 'https://github.com/Nirnoy12/MCKVIE-HACKATHON-2027';
const EMAIL = 'nirnoychatterjee2004@gmail.com';

const quickLinks = [
  { name: 'Home', path: '/' },
  { name: 'Schedule', path: '/schedule' },
  { name: 'Events', path: '/events' },
  { name: 'Teams', path: '/teams' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Sponsors', path: '/sponsors' },
  { name: 'Contact', path: '/contact' },
];

export const Footer: React.FC = () => (
  <footer className="relative border-t border-[#D9C5AD] bg-[#EDE2D1] overflow-hidden">
    <div className="container-x relative-z pt-16 pb-8">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-12 gap-10 lg:gap-6 pb-12 border-b border-[#D9C5AD]">
        {/* Brand */}
        <div className="col-span-2 md:col-span-4 lg:col-span-4">
          <Link to="/" className="flex items-center gap-3" aria-label="MCKVIE Hackathon 2K27 — home">
            <img src={ASSETS.mckvieHackathonLogo} alt="MCKVIE Hackathon 2K27 logo" className="h-16 w-16 object-contain" loading="lazy" />
            <div>
              <span className="display text-sm text-[#514239] block">MCKVIE <span>2K27</span></span>
              <span className="mono-label mt-1 block">Innovate // Build // Transform</span>
            </div>
          </Link>
          <p className="lead text-xs mt-5 max-w-sm">
            East India's premier 36-hour national-level student hackathon, hosted by the Department of Computer Science & Engineering, MCKV Institute of Engineering.
          </p>
          <div className="flex items-center gap-2 mt-5">
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="GitHub repository"><Github className="w-4 h-4" /></a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="LinkedIn"><Linkedin className="w-4 h-4" /></a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="Twitter"><Twitter className="w-4 h-4" /></a>
          </div>
        </div>

        {/* Quick links */}
        <div className="lg:col-span-2">
          <h3 className="mono-label mono-label--hot mb-5">// Quick links</h3>
          <ul className="space-y-3">
            {quickLinks.map((l) => (
              <li key={l.path}>
                <Link to={l.path} className="text-xs text-[#827367] hover:text-[#B76549] transition-colors flex items-center gap-1.5">
                  <span className="text-[#B76549]/50">›</span>{l.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Resources */}
        <div className="lg:col-span-2">
          <h3 className="mono-label mono-label--hot mb-5">// Resources</h3>
          <ul className="space-y-3 text-xs">
            <li><Link to="/" className="text-[#827367] hover:text-[#B76549] transition-colors">Hackathon tracks</Link></li>
            <li><Link to="/" className="text-[#827367] hover:text-[#B76549] transition-colors">Prizes & grants</Link></li>
            <li><Link to="/sponsors" className="text-[#827367] hover:text-[#B76549] transition-colors">Sponsorship packages</Link></li>
            <li><Link to="/schedule" className="text-[#827367] hover:text-[#B76549] transition-colors">Rules & schedule</Link></li>
            <li>
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="text-[#827367] hover:text-[#B76549] transition-colors inline-flex items-center gap-1">
                Codebase <ArrowUpRight className="w-3 h-3" />
              </a>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div className="col-span-2 md:col-span-2 lg:col-span-4">
          <h3 className="mono-label mono-label--hot mb-5">// Campus node</h3>
          <div className="space-y-4 text-xs">
            <div className="flex gap-3">
              <MapPin className="w-4 h-4 text-[#B76549] shrink-0 mt-0.5" />
              <span className="text-[#827367] leading-relaxed">{HACKATHON_CONFIG.venue}</span>
            </div>
            <div className="flex gap-3">
              <Mail className="w-4 h-4 text-[#B76549] shrink-0" />
              <a href={`mailto:${EMAIL}`} className="text-[#827367] hover:text-[#B76549] transition-colors break-all">{EMAIL}</a>
            </div>
            <div className="flex gap-3">
              <Phone className="w-4 h-4 text-[#B76549] shrink-0" />
              <span className="text-[#827367]">+91 33 2654 9315 / 17</span>
            </div>
          </div>
          <Link to="/contact" className="btn btn--ghost mt-6 !py-2 !px-4">Contact secretariat</Link>
        </div>
      </div>

      <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] font-['JetBrains_Mono'] uppercase tracking-[0.12em] text-[#827367]">
        <p>© 2027 MCKVIE Hackathon // MCKV Institute of Engineering</p>
        <p>Status: <span className="text-[#B76549]">Systems online</span> // Built for builders</p>
      </div>
    </div>
  </footer>
);

export default Footer;
