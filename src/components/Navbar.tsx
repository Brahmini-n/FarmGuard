import { useEffect, useState } from 'react';
import {
  Globe,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../i18n/translations';
import type { Language, PageId, UserProfile } from '../types/farmguard';

interface NavbarProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  unacknowledgedAnimalCount: number;
  isAuthenticated: boolean;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  onLogout: () => Promise<void>;
}

const PUBLIC_NAV_IDS: PageId[] = ['home', 'awareness', 'about'];

const AUTH_NAV_IDS: PageId[] = [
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

export function Navbar({
  language,
  onChangeLanguage,
  activePage,
  onNavigate,
  unacknowledgedAnimalCount,
  isAuthenticated,
  userProfile,
  isAdmin,
  onLogout,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const t = TRANSLATIONS[language];

  const navIds = isAuthenticated
    ? isAdmin
      ? [...AUTH_NAV_IDS, 'admin' as PageId]
      : AUTH_NAV_IDS
    : PUBLIC_NAV_IDS;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSelect = (id: PageId) => {
    onNavigate(id);
    setMenuOpen(false);
  };

  const firstName = userProfile?.fullName?.trim().split(/\s+/)[0] || 'Farmer';

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 border-b ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-[#E1E6DE]'
          : 'bg-white border-[#E1E6DE]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] rounded-lg cursor-pointer"
          aria-label={t.brandName}
        >
          <span className="w-9 h-9 rounded-xl bg-[#1B4332] text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" strokeWidth={2.2} />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[#1B4332]">
            {t.brandName}
          </span>
        </button>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className={`hidden ${isAuthenticated ? '2xl:flex' : 'md:flex'} items-center gap-3.5`}
        >
          {navIds.map((id) => {
            const isActive = activePage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                className={`relative py-1.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] rounded ${
                  isActive
                    ? 'text-[#1B4332] font-semibold'
                    : id === 'admin'
                    ? 'text-[#7F5539] hover:text-[#6B442A]'
                    : 'text-[#506055] hover:text-[#1B4332]'
                }`}
              >
                {t.nav[id]}
                {id === 'security' && unacknowledgedAnimalCount > 0 && (
                  <span className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[11px] font-bold bg-red-600 text-white rounded-full tabular-nums">
                    {unacknowledgedAnimalCount}
                  </span>
                )}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-[#2D6A4F] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Select language"
            className="hidden sm:inline-flex items-center p-0.5 rounded-lg bg-[#F0F3EE] border border-[#E1E6DE]"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onChangeLanguage(opt.code)}
                  title={opt.native}
                  aria-label={opt.native}
                  aria-pressed={active}
                  className={`px-2 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1B4332] text-white shadow-xs'
                      : 'text-[#506055] hover:text-[#1B4332]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {!isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => handleSelect('login')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCE1D9] bg-white hover:bg-[#F2F8F4] text-[#1B4332] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t.nav.login}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelect('register')}
                className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-[#1B4332] hover:bg-[#23533E] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.register}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleSelect('profile')}
                className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  activePage === 'profile'
                    ? 'bg-[#E7F3EC] border-[#2D6A4F]/40 text-[#1B4332]'
                    : 'bg-[#F7F8F5] border-[#DCE1D9] text-[#1A241E] hover:bg-[#E7F3EC]'
                }`}
              >
                <User className="w-3.5 h-3.5 text-[#1B4332]" />
                <span>{firstName}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void onLogout();
                }}
                title="Logout"
                aria-label="Logout"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`${isAuthenticated ? '2xl:hidden' : 'md:hidden'} inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E1E6DE] text-[#1B4332] hover:bg-[#F2F8F4] transition-colors cursor-pointer`}
            aria-label={menuOpen ? t.closeMenuAria : t.openMenuAria}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet / Compact Desktop Drawer */}
      {menuOpen && (
        <div
          className={`${isAuthenticated ? '2xl:hidden' : 'md:hidden'} bg-white border-t border-[#E1E6DE] shadow-lg`}
        >
          <div className="max-w-7xl mx-auto px-4 py-3 space-y-3">
            {/* Language Picker */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E1E6DE]">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#506055]">
                <Globe className="w-4 h-4 text-[#2D6A4F]" />
                <span>Language / భాష / भाषा</span>
              </span>
              <div className="flex items-center gap-1.5">
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onChangeLanguage(opt.code)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      language === opt.code
                        ? 'bg-[#1B4332] text-white'
                        : 'bg-[#F0F3EE] text-[#506055] hover:text-[#1B4332]'
                    }`}
                  >
                    {opt.native}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
              {navIds.map((id) => {
                const isActive = activePage === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelect(id)}
                    className={`flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#E7F3EC] text-[#1B4332] font-semibold'
                        : 'text-[#506055] hover:bg-[#F7F8F5] hover:text-[#1B4332]'
                    }`}
                  >
                    <span>{t.nav[id]}</span>
                    {id === 'security' && unacknowledgedAnimalCount > 0 && (
                      <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-bold bg-red-600 text-white rounded-full tabular-nums">
                        {unacknowledgedAnimalCount}
                      </span>
                    )}
                  </button>
                );
              })}

              {isAuthenticated ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleSelect('profile')}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#1B4332] bg-[#F2F8F4] cursor-pointer"
                  >
                    <User className="w-4 h-4" />
                    <span>{t.nav.profile}: {firstName}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void onLogout();
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-red-700 bg-red-50 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSelect('register')}
                  className="sm:hidden mt-1 w-full py-2.5 rounded-lg bg-[#1B4332] text-white text-sm font-semibold text-center cursor-pointer"
                >
                  {t.nav.register}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
