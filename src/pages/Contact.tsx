import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Copy,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { ASSETS } from '../assets';
import './Contact.css';

const EXTERNAL_LINK_PROPS = { target: '_blank', rel: 'noopener noreferrer' } as const;
const MOTION_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Real submission endpoint from the existing contact form. */
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby-wVVZdrtZKMnyWNMPnJ0TJz2oj3kmK_Sr5oxVScMBATXCf4MXbMzLNsSpP9rU7NN0/exec';

const CONTACT_META = {
  responseTime: 'Response within 24 hours',
  officeHours: 'Mon – Sat · 9:00 AM – 6:00 PM IST',
  campusLabel: 'Campus Beacon',
  campusAddress: 'MCKV Institute of Engineering, 243 G.T. Road (North), Liluah, Howrah, West Bengal - 711204',
  mapsUrl: 'https://maps.google.com/maps?q=MCKV+Institute+of+Engineering,+243+G.T.+Road+(North),+Liluah,+Howrah&ll=22.619495,88.3482356&z=16&output=embed',
  mapsPageUrl: 'https://maps.google.com/?q=MCKV+Institute+of+Engineering,+Liluah,+Howrah',
  collegeWebsiteUrl: 'https://mckvie.edu.in/',
  helpline: '+91 33 2654 9315 / 17',
};

const SITE_CONFIG = {
  contactEmail: 'gdgoc@mckvie.edu.in',
  sponsorEmail: 'nirnoychatterjee2004@gmail.com',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Nirnoy12/MCKVIE-HACKATHON-2027' },
    { label: 'LinkedIn', href: 'https://linkedin.com' },
    { label: 'X / Twitter', href: 'https://twitter.com' },
  ],
};

const SPONSOR_FORM_URL = 'https://forms.gle/REPLACE_WITH_ACTUAL_FORM_LINK';

const INQUIRY_TOPICS = [
  'Participant / Team Registration',
  'Sponsorship & Partnerships',
  'Travel & Stay',
  'Mentor / Judge Interest',
  'Press & Media',
  'General Query',
];

interface CoordinatorContact {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
}

/** Verified organising contacts from the sponsorship proposal. */
const COORDINATOR_CONTACTS: CoordinatorContact[] = [
  { id: 'debayan', name: 'Debayan Ghosh', role: 'Official Desk · Sponsorship & Partnerships', email: SITE_CONFIG.contactEmail, phone: '+91 6291 873010' },
  { id: 'indrajit', name: 'Indrajit Biswas', role: 'Event Coordination', email: SITE_CONFIG.contactEmail, phone: '+91 8617204007' },
  { id: 'prasun', name: 'Prasun Kumar Ghosh', role: 'Participant Support', email: SITE_CONFIG.contactEmail, phone: '+91 8327644478' },
  { id: 'ankush', name: 'Ankush Raj Saha', role: 'Technical & Logistics', email: SITE_CONFIG.sponsorEmail, phone: '+91 7003897566' },
];

const [officialDesk, ...festCoordinators] = COORDINATOR_CONTACTS;

