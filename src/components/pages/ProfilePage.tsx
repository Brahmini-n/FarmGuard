import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { mapAuthErrorMessage, useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../data/farmData';
import { MOBILE_PATTERN } from '../../lib/farmFirestore';
import type { Language, PageId } from '../../types/farmguard';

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

interface ProfilePageProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onNavigate: (page: PageId) => void;
  onLogout: () => Promise<void>;
}

export function ProfilePage({
  language,
  onChangeLanguage,
  onNavigate,
  onLogout,
}: ProfilePageProps) {
  const {
    user,
    profile,
    isAdmin,
    isEmailPasswordUser,
    saveProfile,
    changeOwnPassword,
    resendEmailVerification,
    refreshProfile,
  } = useAuth();

  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [mobile, setMobile] = useState(profile?.mobile ?? '');
  const [village, setVillage] = useState(profile?.village ?? '');
  const [stateName, setStateName] = useState(
    profile?.state || 'Andhra Pradesh'
  );
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const [verifyBusy, setVerifyBusy] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.fullName);
    setMobile(profile.mobile);
    setVillage(profile.village);
    setStateName(profile.state || 'Andhra Pradesh');
  }, [profile]);

  if (!profile || !user) return null;

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);

    if (fullName.trim().length < 2) {
      setProfileErr('Full name must be at least 2 characters.');
      return;
    }
    const cleanMobile = mobile.trim();
    if (cleanMobile && !MOBILE_PATTERN.test(cleanMobile)) {
      setProfileErr('Please enter a valid mobile number (7–20 digits).');
      return;
    }

    setSaving(true);
    try {
      await saveProfile({
        fullName: fullName.trim(),
        mobile: cleanMobile,
        village: village.trim(),
        state: stateName.trim(),
        language,
      });
      setProfileMsg('Profile updated securely.');
    } catch (err) {
      setProfileErr(mapAuthErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    setPwErr(null);

    if (!currentPassword) {
      setPwErr('Please enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      setPwErr('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwErr('New passwords do not match.');
      return;
    }

    setPwLoading(true);
    try {
      await changeOwnPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPwMsg('Your password has been updated securely.');
    } catch (err) {
      setPwErr(mapAuthErrorMessage(err));
    } finally {
      setPwLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setVerifyBusy(true);
    setVerifyMsg(null);
    try {
      await resendEmailVerification();
      setVerifyMsg('Verification email sent. Please check your inbox.');
    } catch (err) {
      setVerifyMsg(mapAuthErrorMessage(err));
    } finally {
      setVerifyBusy(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-6 animate-fade-up">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#E1E6DE] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#1B4332] text-white flex items-center justify-center shrink-0 font-display text-2xl font-bold">
            {(profile.fullName || 'F').charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-[#1A241E]">
                {profile.fullName}
              </h1>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold ${
                  isAdmin
                    ? 'bg-[#7F5539]/12 text-[#6B442A] border border-[#7F5539]/25'
                    : 'bg-[#E7F3EC] text-[#1B4332] border border-[#CBE3D4]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {isAdmin ? 'Admin' : 'Farmer'}
              </span>
            </div>
            <p className="text-sm text-[#506055] mt-0.5">{profile.email}</p>
            <p className="text-xs text-[#6B7A70] mt-1 font-mono tabular-nums">
              Member since {formatDateTime(profile.createdAt, language)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="px-4 py-2.5 rounded-xl bg-[#7F5539] hover:bg-[#6B442A] text-white text-xs font-semibold cursor-pointer"
            >
              Open Admin Panel
            </button>
          )}
          <button
            type="button"
            onClick={() => void onLogout()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Securely</span>
          </button>
        </div>
      </div>

      {/* Email Verification Notice */}
      {!user.emailVerified && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm text-amber-950">
            <strong>Email not verified yet.</strong> Verify your email address
            to keep your account protected.
            {verifyMsg && (
              <p className="text-xs text-amber-900 mt-1">{verifyMsg}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={verifyBusy}
              onClick={() => void handleResendVerification()}
              className="px-3.5 py-2 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {verifyBusy ? 'Sending...' : 'Resend Link'}
            </button>
            <button
              type="button"
              onClick={() => void refreshProfile()}
              className="px-3.5 py-2 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 text-amber-900 text-xs font-semibold cursor-pointer"
            >
              Refresh
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Details Form */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#E1E6DE] p-6 sm:p-7">
          <h2 className="font-display text-lg font-bold text-[#1A241E]">
            Personal Profile & Location
          </h2>
          <p className="text-xs text-[#506055] mt-1">
            Keep your mobile number and village/state details up to date. Your
            email address is verified and read-only here.
          </p>

          {profileErr && (
            <div
              role="alert"
              className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{profileErr}</span>
            </div>
          )}
          {profileMsg && (
            <div
              role="status"
              className="mt-4 p-3 rounded-xl bg-[#E7F3EC] border border-[#CBE3D4] text-xs text-[#1B4332] flex items-center gap-2 font-medium"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{profileMsg}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="prof-email"
                className="block text-xs font-semibold text-[#506055] mb-1.5"
              >
                Email Address (Account ID)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#7A877E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="prof-email"
                  type="email"
                  value={profile.email}
                  readOnly
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E1E6DE] bg-[#F0F3EE] text-sm text-[#506055] cursor-not-allowed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="prof-name"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#6B7A70] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="prof-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    maxLength={100}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="prof-mobile"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Mobile Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#6B7A70] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="prof-mobile"
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 9876543210"
                    maxLength={20}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="prof-village"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Village / City
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#6B7A70] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="prof-village"
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="e.g. Anantapur"
                    maxLength={100}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="prof-state"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  State
                </label>
                <select
                  id="prof-state"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="prof-lang"
                className="block text-xs font-semibold text-[#1A241E] mb-1.5"
              >
                Preferred Language
              </label>
              <select
                id="prof-lang"
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value as Language)}
                className="w-full sm:w-56 px-3 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
              >
                <option value="en">English</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#23533E] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E1E6DE] p-6 sm:p-7">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#E7F3EC] text-[#1B4332] flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-[#1A241E]">
                Change Password
              </h2>
              <p className="text-xs text-[#506055]">
                Re-verify your current password before setting a new one.
              </p>
            </div>
          </div>

          {!isEmailPasswordUser ? (
            <div className="mt-5 p-4 rounded-xl bg-[#F7F8F5] border border-[#E1E6DE] text-xs text-[#506055] leading-relaxed">
              You signed in using <strong>Google</strong>. Your password is
              managed securely through your Google Account settings.
            </div>
          ) : (
            <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
              {pwErr && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{pwErr}</span>
                </div>
              )}
              {pwMsg && (
                <div
                  role="status"
                  className="p-3 rounded-xl bg-[#E7F3EC] border border-[#CBE3D4] text-xs text-[#1B4332] flex items-center gap-2 font-medium"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{pwMsg}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="pw-current"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Current Password
                </label>
                <div className="relative">
                  <input
                    id="pw-current"
                    type={showCurrent ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    aria-label="Toggle current password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#506055] cursor-pointer"
                  >
                    {showCurrent ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="pw-new"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="pw-new"
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    aria-label="Toggle new password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#506055] cursor-pointer"
                  >
                    {showNew ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="pw-confirm"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Confirm New Password
                </label>
                <input
                  id="pw-confirm"
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-sm text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
                />
              </div>

              <button
                type="submit"
                disabled={pwLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#23533E] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                {pwLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{pwLoading ? 'Updating...' : 'Update Password'}</span>
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
