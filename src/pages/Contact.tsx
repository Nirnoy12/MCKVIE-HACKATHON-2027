import React, { useState } from 'react';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Send, 
  CheckCircle, 
  MessageSquare, 
  HelpCircle, 
  ExternalLink,
  Navigation,
  Train,
  Plane
} from 'lucide-react';
import { HACKATHON_CONFIG } from '../data/mockData';

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    college: '',
    teamSize: '4',
    track: 'AI, Agents & Intelligent Systems',
    message: ''
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 900);
  };

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-14">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold mb-4">
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Connect with the Organizing Secretariat</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight mb-4">
          Get in Touch & Register Inquiries
        </h1>
        <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
          Have queries regarding team formation, problem statements, travel allowance, or sponsorship opportunities? We are here to support your journey.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Form Column */}
        <div className="lg:col-span-7">
          <div className="p-8 sm:p-10 rounded-3xl bg-slate-900/60 border border-slate-800/90 shadow-xl backdrop-blur-sm relative">
            <h2 className="text-2xl font-bold text-white mb-2">Participant Inquiry & Pre-Registration</h2>
            <p className="text-xs text-slate-400 mb-8">
              Fill in your details below and our team will get back to you within 24 hours.
            </p>

            {submitted ? (
              <div className="p-8 text-center bg-cyan-500/10 border border-cyan-500/40 rounded-2xl animate-in zoom-in-95 duration-300">
                <CheckCircle className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">Inquiry Received!</h3>
                <p className="text-sm text-slate-300 mb-6 max-w-md mx-auto">
                  Thank you, <strong>{formData.name}</strong>! Your message has been routed to <strong>nirnoychatterjee2004@gmail.com</strong> and our technical team will contact you shortly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Full Name / Team Leader *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Nirnoy Chatterjee"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. hacker@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Contact Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      College / University Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. MCKV Institute of Engineering"
                      value={formData.college}
                      onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Team Size
                    </label>
                    <select
                      value={formData.teamSize}
                      onChange={(e) => setFormData({ ...formData, teamSize: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    >
                      <option value="2">2 Members</option>
                      <option value="3">3 Members</option>
                      <option value="4">4 Members (Standard)</option>
                      <option value="solo">Solo / Looking for Team</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Target Innovation Track
                    </label>
                    <select
                      value={formData.track}
                      onChange={(e) => setFormData({ ...formData, track: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    >
                      <option value="AI, Agents & Intelligent Systems">AI & Intelligent Agents</option>
                      <option value="Web3, Decentralization & FinTech">Web3 & FinTech</option>
                      <option value="HealthTech & Bio-Informatics">HealthTech & Bio-Informatics</option>
                      <option value="Smart Cities & GreenTech">Smart Cities & GreenTech</option>
                      <option value="Next-Gen EdTech & Accessibility">Next-Gen EdTech & Accessibility</option>
                      <option value="Open Innovation & Defense Tech">Open Innovation & Defense</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                    Message or Special Inquiries
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Tell us about your team's background, project thoughts, or questions you have..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-6 rounded-xl text-sm font-bold bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white shadow-lg shadow-cyan-500/25 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <span>Submitting Inquiry...</span>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Inquiry to Committee</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Info Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Contact Details Card */}
          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800">
            <h3 className="text-xl font-bold text-white mb-6">Campus Contact Information</h3>
            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 flex-shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs uppercase font-mono text-slate-400 block mb-0.5">Campus Address</span>
                  <p className="text-white font-medium leading-relaxed">
                    MCKV Institute of Engineering
                  </p>
                  <p className="text-slate-400 text-xs leading-relaxed mt-0.5">
                    243 G.T. Road (North), Liluah, Howrah, West Bengal 711204
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0 mt-0.5">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs uppercase font-mono text-slate-400 block mb-0.5">Official Inquiries Email</span>
                  <a
                    href="mailto:nirnoychatterjee2004@gmail.com"
                    className="text-cyan-400 font-medium hover:underline text-xs break-all"
                  >
                    nirnoychatterjee2004@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 flex-shrink-0 mt-0.5">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs uppercase font-mono text-slate-400 block mb-0.5">Helpline Phone</span>
                  <p className="text-white font-medium text-xs">+91 33 2654 9315 / 17</p>
                  <p className="text-slate-400 text-[11px] mt-0.5">Mon - Sat: 9:00 AM - 6:00 PM IST</p>
                </div>
              </div>
            </div>
          </div>

          {/* Transit & Commute Card */}
          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800">
            <h3 className="text-lg font-bold text-white mb-4">How to Reach the Venue</h3>
            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <Train className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">By Train (Liluah / Howrah Jn):</strong>
                  <span className="text-slate-400">
                    Liluah station is just 5 minutes away. Howrah Junction railway station is 6 km away (approx 20 mins by cab or auto).
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Plane className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">By Air (CCU Airport):</strong>
                  <span className="text-slate-400">
                    Netaji Subhash Chandra Bose International Airport (CCU) is approx 18 km away via Belghoria Expressway.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Navigation className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Campus Landmarks:</strong>
                  <span className="text-slate-400">
                    Located directly on Grand Trunk Road opposite Liluah Railway colony.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
