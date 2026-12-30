import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import {
  Mail, Phone, MapPin, Send, CheckCircle, Navigation, Train, Plane,
  Terminal, ArrowUpRight, Copy, Check,
} from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { ASSETS } from '../assets';
import './Contact.css';

gsap.registerPlugin(ScrollTrigger);

const EMAIL = 'nirnoychatterjee2004@gmail.com';
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby-wVVZdrtZKMnyWNMPnJ0TJz2oj3kmK_Sr5oxVScMBATXCf4MXbMzLNsSpP9rU7NN0/exec';
const ADDRESS = 'MCKV Institute of Engineering, 243 G.T. Road (North), Liluah, Howrah, West Bengal 711204';
const TEAM_SIZES = [
  { value: '2', label: '2 Members' },
  { value: '3', label: '3 Members' },
  { value: '4', label: '4 · Standard' },
  { value: 'solo', label: 'Solo / Find a Team' },
];

function useLean(enabled: boolean) {
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 });
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 });
  return {
    style: { x, y },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled || e.pointerType !== 'mouse') return;
      const b = e.currentTarget.getBoundingClientRect();
      x.set((e.clientX - b.left - b.width / 2) * 0.15);
      y.set((e.clientY - b.top - b.height / 2) * 0.25);
    },
    onPointerLeave: () => { x.set(0); y.set(0); },
  };
}

