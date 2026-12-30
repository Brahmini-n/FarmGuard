import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth, mapAuthErrorMessage } from '../../context/AuthContext';
import { FARM_IMAGES } from '../../data/farmData';
import { MOBILE_PATTERN } from '../../lib/farmFirestore';
import type { Language, PageId } from '../../types/farmguard';
import { SafeImage } from '../SafeImage';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Telangana',
  'Karnataka',
  'Tamil Nadu',
  'Maharashtra',
  'Kerala',
  'Madhya Pradesh',
  'Gujarat',
  'Rajasthan',
  'Punjab',
  'Haryana',
  'Uttar Pradesh',
  'Bihar',
  'Odisha',
  'West Bengal',
  'Other State / UT',
];

interface RegisterPageProps {
  language: Language;
  onNavigate: (page: PageId) => void;
  onSuccess: () => void;
}

export function RegisterPage({
  language,
  onNavigate,
  onSuccess,
}: RegisterPageProps) {
  const { registerWithEmail, signInWithGoogle } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [village, setVillage] = useState('');
  const [stateName, setStateName] = useState('Andhra Pradesh');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    const cleanMobile = mobile.trim();
    if (!cleanMobile || !MOBILE_PATTERN.test(cleanMobile)) {
      setError('Please enter a valid mobile number (7–20 digits).');
      return;
    }
    if (!village.trim()) {
      setError('Please enter your village or city.');
      return;
    }
    if (!stateName.trim()) {
      setError('Please select your state.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter carefully.');
      return;
    }

    setLoading(true);
    try {
      await registerWithEmail({
        fullName: fullName.trim(),
        email: cleanEmail,
        mobile: cleanMobile,
        password,
        village: village.trim(),
        state: stateName.trim(),
        language,
      });
      setSuccessMsg(
        'Account created! A verification email has been sent to your inbox.'
      );
      window.setTimeout(() => {
        onSuccess();
      }, 900);
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogle(language);
      onSuccess();
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden bg-[#0F291E] px-4 py-12 sm:px-6 lg:px-8">
      <div className="absolute inset-0">
        <SafeImage
          src={FARM_IMAGES.womenFarmers}
          alt="Indian women farmers in lush agricultural field"
          loading="eager"
          fallbackTitle="FarmGuard"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B2016]/88 via-[#0F291E]/80 to-[#1B4332]/72" />
      </div>

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-white/15 bg-white animate-fade-up">
        {/* Left Info Panel */}
        <div className="lg:col-span-4 bg-[#1B4332] text-white p-8 flex flex-col justify-between">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 text-left cursor-pointer"
            >
              <span className="w-10 h-10 rounded-xl bg-[#40916C] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <div>
                <div className="font-display text-xl font-bold leading-none">
                  FarmGuard
                </div>
                <div className="text-[11px] text-[#A8C9B5] mt-1">
                  Farmer Registration
                </div>
              </div>
            </button>

            <h1 className="font-display text-2xl font-bold mt-8 leading-snug">
              Create Your Free Farmer Account
            </h1>
            <p className="mt-3 text-xs font-medium text-[#95D5B2]">
              Smart Farming. Safe Farming. Sustainable Future.
            </p>
            <p className="mt-4 text-sm text-[#D4E6DA] leading-relaxed">
              Every public registration creates a protected{' '}
              <strong className="text-white">Farmer</strong> account with
              private monitoring dashboards, alerts, and crop disease report
              history.
            </p>
          </div>

          <div className="mt-8 pt-5 border-t border-white/15 space-y-2 text-xs text-[#CBE3D4]">
            <p className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#95D5B2] shrink-0 mt-0.5" />
              <span>Your passwords are encrypted by Firebase Authentication.</span>
            </p>
            <p className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#95D5B2] shrink-0 mt-0.5" />
              <span>No other user can view your private farm data or reports.</span>
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-8 p-7 sm:p-10 bg-white">
          <h2 className="font-display text-2xl font-bold text-[#1A241E]">
            Create Account
          </h2>
          <p className="text-sm text-[#506055] mt-1">
            Fill in your details below to get started with FarmGuard.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mt-4 p-3.5 rounded-xl bg-[#E7F3EC] border border-[#CBE3D4] text-sm text-[#1B4332] flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#6B7A70] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    maxLength={100}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6B7A70] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="farmer@example.com"
                    maxLength={150}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="reg-mobile"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Mobile Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#6B7A70] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-mobile"
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 9876543210"
                    maxLength={20}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-village"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Village / City *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#6B7A70] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-village"
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="e.g. Kurnool"
                    maxLength={100}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-state"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  State *
                </label>
                <select
                  id="reg-state"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                  required
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B7A70] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#506055] hover:text-[#1B4332] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-confirm"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B7A70] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#506055] hover:text-[#1B4332] cursor-pointer"
                  >
                    {showConfirm ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#1B4332] hover:bg-[#23533E] text-white text-sm font-bold transition-colors disabled:opacity-65 cursor-pointer shadow-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="relative my-4 flex items-center">
            <div className="flex-1 border-t border-[#E1E6DE]" />
            <span className="px-3 text-xs font-medium text-[#6B7A70]">or</span>
            <div className="flex-1 border-t border-[#E1E6DE]" />
          </div>

          <button
            type="button"
            onClick={() => void handleGoogleSignIn()}
            disabled={loading || googleLoading}
            className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-xl border border-[#DCE1D9] bg-white hover:bg-[#F7F8F5] text-sm font-semibold text-[#1A241E] transition-colors disabled:opacity-65 cursor-pointer"
          >
            {googleLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#1B4332]" />
            ) : (
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.6-.2-2.4H12v4.6h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1A12 12 0 0 0 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.2 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.2a12 12 0 0 0 0 10.8l4-3.1Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.7c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.2 6.6l4 3.1c1-2.9 3.6-5 6.8-5Z"
                />
              </svg>
            )}
            <span>Sign up with Google</span>
          </button>

          <p className="mt-5 text-center text-sm text-[#506055]">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="font-bold text-[#1B4332] hover:text-[#2D6A4F] hover:underline cursor-pointer"
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
