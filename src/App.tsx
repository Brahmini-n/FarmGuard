import { useEffect, useRef, useState } from 'react';
import { Ban, CheckCircle2, Loader2, LogOut, ShieldCheck } from 'lucide-react';
import {
  createInitialState,
  generateNextDemoMoisture,
  getSoilStatus,
} from './data/farmData';
import { TRANSLATIONS } from './i18n/translations';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  acknowledgeUserAlert,
  createUserAlert,
  deleteUserAlert,
  fetchUserAlerts,
  fetchUserFarmState,
  logSystemActivity,
  saveUserFarmState,
} from './lib/farmFirestore';
import type {
  AlertEvent,
  AnimalType,
  FarmGuardPersistedState,
  Language,
  PageId,
  SensorSourceMode,
} from './types/farmguard';
import {
  playGentleConfirmChime,
  startRepeatingAlertSound,
  stopAlertSound,
} from './utils/alertSound';
import { AlertPopup } from './components/AlertPopup';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FarmGuardChatbot } from './components/FarmGuardChatbot';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AboutPage } from './components/pages/AboutPage';
import { AdminPage } from './components/pages/AdminPage';
import { AwarenessPage } from './components/pages/AwarenessPage';
import { DashboardPage } from './components/pages/DashboardPage';
import { DiseaseDetectionPage } from './components/pages/DiseaseDetectionPage';
import { FarmPlannerPage } from './components/pages/FarmPlannerPage';
import { ForgotPasswordPage } from './components/pages/ForgotPasswordPage';
import { HomePage } from './components/pages/HomePage';
import { LoginPage } from './components/pages/LoginPage';
import { ProfilePage } from './components/pages/ProfilePage';
import { RainPage } from './components/pages/RainPage';
import { RegisterPage } from './components/pages/RegisterPage';
import { SecurityPage } from './components/pages/SecurityPage';
import { SoilPage, type HardwareMoistureMeta } from './components/pages/SoilPage';

const LANGUAGE_KEY = 'farmguard_lang_v1';

const PROTECTED_PAGES = new Set<PageId>([
  'dashboard',
  'soil',
  'rain',
  'security',
  'disease',
  'planner',
  'profile',
  'admin',
]);

function loadPreferredLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  const raw = window.localStorage.getItem(LANGUAGE_KEY);
  return raw === 'te' || raw === 'hi' ? raw : 'en';
}