export const Contact: React.FC = () => {
  const reduce = useReducedMotion() ?? false;
  const pageRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', college: '',
    teamSize: '4', track: 'AI, Agents & Intelligent Systems', message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const mailLean = useLean(!reduce);

  const posterX = useSpring(useMotionValue(0), { stiffness: 140, damping: 22 });
  const posterY = useSpring(useMotionValue(0), { stiffness: 140, damping: 22 });
  const rotateX = useTransform(posterY, [-0.5, 0.5], [4, -4]);
  const rotateY = useTransform(posterX, [-0.5, 0.5], [-5, 5]);

  const requiredDone = [formData.name.trim(), formData.email.trim(), formData.phone.trim(), formData.college.trim()]
    .filter(Boolean).length;

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set('.contact-reveal', { opacity: 1, y: 0 });
        return;
      }
      gsap.from('.hero-reveal', {
        y: 22, opacity: 0, duration: 0.78, stagger: 0.075,
        ease: 'power3.out', clearProps: 'transform,opacity',
      });
      if (badgeRef.current) {
        gsap.to(badgeRef.current, { y: -5, duration: 3.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      }
      gsap.set('.contact-reveal', { y: 26, opacity: 0 });
      ScrollTrigger.batch('.contact-reveal', {
        start: 'top 88%', once: true,
        onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', stagger: 0.08, overwrite: true }),
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const handleSpot = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  const fallbackCopy = (value: string) => {
    const probe = document.createElement('textarea');
    probe.value = value;
    document.body.appendChild(probe);
    probe.select();
    try { document.execCommand('copy'); } catch { /* noop */ }
    probe.remove();
  };

  const copy = (value: string, key: string) => {
    try {
      const result = navigator.clipboard?.writeText(value);
      if (result) result.catch(() => fallbackCopy(value));
      else fallbackCopy(value);
    } catch {
      fallbackCopy(value);
    }
    setCopied(key);
    window.setTimeout(() => setCopied((current) => (current === key ? null : current)), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: 'POST',
        body: new URLSearchParams(formData),
      });
      if (!res.ok) throw new Error('Request failed');
      setSubmitted(true);
    } catch {
      alert('Could not send your message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const update = (key: keyof typeof formData, value: string) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  return (
    <div ref={pageRef} className="contact-page pt-28 sm:pt-32 pb-20 sm:pb-24">
      <div className="container-x relative-z px-4 sm:px-6">
        {/* ================= HERO ================= */}
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div>
            <div className="hero-reveal contact-status mb-6">
              <span className="h-2 w-2 rounded-full bg-[#2563EB] animate-pulse" aria-hidden="true" />
              Registration open · 13 March 2027
            </div>
            <h1 className="hero-reveal contact-headline">
              Get in touch<br />
              <span className="contact-gradient-text">&amp; register inquiries</span>
            </h1>
            <p className="hero-reveal mt-6 max-w-xl text-[15px] leading-[1.75] text-[#475569] sm:text-base">
              Queries about team formation, problem statements, travel allowance or sponsorship — the organizing
              secretariat is here to help.
            </p>
            <div className="hero-reveal mt-5 flex flex-wrap items-center gap-4">
              <a href="#inquiry" className="contact-cta contact-cta--primary">
                Send an inquiry <ArrowUpRight className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
              </a>
              <a href="#venue" className="contact-cta contact-cta--ghost">
                Campus &amp; directions
              </a>
            </div>
            <div className="hero-reveal flex flex-wrap gap-2 mt-7">
              <button type="button" className="contact-chip" onClick={() => copy(EMAIL, 'email')}>
                {copied === 'email' ? <Check className="w-3 h-3 text-[#0D9488]" /> : <Mail className="w-3 h-3 text-[#2563EB]" />}
                {copied === 'email' ? 'Copied email' : EMAIL}
              </button>
              <button type="button" className="contact-chip" onClick={() => copy('+91 33 2654 9315 / 17', 'phone')}>
                {copied === 'phone' ? <Check className="w-3 h-3 text-[#0D9488]" /> : <Phone className="w-3 h-3 text-[#D97706]" />}
                {copied === 'phone' ? 'Copied helpline' : '+91 33 2654 9315 / 17'}
              </button>
            </div>
          </div>

          <div
            className="hero-reveal contact-hero__art relative pb-8 sm:pb-0"
            onPointerMove={(e) => {
              if (reduce || e.pointerType !== 'mouse') return;
              const r = e.currentTarget.getBoundingClientRect();
              posterX.set((e.clientX - r.left) / r.width - 0.5);
              posterY.set((e.clientY - r.top) / r.height - 0.5);
            }}
            onPointerLeave={() => { posterX.set(0); posterY.set(0); }}
          >
            <motion.div className="contact-plaque aspect-[4/3]" style={reduce ? undefined : { rotateX, rotateY }}>
              <span className="contact-rivet contact-rivet--tl" aria-hidden="true" />
              <span className="contact-rivet contact-rivet--tr" aria-hidden="true" />
              <span className="contact-rivet contact-rivet--bl" aria-hidden="true" />
              <span className="contact-rivet contact-rivet--br" aria-hidden="true" />
              <img src={ASSETS.mascotMinionSelfie} alt="Hacker mascot taking a selfie with a coffee" className="w-full h-full object-contain p-4" loading="eager" />
            </motion.div>
            <div
              ref={badgeRef}
              onMouseMove={handleSpot}
              className="contact-float-badge group sm:absolute sm:-bottom-6 sm:-left-10 mt-4 sm:mt-0 relative overflow-hidden p-4 sm:p-5 sm:max-w-[230px]"
            >
              <p className="font-['Bricolage_Grotesque'] text-xl sm:text-2xl font-extrabold text-[#2563EB]">Say hello</p>
              <p className="mono-label mt-1">MCKVIE 2K27 secretariat</p>
              <div className="h-px bg-[#E2E6EE] my-3" />
              <p className="text-xs text-[#475569] leading-relaxed">
                13 March 2027 · MCKV Institute of Engineering, Liluah, Howrah
              </p>
            </div>
          </div>
        </div>

        {/* ================= INQUIRY + CAMPUS ================= */}
        <div className="grid lg:grid-cols-12 gap-7 mt-16 sm:mt-20 items-start" id="inquiry">
          <section className="contact-reveal lg:col-span-7 scroll-mt-28" aria-labelledby="inquiry-title">
            <SectionHeading
              index="12"
              label="Comms channel // secretariat"
              title={<>Participant <span>inquiry</span></>}
            />
            <div onMouseMove={handleSpot} className="contact-surface p-6 sm:p-9">
              <div className="relative">
                <div className="flex items-center gap-2 mono-label mono-label--hot mb-2">
                  <Terminal className="w-3.5 h-3.5" /> new_inquiry@mckvie-2k27
                </div>
                <h3 id="inquiry-title" className="font-['Bricolage_Grotesque'] text-lg sm:text-xl font-extrabold text-[#0B0F19] mb-1">
                  Participant inquiry &amp; pre-registration
                </h3>
                <p className="text-xs text-[#475569] mb-4">Our team responds within 24 hours.</p>

                <div className="contact-progress" aria-live="polite">
                  <span className="mono-label !text-[10px]">{requiredDone}/4 required</span>
                  <div className="contact-progress__track">
                    <div className="contact-progress__fill" style={{ width: `${(requiredDone / 4) * 100}%` }} />
                  </div>
                  <span className="mono-label !text-[10px]">{requiredDone === 4 ? 'READY' : 'DETAILS'}</span>
                </div>
                <div className="h-px bg-[#E2E6EE] my-5" />

                {submitted ? (
                  <motion.div
                    className="rounded-2xl border border-[#2563EB]/25 bg-[#F8FAFC] p-8 text-center shadow-inner"
                    initial={reduce ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    <motion.div
                      initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 240, damping: 16 }}
                    >
                      <CheckCircle className="w-7 h-7 text-[#0D9488] mx-auto mb-3" />
                    </motion.div>
                    <h4 className="font-['Bricolage_Grotesque'] text-lg font-extrabold text-[#0B0F19] mb-2">Inquiry received!</h4>
                    <p className="text-sm text-[#475569] mb-6 max-w-md mx-auto">
                      Thank you, <strong className="text-[#0B0F19]">{formData.name}</strong>! Your message has
                      been routed to <strong className="text-[#2563EB]">{EMAIL}</strong> and our technical team
                      will contact you shortly.
                    </p>
                    <button type="button" onClick={() => setSubmitted(false)} className="contact-cta contact-cta--primary">
                      Send another inquiry
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="contact-form space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="field-label" htmlFor="name">Full name / team leader *</label>
                        <input id="name" type="text" required placeholder="e.g. Nirnoy Chatterjee"
                          value={formData.name} onChange={(e) => update('name', e.target.value)} className="field" />
                      </div>
                      <div>
                        <label className="field-label" htmlFor="email">Email address *</label>
                        <input id="email" type="email" required placeholder="e.g. hacker@example.com"
                          value={formData.email} onChange={(e) => update('email', e.target.value)} className="field" />
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="field-label" htmlFor="phone">Contact phone *</label>
                        <input id="phone" type="tel" required placeholder="+91 98765 43210"
                          value={formData.phone} onChange={(e) => update('phone', e.target.value)} className="field" />
                      </div>
                      <div>
                        <label className="field-label" htmlFor="college">College / university *</label>
                        <input id="college" type="text" required placeholder="e.g. MCKV Institute of Engineering"
                          value={formData.college} onChange={(e) => update('college', e.target.value)} className="field" />
                      </div>
                    </div>
                    <div>
                      <span className="field-label block">Team size</span>
                      <div className="contact-sizes" role="group" aria-label="Team size">
                        {TEAM_SIZES.map((size) => (
                          <button key={size.value} type="button" className="contact-size"
                            aria-pressed={formData.teamSize === size.value}
                            onClick={() => update('teamSize', size.value)}>
                            {size.label}
                          </button>
                        ))}
                      </div>
                      <input type="hidden" name="teamSize" value={formData.teamSize} />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="track">Target innovation track</label>
                      <select id="track" value={formData.track}
                        onChange={(e) => update('track', e.target.value)} className="field">
                        <option value="AI, Agents & Intelligent Systems">AI &amp; Intelligent Agents</option>
                        <option value="Web3, Decentralization & FinTech">Web3 &amp; FinTech</option>
                        <option value="HealthTech & Bio-Informatics">HealthTech &amp; Bio-Informatics</option>
                        <option value="Smart Cities & GreenTech">Smart Cities &amp; GreenTech</option>
                        <option value="Next-Gen EdTech & Accessibility">Next-Gen EdTech &amp; Accessibility</option>
                        <option value="Open Innovation & Defense Tech">Open Innovation &amp; Defense</option>
                      </select>
                    </div>
                    <div>
                      <div className="flex items-baseline justify-between gap-2 mb-2">
                        <label className="field-label !mb-0" htmlFor="message">Message or special inquiries</label>
                        <span className="mono-label !text-[10px]">{formData.message.length} chars</span>
                      </div>
                      <textarea id="message" rows={4}
                        placeholder="Tell us about your team's background, project thoughts, or questions you have..."
                        value={formData.message} onChange={(e) => update('message', e.target.value)}
                        className="field resize-none" />
                    </div>
                    <button type="submit" disabled={loading}
                      className="contact-cta contact-cta--primary w-full">
                      {loading ? <span>Transmitting inquiry...</span> : <><Send className="w-4 h-4 text-[#F59E0B]" /> Submit inquiry to committee</>}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>

          <div className="lg:col-span-5 space-y-5">
            <div className="contact-reveal">
              <div className="mono-label mono-label--hot mb-3">// campus contact node</div>
              <div className="contact-surface contact-surface--hover p-6" onMouseMove={handleSpot}>
                <div className="relative space-y-5">
                  <div className="flex gap-3">
                    <span className="w-9 h-9 rounded-lg border border-blue-200/80 bg-[#EFF6FF] flex items-center justify-center text-[#2563EB] shrink-0 shadow-xs"><MapPin className="w-4 h-4" /></span>
                    <div className="min-w-0 flex-1">
                      <span className="mono-label block">Campus address</span>
                      <p className="text-sm font-semibold text-[#0B0F19] mt-0.5">MCKV Institute of Engineering</p>
                      <p className="text-xs text-[#475569] mt-0.5">243 G.T. Road (North), Liluah, Howrah, West Bengal 711204</p>
                      <button type="button" className="contact-copy" data-copied={copied === 'address'} onClick={() => copy(ADDRESS, 'address')}>
                        {copied === 'address' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copied === 'address' ? 'Copied address' : 'Copy address'}
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-9 h-9 rounded-lg border border-amber-200/80 bg-[#FFFBEB] flex items-center justify-center text-[#D97706] shrink-0 shadow-xs"><Mail className="w-4 h-4" /></span>
                    <div className="min-w-0 flex-1">
                      <span className="mono-label block">Official inquiries</span>
                      <a href={`mailto:${EMAIL}`} className="text-[#2563EB] font-medium text-xs hover:underline break-all mt-0.5 block">{EMAIL}</a>
                      <button type="button" className="contact-copy" data-copied={copied === 'email2'} onClick={() => copy(EMAIL, 'email2')}>
                        {copied === 'email2' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copied === 'email2' ? 'Copied email' : 'Copy email'}
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-9 h-9 rounded-lg border border-teal-200/80 bg-[#F0FDFA] flex items-center justify-center text-[#0D9488] shrink-0 shadow-xs"><Phone className="w-4 h-4" /></span>
                    <div>
                      <span className="mono-label block">Helpline</span>
                      <p className="text-sm font-semibold text-[#0B0F19] mt-0.5">+91 33 2654 9315 / 17</p>
                      <p className="text-[11px] text-[#475569]">Mon – Sat: 9:00 AM – 6:00 PM IST</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="contact-reveal">
              <div className="mono-label text-[#D97706] font-semibold mb-3">// quick channels</div>
              <div className="contact-surface p-5 flex flex-wrap gap-2">
                <Link to="/schedule" className="contact-chip">Schedule <ArrowUpRight className="w-3 h-3 text-[#2563EB]" /></Link>
                <Link to="/events" className="contact-chip">Events <ArrowUpRight className="w-3 h-3 text-[#D97706]" /></Link>
                <Link to="/sponsors" className="contact-chip">Sponsorship <ArrowUpRight className="w-3 h-3 text-[#0D9488]" /></Link>
              </div>
            </div>
          </div>
        </div>

        {/* ================= VENUE ================= */}
        <section id="venue" className="mt-16 sm:mt-20 scroll-mt-24" aria-labelledby="venue-title">
          <SectionHeading index="13" label="Venue // how to reach" title={<>Find the <span>campus</span></>} center />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="contact-reveal contact-surface contact-surface--hover p-6">
              <Train className="w-5 h-5 text-[#2563EB] mb-4" />
              <p className="mono-label text-[#2563EB] font-semibold mb-2">By train</p>
              <p className="text-xs text-[#475569] leading-relaxed">Liluah station is 5 minutes away; Howrah Junction is 6 km (~20 min by cab/auto).</p>
            </div>
            <div className="contact-reveal contact-surface contact-surface--hover p-6">
              <Plane className="w-5 h-5 text-[#D97706] mb-4" />
              <p className="mono-label text-[#D97706] font-semibold mb-2">By air</p>
              <p className="text-xs text-[#475569] leading-relaxed">Netaji Subhash Chandra Bose International Airport (CCU) is ~18 km via Belghoria Expressway.</p>
            </div>
            <div className="contact-reveal contact-surface contact-surface--hover p-6">
              <Navigation className="w-5 h-5 text-[#0D9488] mb-4" />
              <p className="mono-label text-[#0D9488] font-semibold mb-2">Landmark</p>
              <p className="text-xs text-[#475569] leading-relaxed">Directly on Grand Trunk Road, opposite Liluah Railway colony.</p>
            </div>
          </div>
        </section>

        {/* ================= FINALE ================= */}
        <section className="contact-reveal contact-finale p-8 sm:p-12 mt-16 sm:mt-20 text-center" aria-labelledby="contact-finale-title">
          <h2 id="contact-finale-title" className="font-['Bricolage_Grotesque'] text-2xl sm:text-4xl font-extrabold tracking-tight">
            Still have a question?
          </h2>
          <p className="text-sm text-[#CBD5E1] max-w-xl mx-auto mt-4 leading-6">
            Reach the organizing secretariat directly — we&apos;re here to help you get to the build floor.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <motion.a href={`mailto:${EMAIL}`} className="contact-finale__button" {...mailLean}>
              <Mail className="w-4 h-4 text-[#2563EB]" /> Email the committee
            </motion.a>
            <Link to="/sponsors" className="contact-finale__button contact-finale__button--ghost">
              Partner with us <ArrowUpRight className="w-4 h-4 text-[#F59E0B]" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Contact;
