import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, PageId } from '../types/farmguard';

interface FooterProps {
  language: Language;
  onNavigate: (page: PageId) => void;
}

const FOOTER_LINK_IDS: PageId[] = [
  'home',
  'dashboard',
  'soil',
  'rain',
  'security',
  'disease',
  'planner',
  'awareness',
  'about',
];

export function Footer({ language, onNavigate }: FooterProps) {
  const t = TRANSLATIONS[language];
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t.footer.errName);
      return;
    }
    if (!contact.trim() || contact.trim().length < 5) {
      setError(t.footer.errContact);
      return;
    }
    if (!message.trim() || message.trim().length < 8) {
      setError(t.footer.errMsg);
      return;
    }
    setError('');
    setSubmitted(true);
    setName('');
    setContact('');
    setMessage('');
  };

  return (
    <footer className="bg-[#0F291E] text-[#E8EFE9] border-t border-[#1B4332]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand & Project Summary */}
          <div className="lg:col-span-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#40916C] rounded-lg"
            >
              <span className="w-10 h-10 rounded-xl bg-[#2D6A4F] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" strokeWidth={2.2} />
              </span>
              <div>
                <div className="font-display text-lg font-bold text-white leading-tight">
                  {t.brandName}
                </div>
                <div className="text-xs text-[#A8C9B5]">
                  {t.brandSubtitle}
                </div>
              </div>
            </button>

            <p className="mt-4 text-sm font-medium text-[#CBE3D4]">
              {t.tagline}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#B6C7BC] max-w-sm">
              {t.footer.description}
            </p>

            <div className="mt-5 space-y-2 text-xs text-[#B6C7BC]">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#74C69D] shrink-0" />
                <span>{t.footer.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#74C69D] shrink-0" />
                <span>support@farmguard-project.edu.in</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#74C69D] shrink-0" />
                <span className="tabular-nums">+91 1800-000-FARM</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              {t.footer.quickNav}
            </h3>
            <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
              {FOOTER_LINK_IDS.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(id)}
                    className="text-sm text-[#B6C7BC] hover:text-white transition-colors cursor-pointer"
                  >
                    {t.nav[id]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact / Feedback Form */}
          <div className="lg:col-span-5">
            <h3 className="font-display text-sm font-semibold text-white mb-2">
              {t.footer.contactTitle}
            </h3>
            <p className="text-xs text-[#B6C7BC] mb-4">
              {t.footer.contactDesc}
            </p>

            {submitted ? (
              <div className="p-4 rounded-xl bg-[#1B4332] border border-[#2D6A4F] text-sm text-[#E7F3EC] flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#74C69D] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">
                    {t.footer.successTitle}
                  </p>
                  <p className="text-xs text-[#CBE3D4] mt-1">
                    {t.footer.successDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2.5 text-xs font-semibold text-[#95D5B2] hover:text-white underline underline-offset-2 cursor-pointer"
                  >
                    {t.footer.sendAnother}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.footer.namePlaceholder}
                    aria-label={t.footer.namePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#163829] border border-[#2D5A44] text-sm text-white placeholder:text-[#8FB09C] focus:outline-none focus:border-[#74C69D]"
                  />
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={t.footer.contactPlaceholder}
                    aria-label={t.footer.contactPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#163829] border border-[#2D5A44] text-sm text-white placeholder:text-[#8FB09C] focus:outline-none focus:border-[#74C69D]"
                  />
                </div>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.footer.msgPlaceholder}
                  aria-label={t.footer.msgPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#163829] border border-[#2D5A44] text-sm text-white placeholder:text-[#8FB09C] focus:outline-none focus:border-[#74C69D] resize-none"
                />
                {error && (
                  <p className="text-xs text-amber-300" role="alert">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#40916C] hover:bg-[#52B788] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {t.footer.sendBtn}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#1F4A37] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9AB3A3]">
          <p>
            © {new Date().getFullYear()} {t.footer.copyright}
          </p>
          <p>{t.footer.separationNote}</p>
        </div>
      </div>
    </footer>
  );
}
