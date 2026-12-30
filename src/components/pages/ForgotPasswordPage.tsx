import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
} from 'lucide-react';
import { useAuth, mapAuthErrorMessage } from '../../context/AuthContext';
import { FARM_IMAGES } from '../../data/farmData';
import type { PageId } from '../../types/farmguard';
import { SafeImage } from '../SafeImage';

interface ForgotPasswordPageProps {
  onNavigate: (page: PageId) => void;
}

export function ForgotPasswordPage({ onNavigate }: ForgotPasswordPageProps) {
  const { sendResetEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSent(false);

    const clean = email.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setError('Please enter a valid registered email address.');
      return;
    }

    setLoading(true);
    try {
      await sendResetEmail(clean);
      setSent(true);
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden bg-[#0F291E] px-4 py-12">
      <div className="absolute inset-0">
        <SafeImage
          src={FARM_IMAGES.rainField}
          alt="Green Indian agricultural field"
          fallbackTitle="FarmGuard"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#0B2016]/82" />
      </div>

      <div className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl border border-white/20 p-7 sm:p-9 animate-fade-up">
        <div className="w-12 h-12 rounded-2xl bg-[#E7F3EC] text-[#1B4332] flex items-center justify-center mb-5">
          <KeyRound className="w-6 h-6" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#1A241E]">
          Reset Your Password
        </h1>
        <p className="text-sm text-[#506055] mt-1.5 leading-relaxed">
          Enter your registered email address and we will send you a secure
          password reset link.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {sent ? (
          <div className="mt-5 p-5 rounded-xl bg-[#E7F3EC] border border-[#CBE3D4] space-y-2">
            <div className="flex items-center gap-2 text-[#1B4332] font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              <span>Password reset email sent</span>
            </div>
            <p className="text-xs text-[#2D4A3A] leading-relaxed">
              Please check the inbox (and spam folder) for{' '}
              <strong>{email.trim().toLowerCase()}</strong>. Follow the link to
              choose a new password securely.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="reset-email"
                className="block text-xs font-semibold text-[#1A241E] mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6B7A70] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="farmer@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1B4332] hover:bg-[#23533E] text-white text-sm font-bold transition-colors disabled:opacity-65 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending Reset Link...</span>
                </>
              ) : (
                <span>Send Password Reset Link</span>
              )}
            </button>
          </form>
        )}

        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="mt-6 w-full inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#1B4332] hover:text-[#2D6A4F] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Login</span>
        </button>
      </div>
    </section>
  );
}
