import React from 'react';
import { Link } from 'react-router-dom';
import { Terminal, MapPin, Mail, Phone, Heart, Github, Linkedin, Twitter, ArrowUpRight } from 'lucide-react';
import { HACKATHON_CONFIG } from '../data/mockData';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#030509] border-t border-slate-900 text-slate-400 pt-16 pb-12 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-48 bg-gradient-to-t from-cyan-950/20 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800/80">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 p-[1px]">
                <div className="w-full h-full bg-[#070A13] rounded-[11px] flex items-center justify-center">
                  <Terminal className="w-5 h-5 text-cyan-400" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-black tracking-wider text-white">
                  MCKVIE <span className="text-cyan-400">HACKATHON 2027</span>
                </span>
                <span className="text-xs text-slate-400">MCKV Institute of Engineering</span>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Empowering the next generation of engineers, coders, and innovators. 36 hours of non-stop creativity, deep tech, and groundbreaking digital solutions.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://github.com/Nirnoy12/MCKVIE-HACKATHON-2027"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-cyan-500/50 transition-colors"
                aria-label="GitHub Repository"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-cyan-500/50 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-cyan-500/50 transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase font-mono">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/schedule" className="hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                  Schedule & Timeline
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                  Workshops & Events
                </Link>
              </li>
              <li>
                <Link to="/teams" className="hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                  Organizers & Mentors
                </Link>
              </li>
              <li>
                <Link to="/sponsors" className="hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                  Our Sponsors
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                  Photo Gallery
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-4">
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase font-mono">Resources</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="/#tracks" className="hover:text-cyan-400 transition-colors">
                  Hackathon Tracks
                </a>
              </li>
              <li>
                <a href="/#prizes" className="hover:text-cyan-400 transition-colors">
                  Prizes & Grants
                </a>
              </li>
              <li>
                <Link to="/sponsors#tiers" className="hover:text-cyan-400 transition-colors">
                  Sponsorship Packages
                </Link>
              </li>
              <li>
                <a href="/#faq" className="hover:text-cyan-400 transition-colors">
                  Rules & FAQ
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Nirnoy12/MCKVIE-HACKATHON-2027"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-cyan-400 transition-colors flex items-center gap-1"
                >
                  Codebase on GitHub
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* Venue & Contact */}
          <div className="space-y-4">
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase font-mono">Campus Venue</h4>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-1" />
                <span className="text-xs leading-relaxed">{HACKATHON_CONFIG.venue}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                <a href="mailto:nirnoychatterjee2004@gmail.com" className="text-xs hover:text-cyan-400 transition-colors">
                  nirnoychatterjee2004@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                <span className="text-xs">+91 33 2654 9315 / 17</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© 2027 MCKVIE Hackathon. MCKV Institute of Engineering. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Designed & Developed with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for builders at MCKVIE
          </p>
        </div>
      </div>
    </footer>
  );
};
