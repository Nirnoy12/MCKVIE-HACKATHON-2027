import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle, MessageSquare, Navigation, Train, Plane, Terminal } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { ASSETS } from '../assets';

const EMAIL = 'nirnoychatterjee2004@gmail.com';
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby-wVVZdrtZKMnyWNMPnJ0TJz2oj3kmK_Sr5oxVScMBATXCf4MXbMzLNsSpP9rU7NN0/exec';

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', college: '',
    teamSize: '4', track: 'AI, Agents & Intelligent Systems', message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="relative min-h-screen overflow-hidden pt-28 pb-24">
      <div className="container-x relative-z">
        <SectionHeading
          index="12"
          label="Comms channel // secretariat"
          title={<>Get in touch & <span>register inquiries</span></>}
          description="Queries about team formation, problem statements, travel allowance or sponsorship — the organizing secretariat is here to help."
          center
        />

        <div className="grid lg:grid-cols-12 gap-8 mt-12">
          {/* Form */}
          <div className="lg:col-span-7">
            <Reveal>
              <div className="cyber-panel hover-lift spotlight p-6 sm:p-9">
                <div className="flex items-center gap-2 mono-label mono-label--hot mb-2">
                  <Terminal className="w-3.5 h-3.5" /> new_inquiry@mckvie-2k27
                </div>
                <h2 className="font-['Orbitron'] text-lg font-bold text-[#514239] mb-1">Participant inquiry & pre-registration</h2>
                <p className="text-xs text-[#827367] mb-8">Our team responds within 24 hours.</p>

                {submitted ? (
                  <div className="cyber-panel cyber-panel--flat p-8 text-center !border-[#B76549]/40">
                    <CheckCircle className="w-6 h-6 text-[#827367] mx-auto mb-4" />
                    <h3 className="font-['Orbitron'] text-lg font-bold text-[#514239] mb-2">Inquiry received!</h3>
                    <p className="text-sm text-[#827367] mb-6 max-w-md mx-auto">
                      Thank you, <strong className="text-[#514239]">{formData.name}</strong>! Your inquiry has been recorded and our team will contact you shortly.
                    </p>
                    <button type="button" onClick={() => setSubmitted(false)} className="btn btn--hot" data-magnetic>Send another inquiry</button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="field-label" htmlFor="name">Full name / team leader *</label>
                        <input id="name" type="text" required placeholder="e.g. Nirnoy Chatterjee" value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="field" />
                      </div>
                      <div>
                        <label className="field-label" htmlFor="email">Email address *</label>
                        <input id="email" type="email" required placeholder="e.g. hacker@example.com" value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="field" />
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="field-label" htmlFor="phone">Contact phone *</label>
                        <input id="phone" type="tel" required placeholder="+91 98765 43210" value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="field" />
                      </div>
                      <div>
                        <label className="field-label" htmlFor="college">College / university *</label>
                        <input id="college" type="text" required placeholder="e.g. MCKV Institute of Engineering" value={formData.college}
                          onChange={(e) => setFormData({ ...formData, college: e.target.value })} className="field" />
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="field-label" htmlFor="teamSize">Team size</label>
                        <select id="teamSize" value={formData.teamSize}
                          onChange={(e) => setFormData({ ...formData, teamSize: e.target.value })} className="field">
                          <option value="2">2 Members</option>
                          <option value="3">3 Members</option>
                          <option value="4">4 Members (Standard)</option>
                          <option value="solo">Solo / Looking for Team</option>
                        </select>
                      </div>
                      <div>
                        <label className="field-label" htmlFor="track">Target innovation track</label>
                        <select id="track" value={formData.track}
                          onChange={(e) => setFormData({ ...formData, track: e.target.value })} className="field">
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
                      <label className="field-label" htmlFor="message">Message or special inquiries</label>
                      <textarea id="message" rows={4} placeholder="Tell us about your team's background, project thoughts, or questions you have..."
                        value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} className="field resize-none" />
                    </div>
                    <button type="submit" disabled={loading} className="btn btn--hot w-full" data-magnetic>
                      {loading ? <span>Transmitting inquiry...</span> : <><Send className="w-4 h-4" /> Submit inquiry to committee</>}
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>

          {/* Info column */}
          <div className="lg:col-span-5 space-y-5">
            <Reveal delay={1}>
              <div className="holo-screen aspect-[1333/1600] max-h-80 mx-auto p-3">
                <img src={ASSETS.mascotMinionSelfie} alt="Hacker mascot taking a selfie with a coffee" loading="lazy" />
                <span className="absolute top-3 left-3 mono-label !text-xs !text-[#514239] bg-[#F7F2E9]/90 border border-[#D9C5AD] rounded px-2 py-1">Say hello</span>
              </div>
            </Reveal>

            <Reveal delay={2}>
              <div className="cyber-panel hover-lift spotlight p-6">
                <h3 className="mono-label mono-label--hot mb-5">// campus contact node</h3>
                <div className="space-y-5">
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg border border-[#B76549]/30 bg-[#B76549]/5 flex items-center justify-center text-[#B76549] shrink-0"><MapPin className="w-4 h-4" /></div>
                    <div>
                      <span className="mono-label block mb-1">Campus address</span>
                      <p className="text-sm text-[#514239]">MCKV Institute of Engineering</p>
                      <p className="text-xs text-[#827367] mt-0.5">243 G.T. Road (North), Liluah, Howrah, West Bengal 711204</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg border border-[#B76549]/30 bg-[#B76549]/5 flex items-center justify-center text-[#B76549] shrink-0"><Mail className="w-4 h-4" /></div>
                    <div>
                      <span className="mono-label block mb-1">Official inquiries</span>
                      <a href={`mailto:${EMAIL}`} className="text-[#B76549] text-xs hover:underline break-all">{EMAIL}</a>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg border border-[#B76549]/30 bg-[#B76549]/5 flex items-center justify-center text-[#B76549] shrink-0"><Phone className="w-4 h-4" /></div>
                    <div>
                      <span className="mono-label block mb-1">Helpline</span>
                      <p className="text-sm text-[#514239]">+91 33 2654 9315 / 17</p>
                      <p className="text-[11px] text-[#827367]">Mon – Sat: 9:00 AM – 6:00 PM IST</p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={3}>
              <div className="cyber-panel hover-lift spotlight p-6">
                <h3 className="mono-label mono-label--hot mb-5">// how to reach the venue</h3>
                <div className="space-y-4 text-xs">
                  <div className="flex gap-3">
                    <Train className="w-4 h-4 text-[#B76549] shrink-0 mt-0.5" />
                    <p className="text-[#827367]"><strong className="text-[#514239] block mb-0.5">By train:</strong> Liluah station is 5 minutes away; Howrah Junction is 6 km (~20 min by cab/auto).</p>
                  </div>
                  <div className="flex gap-3">
                    <Plane className="w-4 h-4 text-[#E8D5B7] shrink-0 mt-0.5" />
                    <p className="text-[#827367]"><strong className="text-[#514239] block mb-0.5">By air:</strong> Netaji Subhash Chandra Bose International Airport (CCU) is ~18 km via Belghoria Expressway.</p>
                  </div>
                  <div className="flex gap-3">
                    <Navigation className="w-4 h-4 text-[#B76549] shrink-0 mt-0.5" />
                    <p className="text-[#827367]"><strong className="text-[#514239] block mb-0.5">Landmark:</strong> Directly on Grand Trunk Road, opposite Liluah Railway colony.</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;