function FarmGuardShell() {
  const { authReady, user, profile, isAdmin, profileLoading, logout } = useAuth();
  const [state, setState] = useState<FarmGuardPersistedState>(() => ({
    ...createInitialState(),
    language: loadPreferredLanguage(),
    alerts: [],
  }));
  const [activePage, setActivePage] = useState<PageId>('home');
  const [pendingPage, setPendingPage] = useState<PageId | null>(null);
  const [loginMessage, setLoginMessage] = useState<string | null>(null);
  const [popupAlert, setPopupAlert] = useState<AlertEvent | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [syncReadyUid, setSyncReadyUid] = useState<string | null>(null);
  const [moistureRefreshing, setMoistureRefreshing] = useState(false);
  const [hardwareMeta, setHardwareMeta] = useState<HardwareMoistureMeta>({
    connected: false,
    stale: false,
    deviceId: null,
    board: null,
    rawAdc: null,
    dryAdc: null,
    wetAdc: null,
  });

  const saveTimerRef = useRef<number | null>(null);
  const lastManualWriteRef = useRef<number>(0);

  const language: Language = state.language ?? 'en';
  const t = TRANSLATIONS[language];
  const isAuthenticated = Boolean(user && profile);

  // Persist only UI language preference locally
  useEffect(() => {
    try {
      window.localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = language;
  }, [language]);

  // Load user's private farm state and alerts from Firestore when signed in
  useEffect(() => {
    if (!authReady) return;
    if (!user || !profile || profile.accountStatus === 'suspended') {
      setSyncReadyUid(null);
      setPopupAlert(null);
      stopAlertSound();
      setState((prev) => ({
        ...createInitialState(),
        language: prev.language ?? loadPreferredLanguage(),
        alerts: [],
      }));
      return;
    }

    let active = true;
    const uid = user.uid;
    Promise.all([
      fetchUserFarmState(uid).catch(() => null),
      fetchUserAlerts(uid).catch(() => []),
    ]).then(([remoteState, remoteAlerts]) => {
      if (!active) return;
      const fresh = createInitialState();
      setState((prev) => ({
        ...fresh,
        language: profile.language || prev.language || 'en',
        mode: remoteState?.mode ?? fresh.mode,
        soundMuted: remoteState?.soundMuted ?? fresh.soundMuted,
        sensor: remoteState?.sensor ?? fresh.sensor,
        alerts: remoteAlerts,
      }));
      setSyncReadyUid(uid);
    });

    return () => {
      active = false;
    };
  }, [authReady, user, profile]);

  // Poll real Arduino/ESP32 readings when in Hardware mode, or dynamically update 60–90% every 4s in Demo mode
  const pollHardwareSensor = async (showSpinner = false) => {
    if (showSpinner) setMoistureRefreshing(true);
    try {
      const res = await fetch('/api/sensors/latest');
      if (!res.ok) return;
      const data = (await res.json()) as {
        connected: boolean;
        stale: boolean;
        reading: {
          deviceId: string;
          board: 'UNO' | 'ESP32';
          rawAdc: number | null;
          dryAdc: number;
          wetAdc: number;
          moisturePct: number;
          rainDetected: boolean;
          rainRateMmHr: number;
          animalDetected: boolean;
          detectedAnimal: string | null;
          zone: string | null;
          receivedAt: string;
        } | null;
      };
      if (data.connected && data.reading) {
        const r = data.reading;
        setHardwareMeta({
          connected: true,
          stale: false,
          deviceId: r.deviceId,
          board: r.board,
          rawAdc: r.rawAdc,
          dryAdc: r.dryAdc,
          wetAdc: r.wetAdc,
        });
        setState((prev) => {
          if (prev.mode !== 'hardware') return prev;
          return {
            ...prev,
            sensor: {
              ...prev.sensor,
              moisturePct: r.moisturePct,
              rainDetected: r.rainDetected,
              rainRateMmHr: r.rainRateMmHr,
              updatedAt: r.receivedAt,
              source: 'HARDWARE',
              hardwareConnected: true,
            },
          };
        });
      } else {
        setHardwareMeta({
          connected: false,
          stale: Boolean(data.stale),
          deviceId: data.reading?.deviceId ?? null,
          board: data.reading?.board ?? null,
          rawAdc: data.reading?.rawAdc ?? null,
          dryAdc: data.reading?.dryAdc ?? null,
          wetAdc: data.reading?.wetAdc ?? null,
        });
        setState((prev) => {
          if (prev.mode !== 'hardware') return prev;
          return {
            ...prev,
            sensor: {
              ...prev.sensor,
              source: 'HARDWARE',
              hardwareConnected: false,
            },
          };
        });
      }
    } catch {
      // Leave state unchanged on network hiccup (never invent values)
    } finally {
      if (showSpinner) {
        window.setTimeout(() => setMoistureRefreshing(false), 300);
      }
    }
  };

  useEffect(() => {
    if (state.mode === 'demo') {
      const intervalId = window.setInterval(() => {
        setState((prev) => {
          if (prev.mode !== 'demo') return prev;
          return {
            ...prev,
            sensor: {
              ...prev.sensor,
              moisturePct: generateNextDemoMoisture(prev.sensor.moisturePct),
              updatedAt: new Date().toISOString(),
              source: 'DEMO',
              hardwareConnected: false,
            },
          };
        });
      }, 4000);
      return () => window.clearInterval(intervalId);
    }

    // Hardware mode: poll real sensor endpoint only (zero random generation)
    void pollHardwareSensor(false);
    const intervalId = window.setInterval(() => {
      void pollHardwareSensor(false);
    }, 4000);
    return () => window.clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.mode]);

  // Debounced sync of farmState changes to Firestore (skips rapid 4s demo auto-ticks to conserve quota)
  useEffect(() => {
    if (!user || !profile || profile.accountStatus === 'suspended') return;
    if (syncReadyUid !== user.uid) return;
    if (Date.now() - lastManualWriteRef.current > 2500) return;

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      void saveUserFarmState(user.uid, {
        mode: state.mode,
        soundMuted: state.soundMuted,
        sensor: state.sensor,
      }).catch(() => {});
    }, 1000);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [
    user,
    profile,
    syncReadyUid,
    state.mode,
    state.soundMuted,
    state.sensor,
  ]);

  useEffect(() => {
    if (popupAlert && !state.soundMuted) {
      startRepeatingAlertSound(false);
    } else {
      stopAlertSound();
    }
    return () => {
      stopAlertSound();
    };
  }, [popupAlert, state.soundMuted]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);

  const handleChangeLanguage = (nextLang: Language) => {
    setState((prev) => ({ ...prev, language: nextLang }));
  };

  const handleNavigate = (page: PageId) => {
    if (PROTECTED_PAGES.has(page) && authReady && !user) {
      setPendingPage(page);
      setLoginMessage(
        'Please sign in to access your private FarmGuard dashboard and monitoring history.'
      );
      setActivePage('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (page !== 'login') {
      setLoginMessage(null);
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (defaultTarget?: PageId) => {
    const target = pendingPage ?? defaultTarget ?? 'dashboard';
    setPendingPage(null);
    setLoginMessage(null);
    setActivePage(target === 'login' || target === 'register' ? 'dashboard' : target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    setPopupAlert(null);
    stopAlertSound();
    await logout();
    setState((prev) => ({
      ...createInitialState(),
      language: prev.language ?? 'en',
      alerts: [],
    }));
    setActivePage('home');
    showToast('You have been logged out securely.');
  };

  const persistNewAlert = (newAlert: AlertEvent) => {
    if (!user || !profile) return;
    void createUserAlert(user.uid, newAlert).catch(() => {});
    void logSystemActivity({
      actorUid: user.uid,
      actorName: profile.fullName,
      action: 'ALERT_CREATED',
      detail: `${newAlert.type.toUpperCase()}: ${newAlert.title}`,
    });
  };

  const handleChangeMode = (mode: SensorSourceMode) => {
    lastManualWriteRef.current = Date.now();
    setPopupAlert(null);
    stopAlertSound();
    setState((prev) => ({
      ...prev,
      mode,
      sensor: {
        ...prev.sensor,
        moisturePct:
          mode === 'demo' &&
          (prev.sensor.moisturePct < 60 || prev.sensor.moisturePct > 90)
            ? 74
            : prev.sensor.moisturePct,
        source: mode === 'hardware' ? 'HARDWARE' : 'DEMO',
        hardwareConnected: mode === 'hardware' ? hardwareMeta.connected : false,
        updatedAt: new Date().toISOString(),
      },
    }));
    showToast(mode === 'hardware' ? t.toasts.switchedHw : t.toasts.switchedDemo);
  };

  const handleRefreshMoisture = () => {
    if (state.mode === 'hardware') {
      void pollHardwareSensor(true);
      return;
    }
    setMoistureRefreshing(true);
    setState((prev) => ({
      ...prev,
      sensor: {
        ...prev.sensor,
        moisturePct: generateNextDemoMoisture(prev.sensor.moisturePct),
        updatedAt: new Date().toISOString(),
        source: 'DEMO',
      },
    }));
    window.setTimeout(() => setMoistureRefreshing(false), 320);
  };

  const handleToggleMute = () => {
    lastManualWriteRef.current = Date.now();
    setState((prev) => ({ ...prev, soundMuted: !prev.soundMuted }));
  };

  const handleChangeMoisture = (value: number) => {
    lastManualWriteRef.current = Date.now();
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    setState((prev) => ({
      ...prev,
      sensor: {
        ...prev.sensor,
        moisturePct: clamped,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const handleLogSoilCheck = () => {
    const soil = getSoilStatus(state.sensor.moisturePct);
    const soilRec =
      soil.status === 'Dry'
        ? t.soilRecs.dry
        : soil.status === 'Wet'
        ? t.soilRecs.wet
        : t.soilRecs.moderate;
    const newAlert: AlertEvent = {
      id: `soil-${Date.now()}`,
      type: 'soil',
      title: `${t.alertTypes.soil}: ${t.soilStatus[soil.status]} (${state.sensor.moisturePct}%)`,
      description: soilRec.rec,
      timestamp: new Date().toISOString(),
      acknowledged: soil.severity === 'normal',
      source: 'DEMO',
      severity: soil.severity,
      zone: state.selectedDemoZone,
    };
    setState((prev) => ({
      ...prev,
      alerts: [newAlert, ...prev.alerts].slice(0, 40),
    }));
    persistNewAlert(newAlert);
    playGentleConfirmChime(state.soundMuted);
    showToast(t.toasts.savedSoil(state.sensor.moisturePct));
  };

  const handleToggleRain = () => {
    const now = new Date().toISOString();
    const nextRain = !state.sensor.rainDetected;
    const newAlert: AlertEvent = {
      id: `rain-${Date.now()}`,
      type: 'rain',
      title: nextRain ? t.rainPage.detectedTitle : t.rainPage.clearTitle,
      description: nextRain
        ? t.dashboard.rainWarningDesc
        : t.dashboard.rainClearDesc,
      timestamp: now,
      acknowledged: !nextRain,
      source: 'DEMO',
      severity: nextRain ? 'warning' : 'normal',
      zone: state.selectedDemoZone,
    };
    setState((prev) => ({
      ...prev,
      sensor: {
        ...prev.sensor,
        rainDetected: nextRain,
        rainRateMmHr: nextRain ? 6.4 : 0,
        lastRainAt: nextRain ? now : prev.sensor.lastRainAt,
        updatedAt: now,
      },
      alerts: [newAlert, ...prev.alerts].slice(0, 40),
    }));
    persistNewAlert(newAlert);
    showToast(nextRain ? t.toasts.rainOn : t.toasts.rainOff);
  };

  const handleSelectAnimal = (animal: AnimalType) => {
    setState((prev) => ({ ...prev, selectedDemoAnimal: animal }));
  };

  const handleSelectZone = (zone: string) => {
    setState((prev) => ({ ...prev, selectedDemoZone: zone }));
  };

  const handleTriggerAnimalAlert = () => {
    if (!user) {
      handleNavigate('dashboard');
      return;
    }
    const now = new Date().toISOString();
    const animal = state.selectedDemoAnimal;
    const zone = state.selectedDemoZone;
    const animalLabel = t.animals[animal];
    const zoneLabel = t.zones[zone] ?? zone;
    const newAlert: AlertEvent = {
      id: `animal-${Date.now()}`,
      type: 'animal',
      title: `${t.dashboard.animalDetectedText} (${animalLabel})`,
      description: `${t.popup.warningBody} (${zoneLabel})`,
      timestamp: now,
      acknowledged: false,
      source: 'DEMO',
      severity: 'danger',
      animalType: animal,
      zone,
    };

    setState((prev) => ({
      ...prev,
      mode: 'demo',
      sensor: {
        ...prev.sensor,
        animalDetected: true,
        detectedAnimal: animal,
        detectedZone: zone,
        lastAnimalAt: now,
        updatedAt: now,
        source: 'DEMO',
      },
      alerts: [newAlert, ...prev.alerts].slice(0, 40),
    }));
    persistNewAlert(newAlert);
    setPopupAlert(newAlert);
  };

  const handleClearAnimalStatus = () => {
    setPopupAlert(null);
    stopAlertSound();
    setState((prev) => ({
      ...prev,
      sensor: {
        ...prev.sensor,
        animalDetected: false,
        detectedAnimal: null,
        detectedZone: null,
        updatedAt: new Date().toISOString(),
      },
    }));
    showToast(t.toasts.fieldSafe);
  };

  const handleAcknowledgeAlert = (id: string) => {
    setState((prev) => {
      const updatedAlerts = prev.alerts.map((a) =>
        a.id === id ? { ...a, acknowledged: true } : a
      );
      const stillActiveAnimal = updatedAlerts.some(
        (a) => a.type === 'animal' && !a.acknowledged
      );
      return {
        ...prev,
        sensor: {
          ...prev.sensor,
          animalDetected: stillActiveAnimal
            ? prev.sensor.animalDetected
            : false,
          detectedAnimal: stillActiveAnimal
            ? prev.sensor.detectedAnimal
            : null,
          detectedZone: stillActiveAnimal ? prev.sensor.detectedZone : null,
          updatedAt: new Date().toISOString(),
        },
        alerts: updatedAlerts,
      };
    });
    if (user) {
      void acknowledgeUserAlert(user.uid, id).catch(() => {});
    }
    if (popupAlert?.id === id) {
      setPopupAlert(null);
      stopAlertSound();
    }
    playGentleConfirmChime(state.soundMuted);
    showToast(t.toasts.alertAcked);
  };

  const handleClearAcknowledged = () => {
    const ackIds = state.alerts.filter((a) => a.acknowledged).map((a) => a.id);
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.filter((a) => !a.acknowledged),
    }));
    if (user) {
      ackIds.forEach((id) => {
        void deleteUserAlert(user.uid, id).catch(() => {});
      });
    }
    showToast(t.toasts.clearedAcked);
  };

  const handleResetDemo = () => {
    setPopupAlert(null);
    stopAlertSound();
    const fresh = createInitialState();
    setState((prev) => ({
      ...fresh,
      language: prev.language ?? 'en',
      alerts: prev.alerts,
    }));
    showToast(t.toasts.demoReset);
  };

  const unacknowledgedAnimalCount = isAuthenticated
    ? state.alerts.filter((a) => a.type === 'animal' && !a.acknowledged).length
    : 0;

  // Loading gate while verifying persisted Firebase session
  const waitingForAuth =
    PROTECTED_PAGES.has(activePage) && (!authReady || profileLoading);

  // Suspended account screen
  const isSuspended = Boolean(
    user && profile && profile.accountStatus === 'suspended'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F5] text-[#1A241E]">
      <Navbar
        language={language}
        onChangeLanguage={handleChangeLanguage}
        activePage={activePage}
        onNavigate={handleNavigate}
        unacknowledgedAnimalCount={
          state.mode === 'demo' ? unacknowledgedAnimalCount : 0
        }
        isAuthenticated={isAuthenticated}
        userProfile={profile}
        isAdmin={isAdmin}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {isSuspended && PROTECTED_PAGES.has(activePage) ? (
          <div className="max-w-lg mx-auto px-4 py-20 text-center">
            <div className="bg-white rounded-2xl border border-red-200 p-8 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-700 mx-auto flex items-center justify-center mb-4">
                <Ban className="w-6 h-6" />
              </div>
              <h1 className="font-display text-xl font-bold text-[#1A241E]">
                Account Suspended
              </h1>
              <p className="text-sm text-[#506055] mt-2 leading-relaxed">
                Your FarmGuard account ({profile?.email}) is currently suspended.
                Please contact a FarmGuard administrator if you believe this is
                a mistake.
              </p>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#23533E] text-white text-sm font-semibold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : waitingForAuth ? (
          <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-sm text-[#506055]">
            <Loader2 className="w-6 h-6 animate-spin text-[#1B4332]" />
            <span>Verifying your secure FarmGuard session...</span>
          </div>
        ) : (
          <>
            {activePage === 'home' && (
              <HomePage
                language={language}
                onNavigate={handleNavigate}
                onTriggerDemoAnimal={handleTriggerAnimalAlert}
              />
            )}

            {activePage === 'login' && (
              <LoginPage
                language={language}
                onNavigate={handleNavigate}
                onSuccess={handleAuthSuccess}
                redirectMessage={loginMessage}
              />
            )}

            {activePage === 'register' && (
              <RegisterPage
                language={language}
                onNavigate={handleNavigate}
                onSuccess={() => handleAuthSuccess('dashboard')}
              />
            )}

            {activePage === 'forgot-password' && (
              <ForgotPasswordPage onNavigate={handleNavigate} />
            )}

            {activePage === 'awareness' && <AwarenessPage language={language} />}

            {activePage === 'about' && (
              <AboutPage language={language} onNavigate={handleNavigate} />
            )}

            {PROTECTED_PAGES.has(activePage) && !user && (
              <LoginPage
                language={language}
                onNavigate={handleNavigate}
                onSuccess={handleAuthSuccess}
                redirectMessage="Please sign in to access your private FarmGuard dashboard and monitoring history."
              />
            )}

            {activePage === 'dashboard' && user && profile && (
              <DashboardPage
                language={language}
                mode={state.mode}
                sensor={state.sensor}
                alerts={state.alerts}
                soundMuted={state.soundMuted}
                selectedAnimal={state.selectedDemoAnimal}
                selectedZone={state.selectedDemoZone}
                onChangeMode={handleChangeMode}
                onToggleMute={handleToggleMute}
                onChangeMoisture={handleChangeMoisture}
                onToggleRain={handleToggleRain}
                onSelectAnimal={handleSelectAnimal}
                onSelectZone={handleSelectZone}
                onTriggerAnimalAlert={handleTriggerAnimalAlert}
                onClearAnimalStatus={handleClearAnimalStatus}
                onAcknowledgeAlert={handleAcknowledgeAlert}
                onClearAcknowledged={handleClearAcknowledged}
                onResetDemo={handleResetDemo}
                onNavigate={handleNavigate}
                userProfile={profile}
                isAdmin={isAdmin}
                onLogout={handleLogout}
                hardwareMeta={hardwareMeta}
                moistureRefreshing={moistureRefreshing}
                onRefreshMoisture={handleRefreshMoisture}
              />
            )}

            {activePage === 'soil' && user && profile && (
              <SoilPage
                language={language}
                mode={state.mode}
                sensor={state.sensor}
                hardwareMeta={hardwareMeta}
                refreshing={moistureRefreshing}
                onChangeMode={handleChangeMode}
                onChangeMoisture={handleChangeMoisture}
                onRefreshMoisture={handleRefreshMoisture}
                onLogSoilCheck={handleLogSoilCheck}
              />
            )}

            {activePage === 'rain' && user && profile && (
              <RainPage
                language={language}
                mode={state.mode}
                sensor={state.sensor}
                alerts={state.alerts}
                onToggleRain={handleToggleRain}
                onAcknowledgeAlert={handleAcknowledgeAlert}
                onClearAcknowledged={handleClearAcknowledged}
              />
            )}

            {activePage === 'security' && user && profile && (
              <SecurityPage
                language={language}
                mode={state.mode}
                sensor={state.sensor}
                alerts={state.alerts}
                soundMuted={state.soundMuted}
                selectedAnimal={state.selectedDemoAnimal}
                selectedZone={state.selectedDemoZone}
                onSelectAnimal={handleSelectAnimal}
                onSelectZone={handleSelectZone}
                onTriggerAnimalAlert={handleTriggerAnimalAlert}
                onClearAnimalStatus={handleClearAnimalStatus}
                onToggleMute={handleToggleMute}
                onAcknowledgeAlert={handleAcknowledgeAlert}
                onClearAcknowledged={handleClearAcknowledged}
              />
            )}

            {activePage === 'disease' && user && profile && (
              <DiseaseDetectionPage
                language={language}
                userUid={user.uid}
                userName={profile.fullName}
              />
            )}

            {activePage === 'planner' && user && profile && (
              <FarmPlannerPage
                language={language}
                userUid={user.uid}
                userName={profile.fullName}
                defaultVillage={profile.village}
                defaultState={profile.state}
              />
            )}

            {activePage === 'profile' && user && profile && (
              <ProfilePage
                language={language}
                onChangeLanguage={handleChangeLanguage}
                onNavigate={handleNavigate}
                onLogout={handleLogout}
              />
            )}

            {activePage === 'admin' && user && profile && (
              <AdminPage language={language} />
            )}

            {/* Authenticated but profile still missing fallback */}
            {PROTECTED_PAGES.has(activePage) && user && !profile && !profileLoading && (
              <div className="max-w-md mx-auto px-4 py-20 text-center">
                <div className="bg-white rounded-2xl border border-[#E1E6DE] p-8">
                  <ShieldCheck className="w-10 h-10 text-[#1B4332] mx-auto mb-3" />
                  <h2 className="font-display text-lg font-bold">
                    Setting up your profile...
                  </h2>
                  <p className="text-sm text-[#506055] mt-2">
                    We could not load your profile record right now. Please sign
                    out and sign back in.
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="mt-5 px-4 py-2 rounded-lg bg-[#1B4332] text-white text-sm font-semibold cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <Footer language={language} onNavigate={handleNavigate} />

      {popupAlert && isAuthenticated && (
        <AlertPopup
          language={language}
          alert={popupAlert}
          soundMuted={state.soundMuted}
          onToggleMute={handleToggleMute}
          onAcknowledge={handleAcknowledgeAlert}
          onViewMonitoring={() => {
            setPopupAlert(null);
            stopAlertSound();
            handleNavigate('dashboard');
          }}
          onClosePopup={() => {
            setPopupAlert(null);
            stopAlertSound();
          }}
        />
      )}

      <FarmGuardChatbot
        appLanguage={language}
        isAuthenticated={isAuthenticated}
        userUid={user?.uid ?? null}
        profile={profile}
        mode={state.mode}
        sensor={state.sensor}
        alerts={state.alerts}
        onNavigate={handleNavigate}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-40 max-w-sm px-4 py-3 rounded-xl bg-[#1B4332] text-white text-sm font-medium shadow-lg flex items-center gap-2.5 animate-fade-up"
        >
          <CheckCircle2 className="w-4 h-4 text-[#95D5B2] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <FarmGuardShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
