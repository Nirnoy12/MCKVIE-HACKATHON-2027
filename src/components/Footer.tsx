import React from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Globe,
  Github,
  Linkedin,
  Twitter,
  ArrowUpRight,
} from 'lucide-react';
import { HACKATHON_CONFIG } from '../data/mockData';

const REPO_URL = 'https://github.com/Nirnoy12/MCKVIE-HACKATHON-2027';
const EMAIL = 'nirnoychatterjee2004@gmail.com';
const PHONE = '+91 33 2654 9315 / 17';
const COLLEGE_URL = 'https://mckvie.edu.in';
const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  HACKATHON_CONFIG.venue,
)}`;

const linkGroups = [
  {
    title: 'Explore',
    links: [
      { name: 'About', path: '/about' },
      { name: 'Problems', path: '/problems' },
      { name: 'Schedule', path: '/schedule' },
      { name: 'Sponsors', path: '/sponsors' },
    ],
  },
  {
    title: 'Discover',
    links: [
      { name: 'Home', path: '/' },
      { name: 'Teams', path: '/teams' },
      { name: 'Gallery', path: '/gallery' },
      { name: 'Contact', path: '/contact' },
    ],
  },
];

const contacts = [
  { icon: Mail, label: EMAIL, href: `mailto:${EMAIL}` },
  { icon: Phone, label: PHONE, href: 'tel:+913326549315' },
];

// TODO: replace the LinkedIn and Twitter URLs with the event's own pages.
const socials = [
  { icon: Github, label: 'GitHub', href: REPO_URL },
  { icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' },
  { icon: Twitter, label: 'Twitter', href: 'https://twitter.com' },
];

const iconCircle =
  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#CBD5E1] bg-white transition-colors';

const focusRing =
  'rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]';

const eyebrow =
  "mb-3 font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#2563EB]";

const display = { fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" };

export const Footer: React.FC = () => (
  <footer
    className="relative z-[35] overflow-hidden border-t border-[#CBD5E1] bg-[#F4F6FA] text-[#0B0F19]"
    style={{ fontFamily: "'DM Sans', 'Space Grotesk', sans-serif" }}
  >
    <div className="h-[3px] w-full bg-gradient-to-r from-[#2563EB] via-[#6366F1] to-[#F59E0B]" />

    {/* One soft glow for depth */}
    <div
      className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.10),transparent_60%)]"
      aria-hidden="true"
    />

    <div className="container-x relative pt-7 pb-4">
      <div className="grid grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-12">
        {/* Brand, venue and primary action */}
        <div className="col-span-2 lg:col-span-4">
          <Link
            to="/"
            className={`inline-block text-2xl font-extrabold tracking-tight ${focusRing}`}
            style={display}
          >
            MCKVIE <span className="text-[#2563EB]">2K27</span>
          </Link>

          <p className="mt-2 max-w-sm text-xs leading-5 text-[#475569]">
            East India&apos;s collegiate hackathon focused on applied AI and emerging systems
            engineering, hosted by the Department of CSE.
          </p>

          <div className="mt-3 max-w-sm border-t border-[#CBD5E1] pt-3">
            <p className="text-xs font-bold">36-Hour Hackathon · Next-Gen AI Edition</p>
            <p className="mt-0.5 text-xs text-[#475569]">{HACKATHON_CONFIG.venue}</p>

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-['JetBrains_Mono'] text-[10px] font-medium uppercase tracking-[0.12em] text-[#B45309]">
              {[
                { icon: MapPin, label: 'Google Maps', href: MAPS_URL },
                { icon: Globe, label: 'mckvie.edu.in', href: COLLEGE_URL },
              ].map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 underline-offset-4 hover:underline ${focusRing}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>

          <Link
            to="/register"
            className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            Register Team
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Navigation */}
        {linkGroups.map((group) => (
          <nav key={group.title} aria-label={group.title} className="lg:col-span-2">
            <h3 className={eyebrow}>{group.title}</h3>
            <ul className="space-y-2">
              {group.links.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className={`text-xs font-bold uppercase tracking-[0.06em] text-[#1E293B] transition-colors hover:text-[#2563EB] ${focusRing}`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        {/* Contact and social */}
        <div className="col-span-2 lg:col-span-4">
          <h3 className={eyebrow}>Connect</h3>
          <ul className="space-y-2">
            {contacts.map(({ icon: Icon, label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  className={`group flex items-center gap-2.5 text-xs text-[#334155] hover:text-[#2563EB] ${focusRing}`}
                >
                  <span className={`${iconCircle} group-hover:border-[#2563EB]`}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 break-all">{label}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex gap-2">
            {socials.map(({ icon: Icon, label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className={`${iconCircle} text-[#334155] hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]`}
              >
                <Icon className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-5 border-t border-[#CBD5E1] pt-3 text-center font-['JetBrains_Mono'] text-[10px] uppercase leading-5 tracking-[0.14em] text-[#475569]">
        © 2027 MCKVIE Hackathon · MCKV Institute of Engineering. All rights reserved.
      </p>
    </div>
  </footer>
);

export default Footer;