const getWhatsAppHref = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '')}`;

function ContactChannels({ contact }: { contact: CoordinatorContact }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium text-ink">
      <a
        href={`mailto:${contact.email}`}
        className="inline-flex items-center gap-1.5 transition-colors hover:text-[#2563EB]"
      >
        <Mail className="h-4 w-4 text-[#2563EB]" />
        {contact.email}
      </a>
      {contact.phone && (
        <span className="inline-flex items-center gap-1.5">
          <a
            href={getWhatsAppHref(contact.phone)}
            {...EXTERNAL_LINK_PROPS}
            aria-label={`Chat with ${contact.name} on WhatsApp`}
            title="WhatsApp"
            className="inline-flex items-center text-[#2563EB] transition-colors hover:text-ink"
          >
            <MessageCircle className="h-4 w-4" />
          </a>
          <a
            href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
            className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-[#2563EB]"
          >
            <Phone className="h-4 w-4 text-[#2563EB]" />
            {contact.phone}
          </a>
        </span>
      )}
    </div>
  );
}

/** Horizon-line chapter intro matching the MotionSystem RouteIntro variant. */
function RouteIntro({ chapterCode, label }: { chapterCode: string; label: string }) {
  return (
    <div className="relative z-10 border-b border-[#0B0F19]/15">
      <div className="mx-auto flex max-w-[1360px] items-center gap-3 px-4 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-ink-muted sm:px-6 lg:px-10">
        <span className="h-px w-8 bg-[#2563EB]" />
        <span className="text-[#2563EB]">{chapterCode}</span>
        <span>{label}</span>
      </div>
    </div>
  );
}

/** Pill button matching the shared UI Button variant="primary". */
function Button({ href, external, children }: { href: string; external?: boolean; children: React.ReactNode }) {
  return (
    <a
      href={href}
      {...(external ? EXTERNAL_LINK_PROPS : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#0B0F19] bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#D97706] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#FFFFFF] shadow-[4px_4px_0_#0B0F19] transition-transform hover:-translate-y-0.5"
    >
      {children}
    </a>
  );
}

export const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<string>(INQUIRY_TOPICS[0]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyMainEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.contactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors: { name?: string; email?: string; message?: string } = {};
    if (name.trim().length < 2) nextErrors.name = 'Please enter at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      nextErrors.message =
        'Please add at least 10 characters so our coordinators can reply clearly.';
    }

    setErrors(nextErrors);
    setSubmitError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: 'POST',
        body: new URLSearchParams({
          name: name.trim(),
          email: email.trim(),
          topic,
          message: message.trim(),
        }),
      });
      if (!res.ok) throw new Error('Request failed');
      setSubmitted(true);
    } catch {
      setSubmitError(
        `Could not send your message right now. Please email ${SITE_CONFIG.contactEmail}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-x-clip bg-bg text-ink">
      {/* Warm Halos & Concentric Acoustic Rings */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 top-1/3 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-75 blur-[130px]"
          style={{ background: 'radial-gradient(circle, rgba(37, 99, 235, 0.20), transparent 70%)' }}
        />
        <div
          className="absolute -left-24 top-1/4 h-[420px] w-[420px] rounded-full opacity-75 blur-[110px]"
          style={{ background: 'radial-gradient(circle, rgba(99, 102, 241, 0.20), transparent 72%)' }}
        />
        <div
          className="absolute -right-24 bottom-1/4 h-[420px] w-[420px] rounded-full opacity-80 blur-[110px]"
          style={{ background: 'radial-gradient(circle, rgba(245, 158, 11, 0.24), transparent 72%)' }}
        />
        <div className="absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink/[0.08] lg:h-[780px] lg:w-[780px]" />
        <div className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/[0.15] lg:h-[560px] lg:w-[560px]" />
      </div>

      <RouteIntro variant="horizon-line" chapterCode="07" label="Dispatch Desk" />

      <section className="relative z-10 mx-auto max-w-[1360px] px-4 pb-16 pt-24 sm:px-6 sm:pt-28 lg:px-10">
        <div className="flex flex-col items-center border-b border-[#0B0F19]/15 pb-8 text-center lg:items-start lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#0B0F19] bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#D97706] px-4 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFFFFF] shadow-[3px_3px_0_#0B0F19]">
            {CONTACT_META.responseTime}
          </span>
          <h1
            className="mt-4 font-display font-extrabold uppercase leading-[0.88] tracking-[-0.04em] text-ink"
            style={{ fontSize: 'clamp(2.8rem, 6vw, 5.2rem)' }}
          >
            Contact Us.
          </h1>
          <p className="mt-3 max-w-2xl text-sm font-medium leading-relaxed text-ink-muted sm:text-base">
            Direct correspondence for event participation, brand partnerships, stage logistics, or press passes.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          {/* Correspondence Form & Campus Beacon */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="rounded-3xl border-2 border-[#0B0F19] bg-surface p-6 shadow-[6px_6px_0_#0B0F19] sm:p-10">
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45, ease: MOTION_EASE }}
                  className="relative flex min-h-[340px] flex-col items-center justify-center text-center"
                >
                  <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-dashed border-[#2563EB] bg-[#2563EB]/10">
                    <CheckCircle2 className="h-10 w-10 text-[#2563EB]" aria-hidden="true" />
                    <span className="absolute -bottom-3 rounded-full border border-[#0B0F19] bg-[#0F172A] px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#F59E0B]">
                      DISPATCHED
                    </span>
                  </div>
                  <h2 className="mt-6 font-display text-3xl font-bold text-ink">
                    Dispatch Received, {name}.
                  </h2>
                  <p className="mt-2 max-w-md text-sm text-ink-muted">
                    Your note regarding <strong className="text-ink">{topic}</strong> has been sent, and our
                    coordinators will reply to <strong className="text-ink">{email}</strong>.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Button href={SPONSOR_FORM_URL} external>
                      Become a Sponsor Form
                    </Button>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setMessage('');
                      }}
                      className="rounded-full border-2 border-[#0B0F19] bg-bg px-5 py-2.5 text-xs font-semibold text-ink hover:bg-[#0F172A] hover:text-[#FFFFFF]"
                    >
                      Send Another Note
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6" data-cursor="hide">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#2563EB]">
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aditi Sen / Brand Team"
                        className="mt-2 w-full border-b-2 border-[#0B0F19]/30 bg-transparent py-2.5 text-base font-medium text-ink placeholder:text-ink-subtle focus:border-[#2563EB] focus:outline-none"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs font-medium text-[#2563EB]">{errors.name}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="block font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#2563EB]">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="partnerships@company.com"
                        className="mt-2 w-full border-b-2 border-[#0B0F19]/30 bg-transparent py-2.5 text-base font-medium text-ink placeholder:text-ink-subtle focus:border-[#2563EB] focus:outline-none"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs font-medium text-[#2563EB]">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-topic" className="block font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#2563EB]">
                      Inquiry Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="mt-2 w-full border-b-2 border-[#0B0F19]/30 bg-surface px-2 py-2.5 text-base font-medium text-ink focus:border-[#2563EB] focus:outline-none"
                    >
                      {INQUIRY_TOPICS.map((t) => (
                        <option key={t} value={t} className="bg-surface text-ink">{t}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#2563EB]">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your brand activation goals, visiting team size, or question…"
                      className="mt-2 w-full resize-none border-b-2 border-[#0B0F19]/30 bg-transparent py-2.5 text-base font-medium text-ink placeholder:text-ink-subtle/70 focus:border-[#2563EB] focus:outline-none"
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs font-medium text-[#2563EB]">{errors.message}</p>
                    )}
                  </div>

                  {submitError && (
                    <p role="alert" className="rounded-xl border border-[#2563EB]/40 bg-[#2563EB]/10 px-4 py-3 text-xs font-semibold text-[#2563EB]">
                      {submitError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-4 pt-2 sm:justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                      <Clock className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                      {CONTACT_META.officeHours}
                    </span>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-full border-2 border-[#0B0F19] bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#D97706] px-7 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#FFFFFF] shadow-[4px_4px_0_#0B0F19] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      {submitting ? 'Sending...' : 'Send Dispatch'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Campus Address & Google Maps Espresso Card */}
            <div className="relative flex flex-1 flex-col justify-between gap-5 overflow-hidden rounded-3xl border-2 border-[#0B0F19] bg-[#0F172A] p-6 text-[#FFFFFF] shadow-[8px_8px_0_#2563EB]">
              <img
                src={ASSETS.cyberpunkMinionCityscape}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/70 to-transparent"
              />
              <div className="relative z-10 space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0B0F19]">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {CONTACT_META.campusLabel}
                </span>
                <p className="pt-1 text-sm leading-relaxed text-[#FFFFFF]/90">
                  {CONTACT_META.campusAddress}
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={CONTACT_META.mapsPageUrl}
                    {...EXTERNAL_LINK_PROPS}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#D97706] px-4 py-2 text-xs font-bold text-[#FFFFFF] transition-transform hover:scale-[1.03]"
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Open Campus on Google Maps
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={CONTACT_META.collegeWebsiteUrl}
                    {...EXTERNAL_LINK_PROPS}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#FFFFFF]/30 bg-[#0F172A]/75 px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    College Website
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {SITE_CONFIG.socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      {...EXTERNAL_LINK_PROPS}
                      className="rounded-full border border-[#FFFFFF]/25 px-3 py-1 text-xs text-[#FFFFFF]/85 hover:border-[#F59E0B] hover:text-[#F59E0B]"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>

              <div className="relative z-10 min-h-[240px] w-full flex-1 overflow-hidden rounded-2xl border border-[#FFFFFF]/20 bg-[#0B0F19] shadow-inner">
                <iframe
                  title="MCKV Institute of Engineering Campus Map"
                  src={CONTACT_META.mapsUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full min-h-[240px] w-full border-0"
                  allowFullScreen
                />
              </div>
            </div>
          </div>

          {/* Direct Coordinator Desk */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="rounded-3xl border-2 border-[#0B0F19] bg-surface p-6 shadow-[4px_4px_0_#0B0F19]">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#2563EB]">
                {officialDesk.role}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-ink">
                {officialDesk.name}
              </h2>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`mailto:${officialDesk.email}`}
                  className="inline-flex min-w-0 items-center gap-1.5 break-all text-sm font-semibold text-ink transition-colors hover:text-[#2563EB]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                  <span>{officialDesk.email}</span>
                </a>
                <button
                  type="button"
                  onClick={() => void copyMainEmail()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 border-[#0B0F19] bg-bg px-3.5 py-1.5 text-xs font-bold text-ink shadow-[2px_2px_0_#0B0F19] transition-colors hover:bg-[#0F172A] hover:text-[#F59E0B]"
                >
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="rounded-3xl border-2 border-[#0B0F19] bg-surface p-6 shadow-[5px_5px_0_#0B0F19]">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#2563EB]">
                Helpline
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm font-medium">
                <a
                  href={`tel:${CONTACT_META.helpline.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-[#2563EB]"
                >
                  <Phone className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  {CONTACT_META.helpline}
                </a>
                <span className="font-mono text-[10px] text-ink-muted">{CONTACT_META.officeHours}</span>
              </div>
            </div>

            <div className="flex flex-1 flex-col rounded-3xl border-2 border-[#0B0F19] bg-surface p-6 shadow-[5px_5px_0_#0B0F19]">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#2563EB]">
                Direct Contacts
              </p>
              <div className="mt-4 flex flex-1 flex-col divide-y divide-[#0B0F19]/12">
                {festCoordinators.map((lead) => (
                  <div key={lead.id} className="flex flex-1 flex-col justify-center py-5">
                    <h3 className="font-display text-xl font-bold text-ink">{lead.name}</h3>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted mt-0.5">{lead.role}</p>
                    <div className="mt-2.5">
                      <ContactChannels contact={lead} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
