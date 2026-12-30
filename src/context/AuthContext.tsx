import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  EmailAuthProvider,
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  type User,
} from 'firebase/auth';
import { createInitialState } from '../data/farmData';
import type { Language, UserProfile } from '../types/farmguard';
import {
  checkAdminDocExists,
  createUserProfile,
  fetchUserProfile,
  logSystemActivity,
  saveUserFarmState,
  updateOwnUserProfile,
} from '../lib/farmFirestore';
import {
  INITIAL_ADMIN_EMAIL,
  auth,
  googleProvider,
} from '../lib/firebase';

export function mapAuthErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in the Firebase Console. Please enable it under Authentication -> Sign-in method -> Email/Password, or use Continue with Google.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email address or password. Please check your details and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Please choose a stronger password (at least 6 characters).';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in popup. Please allow popups for this site and try again.';
    case 'auth/requires-recent-login':
      return 'For your security, please sign out and sign in again before changing your password.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact a FarmGuard administrator.';
    default: {
      if (error instanceof Error) {
        if (error.message.includes('Missing or insufficient permissions')) {
          return 'Permission denied while accessing your account record. Please try signing in again.';
        }
        return error.message;
      }
      return 'Authentication failed. Please try again.';
    }
  }
}

interface RegisterInput {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  village: string;
  state: string;
  language: Language;
}

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  isEmailPasswordUser: boolean;
  profileLoading: boolean;
  signInWithEmail: (
    email: string,
    password: string,
    rememberMe: boolean
  ) => Promise<UserProfile>;
  registerWithEmail: (input: RegisterInput) => Promise<UserProfile>;
  signInWithGoogle: (language: Language) => Promise<UserProfile>;
  sendResetEmail: (email: string) => Promise<void>;
  resendEmailVerification: () => Promise<void>;
  saveProfile: (updates: {
    fullName: string;
    mobile: string;
    village: string;
    state: string;
    language: Language;
  }) => Promise<void>;
  changeOwnPassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [hasAdminDoc, setHasAdminDoc] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);

  const loadProfileForUser = useCallback(
    async (firebaseUser: User, preferredLang: Language = 'en') => {
      setProfileLoading(true);
      try {
        const [existingProfile, adminMarker] = await Promise.all([
          fetchUserProfile(firebaseUser.uid),
          checkAdminDocExists(firebaseUser.uid),
        ]);
        setHasAdminDoc(adminMarker);

        const isVerifiedInitialAdmin =
          firebaseUser.email?.toLowerCase() === INITIAL_ADMIN_EMAIL &&
          firebaseUser.emailVerified;

        if (existingProfile) {
          setProfile(
            isVerifiedInitialAdmin && existingProfile.role !== 'admin'
              ? { ...existingProfile, role: 'admin' }
              : existingProfile
          );
          return existingProfile;
        }

        const created = await createUserProfile({
          uid: firebaseUser.uid,
          fullName:
            firebaseUser.displayName ||
            firebaseUser.email?.split('@')[0] ||
            'Farmer',
          email: firebaseUser.email || '',
          role: isVerifiedInitialAdmin || adminMarker ? 'admin' : 'farmer',
          language: preferredLang,
        });
        const initial = createInitialState();
        await saveUserFarmState(firebaseUser.uid, {
          mode: initial.mode,
          soundMuted: initial.soundMuted,
          sensor: initial.sensor,
        });
        setProfile(created);
        return created;
      } catch (err) {
        console.error('Failed to load FarmGuard user profile:', err);
        setProfile(null);
        return null;
      } finally {
        setProfileLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await loadProfileForUser(firebaseUser);
      } else {
        setProfile(null);
        setHasAdminDoc(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadProfileForUser]);

  const signInWithEmail = useCallback(
    async (email: string, password: string, rememberMe: boolean) => {
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence
      );
      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password
      );
      const loaded = await loadProfileForUser(cred.user);
      if (!loaded) {
        throw new Error('Could not load your account profile. Please try again.');
      }
      if (loaded.accountStatus === 'active') {
        void logSystemActivity({
          actorUid: cred.user.uid,
          actorName: loaded.fullName,
          action: 'LOGIN',
          detail: 'Signed in with email and password.',
        });
      }
      return loaded;
    },
    [loadProfileForUser]
  );

  const registerWithEmail = useCallback(async (input: RegisterInput) => {
    const cred = await createUserWithEmailAndPassword(
      auth,
      input.email.trim().toLowerCase(),
      input.password
    );
    await updateProfile(cred.user, {
      displayName: input.fullName.trim(),
    });
    // Send email verification right away (non-blocking if mail throttle applies)
    sendEmailVerification(cred.user).catch(() => {});

    // Public registration strictly assigns 'farmer' role.
    const created = await createUserProfile({
      uid: cred.user.uid,
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      mobile: input.mobile.trim(),
      village: input.village.trim(),
      state: input.state.trim(),
      role: 'farmer',
      language: input.language,
    });

    const initial = createInitialState();
    await saveUserFarmState(cred.user.uid, {
      mode: initial.mode,
      soundMuted: initial.soundMuted,
      sensor: initial.sensor,
    });

    setProfile(created);
    setUser(cred.user);
    void logSystemActivity({
      actorUid: cred.user.uid,
      actorName: created.fullName,
      action: 'REGISTER',
      detail: `Registered farmer account (${created.village || 'India'}, ${created.state || ''}).`,
    });
    return created;
  }, []);

  const signInWithGoogle = useCallback(
    async (language: Language) => {
      await setPersistence(auth, browserLocalPersistence);
      const cred = await signInWithPopup(auth, googleProvider);
      const loaded = await loadProfileForUser(cred.user, language);
      if (!loaded) {
        throw new Error('Could not load your account profile. Please try again.');
      }
      if (loaded.accountStatus === 'active') {
        void logSystemActivity({
          actorUid: cred.user.uid,
          actorName: loaded.fullName,
          action: 'LOGIN',
          detail: 'Signed in with Google.',
        });
      }
      return loaded;
    },
    [loadProfileForUser]
  );

  const sendResetEmail = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
  }, []);

  const resendEmailVerification = useCallback(async () => {
    if (!auth.currentUser) throw new Error('You must be signed in.');
    await sendEmailVerification(auth.currentUser);
  }, []);

  const saveProfile = useCallback(
    async (updates: {
      fullName: string;
      mobile: string;
      village: string;
      state: string;
      language: Language;
    }) => {
      if (!auth.currentUser || !profile) {
        throw new Error('You must be signed in to update your profile.');
      }
      await updateOwnUserProfile(auth.currentUser.uid, updates);
      if (updates.fullName.trim() !== auth.currentUser.displayName) {
        await updateProfile(auth.currentUser, {
          displayName: updates.fullName.trim(),
        }).catch(() => {});
      }
      const next: UserProfile = {
        ...profile,
        fullName: updates.fullName.trim(),
        mobile: updates.mobile.trim(),
        village: updates.village.trim(),
        state: updates.state.trim(),
        language: updates.language,
        updatedAt: new Date().toISOString(),
      };
      setProfile(next);
      void logSystemActivity({
        actorUid: auth.currentUser.uid,
        actorName: next.fullName,
        action: 'PROFILE_UPDATE',
        detail: `Updated profile (${next.village || 'N/A'}, ${next.state || 'N/A'}).`,
      });
    },
    [profile]
  );

  const changeOwnPassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      const current = auth.currentUser;
      if (!current || !current.email) {
        throw new Error('Please sign in with an email/password account.');
      }
      const credential = EmailAuthProvider.credential(
        current.email,
        currentPassword
      );
      await reauthenticateWithCredential(current, credential);
      await updatePassword(current, newPassword);
    },
    []
  );

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload().catch(() => {});
    setUser(auth.currentUser);
    await loadProfileForUser(auth.currentUser);
  }, [loadProfileForUser]);

  const logout = useCallback(async () => {
    if (auth.currentUser && profile?.accountStatus === 'active') {
      await logSystemActivity({
        actorUid: auth.currentUser.uid,
        actorName: profile.fullName,
        action: 'LOGOUT',
        detail: 'Signed out securely.',
      });
    }
    await signOut(auth);
    setProfile(null);
    setHasAdminDoc(false);
  }, [profile]);

  const isAdmin = useMemo(() => {
    if (!user) return false;
    const verifiedInitial =
      user.email?.toLowerCase() === INITIAL_ADMIN_EMAIL && user.emailVerified;
    return Boolean(verifiedInitial || hasAdminDoc || profile?.role === 'admin');
  }, [user, hasAdminDoc, profile]);

  const isEmailPasswordUser = useMemo(() => {
    return Boolean(
      user?.providerData?.some((p) => p.providerId === 'password')
    );
  }, [user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      authReady,
      user,
      profile,
      isAdmin,
      isEmailPasswordUser,
      profileLoading,
      signInWithEmail,
      registerWithEmail,
      signInWithGoogle,
      sendResetEmail,
      resendEmailVerification,
      saveProfile,
      changeOwnPassword,
      refreshProfile,
      logout,
    }),
    [
      authReady,
      user,
      profile,
      isAdmin,
      isEmailPasswordUser,
      profileLoading,
      signInWithEmail,
      registerWithEmail,
      signInWithGoogle,
      sendResetEmail,
      resendEmailVerification,
      saveProfile,
      changeOwnPassword,
      refreshProfile,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
