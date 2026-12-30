import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { useAuth, mapAuthErrorMessage } from '../../context/AuthContext';
import { FARM_IMAGES } from '../../data/farmData';
import type { Language, PageId } from '../../types/farmguard';
import { SafeImage } from '../SafeImage';

interface LoginPageProps {
  language: Language;
  onNavigate: (page: PageId) => void;
  onSuccess: (redirectPage?: PageId) => void;
  redirectMessage?: string | null;
}

export function LoginPage({
  language,
  onNavigate,
  onSuccess,
  redirectMessage,
}: LoginPageProps) {
  const { signInWithEmail, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const profile = await signInWithEmail(trimmedEmail, password, rememberMe);
      onSuccess(profile.role === 'admin' ? 'admin' : 'dashboard');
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
      const profile = await signInWithGoogle(language);
      onSuccess(profile.role === 'admin' ? 'admin' : 'dashboard');
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden bg-[#0F291E] px-4 py-12 sm:px-6 lg:px-8">
      {/* Background Farmer Photograph */}
      <div className="absolute inset-0">
        <SafeImage
          src={FARM_IMAGES.hero}
          alt="Indian farmer working in a green agricultural field"
          loading="eager"
          fallbackTitle="FarmGuard"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B2016]/88 via-[#0F291E]/78 to-[#1B4332]/72" />
      </div>

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-white/15 bg-white/95 backdrop-blur-md animate-fade-up">
        {/* Left Brand Panel */}
        <div className="lg:col-span-5 bg-[#1B4332] text-white p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#95D5B2] rounded-xl"
            >
              <span className="w-11 h-11 rounded-xl bg-[#40916C] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" strokeWidth={2.2} />
              </span>
              <div>
                <div className="font-display text-2xl font-bold tracking-tight leading-none">
                  FarmGuard
                </div>
                <div className="text-xs text-[#A8C9B5] mt-1">
                  Smart Agriculture Protection System
                </div>
              </div>
            </button>

            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-10 leading-tight">
              Welcome Back to Your Protected Farm
            </h1>
            <p className="mt-4 text-sm font-medium text-[#95D5B2]">
              Smart Farming. Safe Farming. Sustainable Future.
            </p>
            <p className="mt-4 text-sm text-[#D4E6DA] leading-relaxed">
              Sign in securely to monitor soil moisture, check rain alerts,
              respond to animal intrusion warnings, and view your private AI
              crop disease reports.
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-white/15 space-y-2.5 text-xs text-[#CBE3D4]">
            <div className="flex items-center gap-2">
              <Sprout className="w-4 h-4 text-[#95D5B2] shrink-0" />
              <span>Private farmer accounts with isolated monitoring history</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#95D5B2] shrink-0" />
              <span>Encrypted authentication & role-protected Admin panel</span>
            </div>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="lg:col-span-7 bg-white p-7 sm:p-10 flex flex-col justify-center">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1A241E]">
              Sign In to FarmGuard
            </h2>
            <p className="text-sm text-[#506055] mt-1">
              Enter your registered email address and password to continue.
            </p>
          </div>

          {redirectMessage && (
            <div className="mt-5 p-3.5 rounded-xl bg-[#F2F8F4] border border-[#CBE3D4] text-sm text-[#1B4332] font-medium">
              {redirectMessage}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[#1A241E] mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6B7A70] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="farmer@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] placeholder:text-[#7D8C82] focus:outline-none focus:bg-white focus:border-[#2D6A4F] focus:ring-2 focus:ring-[#2D6A4F]/15 transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#1A241E] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6B7A70] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] placeholder:text-[#7D8C82] focus:outline-none focus:bg-white focus:border-[#2D6A4F] focus:ring-2 focus:ring-[#2D6A4F]/15 transition-colors"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#506055] hover:text-[#1B4332] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#506055] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CBD4C7] accent-[#1B4332] cursor-pointer"
                />
                <span>Remember Me</span>
              </label>

              <button
                type="button"
                onClick={() => onNavigate('forgot-password')}
                className="text-xs font-semibold text-[#1B4332] hover:text-[#2D6A4F] hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#1B4332] hover:bg-[#23533E] text-white text-sm font-bold transition-colors disabled:opacity-65 cursor-pointer shadow-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Login</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="relative my-5 flex items-center">
            <div className="flex-1 border-t border-[#E1E6DE]" />
            <span className="px-3 text-xs font-medium text-[#6B7A70]">or</span>
            <div className="flex-1 border-t border-[#E1E6DE]" />
          </div>

          <button
            type="button"
            onClick={() => void handleGoogleSignIn()}
            disabled={loading || googleLoading}
            className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl border border-[#DCE1D9] bg-white hover:bg-[#F7F8F5] text-sm font-semibold text-[#1A241E] transition-colors disabled:opacity-65 cursor-pointer"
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
            <span>Continue with Google</span>
          </button>

          <p className="mt-6 text-center text-sm text-[#506055]">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="font-bold text-[#1B4332] hover:text-[#2D6A4F] hover:underline cursor-pointer"
            >
              Create Account
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
