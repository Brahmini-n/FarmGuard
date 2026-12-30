import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CloudRain,
  Compass,
  Cpu,
  Droplets,
  Info,
  LogOut,
  MapPin,
  PawPrint,
  RefreshCw,
  RotateCcw,
  ScanSearch,
  ShieldCheck,
  User,
  Volume2,
  VolumeX,
  Clock,
} from 'lucide-react';
import {
  ANIMAL_TYPES,
  ESP32_SAMPLE_PAYLOAD,
  FIELD_ZONES,
  formatDateTime,
  getDetailedMoistureStatus,
  getSoilStatus,
} from '../../data/farmData';
import { SoilMoistureMeter } from '../SoilMoistureMeter';
import type { HardwareMoistureMeta } from './SoilPage';
import { DISEASE_STRINGS } from '../../i18n/diseaseStrings';
import { TRANSLATIONS } from '../../i18n/translations';
import type {
  AlertEvent,
  AnimalType,
  Language,
  PageId,
  SensorSnapshot,
  SensorSourceMode,
  UserProfile,
} from '../../types/farmguard';
import { RecentAlertsPanel } from '../RecentAlertsPanel';

interface DashboardPageProps {
  language: Language;
  mode: SensorSourceMode;
  sensor: SensorSnapshot;
  alerts: AlertEvent[];
  soundMuted: boolean;
  selectedAnimal: AnimalType;
  selectedZone: string;
  onChangeMode: (mode: SensorSourceMode) => void;
  onToggleMute: () => void;
  onChangeMoisture: (value: number) => void;
  onToggleRain: () => void;
  onSelectAnimal: (animal: AnimalType) => void;
  onSelectZone: (zone: string) => void;
  onTriggerAnimalAlert: () => void;
  onClearAnimalStatus: () => void;
  onAcknowledgeAlert: (id: string) => void;
  onClearAcknowledged: () => void;
  onResetDemo: () => void;
  onNavigate: (page: PageId) => void;
  userProfile?: UserProfile | null;
  isAdmin?: boolean;
  onLogout?: () => Promise<void>;
  hardwareMeta?: HardwareMoistureMeta;
  moistureRefreshing?: boolean;
  onRefreshMoisture?: () => void;
}

export function DashboardPage({
  language,
  mode,
  sensor,
  alerts,
  soundMuted,
  selectedAnimal,
  selectedZone,
  onChangeMode,
  onToggleMute,
  onChangeMoisture,
  onToggleRain,
  onSelectAnimal,
  onSelectZone,
  onTriggerAnimalAlert,
  onClearAnimalStatus,
  onAcknowledgeAlert,
  onClearAcknowledged,
  onResetDemo,
  onNavigate,
  userProfile,
  isAdmin,
  onLogout,
  hardwareMeta,
  moistureRefreshing = false,
  onRefreshMoisture,
}: DashboardPageProps) {
  const t = TRANSLATIONS[language];
  const [switchingMode, setSwitchingMode] = useState(false);
  const [showHardwareSpec, setShowHardwareSpec] = useState(false);

  const isHardware = mode === 'hardware';
  const liveSensorConnected = isHardware && Boolean(hardwareMeta?.connected);
  const soil = getSoilStatus(sensor.moisturePct);
  const detailedMoisture = getDetailedMoistureStatus(sensor.moisturePct);
  const soilRec =
    soil.status === 'Dry'
      ? t.soilRecs.dry
      : soil.status === 'Wet'
      ? t.soilRecs.wet
      : t.soilRecs.moderate;

  const unackCount = alerts.filter((a) => !a.acknowledged).length;
  const activeDanger =
    !isHardware &&
    (sensor.animalDetected ||
      (unackCount > 0 &&
        alerts.some((a) => !a.acknowledged && a.type === 'animal')));

  const handleModeSwitch = (next: SensorSourceMode) => {
    if (next === mode) return;
    setSwitchingMode(true);
    window.setTimeout(() => {
      onChangeMode(next);
      setSwitchingMode(false);
    }, 280);
  };

  const soilCardTone = isHardware
    ? liveSensorConnected
      ? 'border-blue-300 bg-white'
      : 'border-[#E1E6DE] bg-white'
    : detailedMoisture.tier === 'high'
    ? 'border-blue-300 bg-white'
    : detailedMoisture.tier === 'good'
    ? 'border-teal-300 bg-white'
    : detailedMoisture.tier === 'moderate'
    ? 'border-[#2D6A4F]/40 bg-white'
    : 'border-amber-300 bg-white';

  const soilBarColor = detailedMoisture.barClass;

  const animalCardTone = isHardware
    ? 'border-[#E1E6DE] bg-white'
    : sensor.animalDetected
    ? 'border-red-400 bg-red-50/40'
    : 'border-[#2D6A4F]/40 bg-white';

  const rainCardTone = isHardware
    ? 'border-[#E1E6DE] bg-white'
    : sensor.rainDetected
    ? 'border-amber-400 bg-amber-50/40'
    : 'border-[#2D6A4F]/40 bg-white';

  const securityTone = isHardware
    ? 'border-[#E1E6DE] bg-white'
    : activeDanger
    ? 'border-red-400 bg-red-50/35'
    : sensor.rainDetected || soil.severity !== 'normal'
    ? 'border-amber-300 bg-amber-50/25'
    : 'border-[#2D6A4F]/40 bg-white';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8 animate-fade-up">
      {/* Personalized Welcome Banner */}
      {userProfile && (
        <div className="rounded-2xl bg-[#1B4332] text-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#40916C] text-white flex items-center justify-center font-display text-xl font-bold shrink-0">
              {(userProfile.fullName || 'F').charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg sm:text-xl font-bold">
                  Welcome, {userProfile.fullName}
                </h2>
                <span className="px-2 py-0.5 rounded bg-white/15 text-[11px] font-semibold">
                  {isAdmin ? 'Admin' : 'Farmer'}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#CBE3D4]">
                <span>{userProfile.email}</span>
                {(userProfile.village || userProfile.state) && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#95D5B2]" />
                    {[userProfile.village, userProfile.state]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/12 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span>Profile</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#7F5539] hover:bg-[#936647] text-white text-xs font-semibold cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Panel</span>
              </button>
            )}
            {onLogout && (
              <button
                type="button"
                onClick={() => void onLogout()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-[#1B4332] hover:bg-[#E7F3EC] text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Header & Controls */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold text-[#7F5539] mb-1">
            {isHardware ? t.dashboard.kickerHardware : t.dashboard.kickerDemo}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A241E] tracking-tight">
            {t.dashboard.title}
          </h1>
          <p className="text-sm text-[#506055] mt-1 max-w-2xl">
            {t.dashboard.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="inline-flex items-center p-1 rounded-xl bg-[#E8ECE6] border border-[#DCE1D9]"
            role="group"
            aria-label="Sensor data source mode"
          >
            <button
              type="button"
              onClick={() => handleModeSwitch('demo')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !isHardware
                  ? 'bg-white text-[#1B4332] shadow-sm'
                  : 'text-[#506055] hover:text-[#1B4332]'
              }`}
            >
              {t.common.demoMode}
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('hardware')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isHardware
                  ? 'bg-white text-[#1B4332] shadow-sm'
                  : 'text-[#506055] hover:text-[#1B4332]'
              }`}
            >
              {t.common.hardwareMode}
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#E1E6DE] bg-white hover:bg-[#F2F8F4] text-xs font-semibold text-[#1A241E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {soundMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-[#506055]" />
                <span>{t.common.soundMuted}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-[#1B4332]" />
                <span>{t.common.soundOn}</span>
              </>
            )}
          </button>

          {!isHardware && (
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#E1E6DE] bg-white hover:bg-[#FBF7F3] text-xs font-semibold text-[#6B442A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.common.resetDemo}</span>
            </button>
          )}
        </div>
      </div>

      {/* Mode Banner */}
      {isHardware ? (
        <div className="rounded-2xl bg-[#FBF7F3] border border-[#DFCDBE] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#7F5539] text-white flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#1A241E]">
                {t.dashboard.hwBannerTitle}
              </h2>
              <p className="text-sm text-[#506055] mt-1 max-w-2xl">
                {t.dashboard.hwBannerDesc}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowHardwareSpec((s) => !s)}
              className="px-4 py-2 rounded-lg border border-[#7F5539]/30 bg-white hover:bg-[#F5EDE6] text-xs font-semibold text-[#6B442A] cursor-pointer"
            >
              {showHardwareSpec
                ? t.common.hideEsp32Schema
                : t.common.viewEsp32Schema}
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('demo')}
              className="px-4 py-2 rounded-lg bg-[#1B4332] hover:bg-[#23533E] text-white text-xs font-semibold cursor-pointer"
            >
              {t.common.switchToDemo}
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#E1E6DE] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#E7F3EC] text-[#1B4332] flex items-center justify-center shrink-0 mt-0.5">
              <Info className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#1A241E]">
                {t.dashboard.demoBannerTitle}
              </div>
              <p className="text-xs text-[#506055] mt-0.5">
                {t.dashboard.demoBannerDescPrefix}
                <strong>{t.dashboard.demoBannerDescStrong}</strong>
                {t.dashboard.demoBannerDescSuffix}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedAnimal}
              onChange={(e) => onSelectAnimal(e.target.value as AnimalType)}
              aria-label={t.securityPage.animalTypeLabel}
              className="px-3 py-2 rounded-lg border border-[#E1E6DE] bg-[#F7F8F5] text-xs font-medium text-[#1A241E] focus:outline-none focus:border-[#2D6A4F]"
            >
              {ANIMAL_TYPES.map((animal) => (
                <option key={animal} value={animal}>
                  {t.animals[animal]}
                </option>
              ))}
            </select>

            <select
              value={selectedZone}
              onChange={(e) => onSelectZone(e.target.value)}
              aria-label={t.securityPage.zoneLabel}
              className="px-3 py-2 rounded-lg border border-[#E1E6DE] bg-[#F7F8F5] text-xs font-medium text-[#1A241E] focus:outline-none focus:border-[#2D6A4F]"
            >
              {FIELD_ZONES.map((zone) => (
                <option key={zone} value={zone}>
                  {t.zones[zone] ?? zone}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onTriggerAnimalAlert}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <PawPrint className="w-4 h-4" />
              <span>{t.dashboard.demoAnimalAlertBtn}</span>
            </button>
          </div>
        </div>
      )}

      {/* ESP32 Schema Drawer */}
      {showHardwareSpec && (
        <div className="rounded-2xl bg-[#0F291E] text-[#E7F3EC] p-6 border border-[#1B4332]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="font-display text-sm font-bold text-white">
                {t.dashboard.hwSpecTitle}
              </h3>
              <p className="text-xs text-[#A8C9B5] mt-0.5">
                {t.dashboard.hwSpecDesc}
              </p>
            </div>
            <span className="font-mono text-[11px] text-[#95D5B2]">
              {t.common.noLiveSensor}
            </span>
          </div>
          <pre className="p-4 rounded-xl bg-[#0A1C14] border border-[#23533E] text-xs font-mono text-[#D4E6DA] overflow-x-auto leading-relaxed">
            {ESP32_SAMPLE_PAYLOAD}
          </pre>
        </div>
      )}

      {/* Monitoring Cards Grid */}
      {switchingMode ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[0, 1, 2, 3].map((k) => (
            <div
              key={k}
              className="h-60 rounded-2xl bg-white border border-[#E1E6DE] p-6 animate-pulse"
            >
              <div className="h-4 w-32 bg-[#E8ECE6] rounded mb-4" />
              <div className="h-8 w-24 bg-[#E8ECE6] rounded mb-6" />
              <div className="h-3 w-full bg-[#F2F4F0] rounded mb-2" />
              <div className="h-3 w-2/3 bg-[#F2F4F0] rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* A. Soil Moisture */}
          <article
            className={`rounded-2xl border p-6 flex flex-col justify-between transition-colors ${soilCardTone}`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      isHardware && !liveSensorConnected
                        ? 'bg-[#F2F4F0] text-[#506055]'
                        : detailedMoisture.tier === 'high'
                        ? 'bg-blue-100 text-blue-700'
                        : detailedMoisture.tier === 'good'
                        ? 'bg-teal-100 text-teal-800'
                        : 'bg-[#E7F3EC] text-[#1B4332]'
                    }`}
                  >
                    <Droplets className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-base font-bold text-[#1A241E]">
                      {t.dashboard.soilCardTitle}
                    </h2>
                    <div className="text-xs text-[#506055]">
                      {isHardware
                        ? liveSensorConnected
                          ? `${hardwareMeta?.board ?? 'ESP32'} · ${hardwareMeta?.deviceId ?? 'NODE-01'}`
                          : t.dashboard.soilCardSubHw
                        : 'Auto-updating every 4s (60–90%)'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full border ${
                      isHardware
                        ? 'bg-blue-50 text-blue-900 border-blue-200'
                        : 'bg-[#E7F3EC] text-[#1B4332] border-[#B7DBC6]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isHardware
                          ? liveSensorConnected
                            ? 'bg-blue-600 animate-pulse'
                            : 'bg-slate-400'
                          : 'bg-[#2D6A4F] animate-pulse'
                      }`}
                    />
                    {isHardware ? 'LIVE SENSOR' : 'DEMO DATA'}
                  </span>
                  {onRefreshMoisture && (
                    <button
                      type="button"
                      onClick={onRefreshMoisture}
                      disabled={moistureRefreshing}
                      title="Refresh soil moisture"
                      aria-label="Refresh soil moisture"
                      className="w-7 h-7 rounded-lg border border-[#DCE5DA] bg-[#F7F9F8] hover:bg-[#E7F3EC] text-[#1B4332] flex items-center justify-center cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${moistureRefreshing ? 'animate-spin' : ''}`}
                      />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row items-center gap-5">
                <SoilMoistureMeter
                  value={sensor.moisturePct}
                  isOffline={isHardware && !liveSensorConnected}
                  offlineLabel="No sensor"
                  size="sm"
                />

                <div className="flex-1 w-full space-y-2.5 text-center sm:text-left">
                  {isHardware && !liveSensorConnected ? (
                    <p className="text-xs text-[#506055] leading-relaxed">
                      Waiting for real Arduino UNO / ESP32 data. No random values are generated in Live Sensor mode.
                    </p>
                  ) : (
                    <>
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-md border text-xs font-bold ${detailedMoisture.badgeClass}`}
                      >
                        {detailedMoisture.label}
                      </span>
                      <p className={`text-xs font-semibold ${detailedMoisture.textClass}`}>
                        {detailedMoisture.recommendation}
                      </p>
                      <div className="h-2.5 w-full rounded-full bg-[#E5ECE7] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ease-out ${soilBarColor}`}
                          style={{ width: `${sensor.moisturePct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] font-mono text-[#506055] tabular-nums">
                        <span>60%</span>
                        <span>70%</span>
                        <span>85%</span>
                        <span>90%</span>
                      </div>
                    </>
                  )}
                  <div className="inline-flex items-center gap-1 text-[11px] text-[#506055]">
                    <Clock className="w-3 h-3 text-[#2D6A4F]" />
                    <span className="font-mono tabular-nums">
                      {formatDateTime(sensor.updatedAt, language)}
                    </span>
                  </div>
                </div>
              </div>

              {!isHardware && (
                <div className="mt-4 pt-3 border-t border-[#E1E6DE]">
                  <label
                    htmlFor="dashboard-soil-slider"
                    className="flex items-center justify-between text-xs text-[#506055] mb-1.5"
                  >
                    <span>{t.dashboard.soilSliderLabel}</span>
                    <span className="font-mono tabular-nums font-semibold text-[#1A241E]">
                      {sensor.moisturePct}%
                    </span>
                  </label>
                  <input
                    id="dashboard-soil-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={sensor.moisturePct}
                    onChange={(e) => onChangeMoisture(Number(e.target.value))}
                    className="w-full accent-[#0D9488] cursor-pointer"
                  />
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('soil')}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:text-[#0284C7] cursor-pointer"
            >
              <span>{t.dashboard.soilOpenLink}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </article>

          {/* B. Animal Detection */}
          <article
            className={`rounded-2xl border p-6 flex flex-col justify-between transition-colors ${animalCardTone}`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      isHardware
                        ? 'bg-[#F2F4F0] text-[#506055]'
                        : sensor.animalDetected
                        ? 'bg-red-600 text-white'
                        : 'bg-[#E7F3EC] text-[#1B4332]'
                    }`}
                  >
                    <PawPrint className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-base font-bold text-[#1A241E]">
                      {t.dashboard.animalCardTitle}
                    </h2>
                    <div className="text-xs text-[#506055]">
                      {isHardware
                        ? t.dashboard.animalCardSubHw
                        : t.dashboard.animalCardSubDemo}
                    </div>
                  </div>
                </div>

                {!isHardware && (
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-md shrink-0 ${
                      sensor.animalDetected
                        ? 'bg-red-100 text-red-800'
                        : 'bg-[#E7F3EC] text-[#1B4332]'
                    }`}
                  >
                    {sensor.animalDetected ? t.common.danger : t.common.safe}
                  </span>
                )}
              </div>

              {isHardware ? (
                <div className="mt-6 py-5 border-y border-dashed border-[#DCE1D9]">
                  <div className="font-display text-xl font-bold text-[#7A877E]">
                    {t.dashboard.hwWaiting}
                  </div>
                  <p className="text-xs text-[#506055] mt-1">
                    {t.dashboard.animalHwEmpty}
                  </p>
                </div>
              ) : (
                <>
                  <div className="mt-5">
                    <div
                      className={`font-display text-2xl sm:text-3xl font-bold flex items-center gap-2 ${
                        sensor.animalDetected
                          ? 'text-red-700'
                          : 'text-[#1B4332]'
                      }`}
                    >
                      {sensor.animalDetected ? (
                        <>
                          <AlertTriangle className="w-7 h-7 shrink-0" />
                          <span>{t.dashboard.animalDetectedText}</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-7 h-7 shrink-0" />
                          <span>{t.dashboard.noAnimalText}</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-[#506055] mt-2">
                      {sensor.animalDetected
                        ? `${sensor.detectedAnimal ? t.animals[sensor.detectedAnimal] : t.popup.unidentified} · ${sensor.detectedZone ? (t.zones[sensor.detectedZone] ?? sensor.detectedZone) : ''}. ${t.dashboard.animalDetectedSuffix}`
                        : t.dashboard.animalSafeDesc}
                    </p>
                  </div>

                  <div className="mt-4 p-3.5 rounded-xl bg-[#F7F8F5] border border-[#E1E6DE] text-xs space-y-1">
                    <div className="text-[#506055]">
                      {t.dashboard.lastDetectionLabel}
                    </div>
                    <div className="font-mono font-semibold text-[#1A241E] tabular-nums">
                      {formatDateTime(sensor.lastAnimalAt, language)}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onTriggerAnimalAlert}
                      className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {t.dashboard.simulateIntrusionBtn}
                    </button>
                    {sensor.animalDetected && (
                      <button
                        type="button"
                        onClick={onClearAnimalStatus}
                        className="px-3.5 py-2 rounded-lg border border-[#E1E6DE] bg-white hover:bg-[#F2F8F4] text-[#1B4332] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {t.common.markFieldSafe}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('security')}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:text-[#2D6A4F] cursor-pointer"
            >
              <span>{t.dashboard.securityOpenLink}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </article>

          {/* C. Rain Detection */}
          <article
            className={`rounded-2xl border p-6 flex flex-col justify-between transition-colors ${rainCardTone}`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      isHardware
                        ? 'bg-[#F2F4F0] text-[#506055]'
                        : sensor.rainDetected
                        ? 'bg-amber-500 text-white'
                        : 'bg-[#E7F3EC] text-[#1B4332]'
                    }`}
                  >
                    <CloudRain className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-base font-bold text-[#1A241E]">
                      {t.dashboard.rainCardTitle}
                    </h2>
                    <div className="text-xs text-[#506055]">
                      {isHardware
                        ? t.dashboard.rainCardSubHw
                        : t.dashboard.rainCardSubDemo}
                    </div>
                  </div>
                </div>

                {!isHardware && (
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-md shrink-0 ${
                      sensor.rainDetected
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-[#E7F3EC] text-[#1B4332]'
                    }`}
                  >
                    {sensor.rainDetected ? t.common.warning : t.common.clear}
                  </span>
                )}
              </div>

              {isHardware ? (
                <div className="mt-6 py-5 border-y border-dashed border-[#DCE1D9]">
                  <div className="font-display text-xl font-bold text-[#7A877E]">
                    {t.dashboard.hwWaiting}
                  </div>
                  <p className="text-xs text-[#506055] mt-1">
                    {t.dashboard.rainHwEmpty}
                  </p>
                </div>
              ) : (
                <>
                  <div className="mt-5">
                    <div
                      className={`font-display text-2xl sm:text-3xl font-bold ${
                        sensor.rainDetected
                          ? 'text-amber-800'
                          : 'text-[#1B4332]'
                      }`}
                    >
                      {sensor.rainDetected
                        ? t.dashboard.rainDetectedText
                        : t.dashboard.noRainText}
                    </div>
                    <p className="text-sm text-[#506055] mt-2 leading-relaxed">
                      {sensor.rainDetected
                        ? t.dashboard.rainWarningDesc
                        : t.dashboard.rainClearDesc}
                    </p>
                  </div>

                  <div className="mt-4 p-3.5 rounded-xl bg-[#F7F8F5] border border-[#E1E6DE] text-xs space-y-1">
                    <div className="text-[#506055]">
                      {t.dashboard.lastRainLabel}
                    </div>
                    <div className="font-mono font-semibold text-[#1A241E] tabular-nums">
                      {formatDateTime(sensor.lastRainAt, language)}
                    </div>
                  </div>

                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={onToggleRain}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        sensor.rainDetected
                          ? 'bg-[#1B4332] hover:bg-[#23533E] text-white'
                          : 'bg-amber-600 hover:bg-amber-700 text-white'
                      }`}
                    >
                      {sensor.rainDetected
                        ? t.dashboard.setWeatherClear
                        : t.dashboard.simulateRainBtn}
                    </button>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('rain')}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:text-[#2D6A4F] cursor-pointer"
            >
              <span>{t.dashboard.rainOpenLink}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </article>

          {/* D. Farm Security */}
          <article
            className={`rounded-2xl border p-6 flex flex-col justify-between transition-colors ${securityTone}`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      isHardware
                        ? 'bg-[#F2F4F0] text-[#506055]'
                        : activeDanger
                        ? 'bg-red-100 text-red-700'
                        : sensor.rainDetected || soil.severity !== 'normal'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-[#E7F3EC] text-[#1B4332]'
                    }`}
                  >
                    <ShieldCheck className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-base font-bold text-[#1A241E]">
                      {t.dashboard.secCardTitle}
                    </h2>
                    <div className="text-xs text-[#506055]">
                      {t.dashboard.secCardSub}
                    </div>
                  </div>
                </div>

                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-md shrink-0 ${
                    isHardware
                      ? 'bg-[#F2F4F0] text-[#506055]'
                      : activeDanger
                      ? 'bg-red-100 text-red-800'
                      : sensor.rainDetected || soil.severity !== 'normal'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-[#E7F3EC] text-[#1B4332]'
                  }`}
                >
                  {isHardware
                    ? t.common.offline
                    : activeDanger
                    ? t.common.actionNeeded
                    : sensor.rainDetected || soil.severity !== 'normal'
                    ? t.common.attention
                    : t.common.protected}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[#F7F8F5] border border-[#E1E6DE]">
                  <div className="text-xs text-[#506055]">
                    {t.dashboard.unreviewedAlerts}
                  </div>
                  <div className="font-mono text-2xl font-bold text-[#1A241E] tabular-nums mt-0.5">
                    {isHardware ? '—' : unackCount}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F7F8F5] border border-[#E1E6DE]">
                  <div className="text-xs text-[#506055]">
                    {t.dashboard.loggedEvents}
                  </div>
                  <div className="font-mono text-2xl font-bold text-[#1A241E] tabular-nums mt-0.5">
                    {alerts.length}
                  </div>
                </div>
              </div>

              <div className="mt-4 text-sm text-[#506055] leading-relaxed">
                {isHardware ? (
                  <span>{t.dashboard.secHwDesc}</span>
                ) : activeDanger ? (
                  <span className="font-semibold text-red-700">
                    {t.dashboard.secDangerDesc}
                  </span>
                ) : sensor.rainDetected || soil.severity !== 'normal' ? (
                  <span className="font-medium text-amber-900">
                    {t.dashboard.secWarnDesc}
                  </span>
                ) : (
                  <span className="font-medium text-[#1B4332]">
                    {t.dashboard.secSafeDesc}{' '}
                    <span className="font-mono text-xs tabular-nums">
                      {formatDateTime(sensor.updatedAt, language)}
                    </span>
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHardwareSpec((s) => !s)}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7F5539] hover:text-[#6B442A] cursor-pointer"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>
                {showHardwareSpec
                  ? t.dashboard.hideArduinoLink
                  : t.dashboard.inspectArduinoLink}
              </span>
            </button>
          </article>
        </div>
      )}

      {/* E. AI Tools Feature Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <article className="rounded-2xl border border-[#C9DEC9] bg-gradient-to-br from-[#F2F8F4] via-white to-[#F7FAF6] p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start gap-4">
            <span className="w-12 h-12 rounded-xl bg-[#1B4332] text-white flex items-center justify-center shrink-0">
              <ScanSearch className="w-6 h-6" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#1A241E]">
                {DISEASE_STRINGS[language].dashboardCardTitle}
              </h2>
              <p className="text-xs font-semibold text-[#2D6A4F] mt-0.5">
                {DISEASE_STRINGS[language].dashboardCardSub}
              </p>
              <p className="text-sm text-[#506055] mt-2 leading-relaxed">
                {DISEASE_STRINGS[language].dashboardCardDesc}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('disease')}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1B4332] hover:bg-[#23533E] text-white text-sm font-semibold transition-colors whitespace-nowrap self-start cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2D6A4F]"
          >
            <span>{DISEASE_STRINGS[language].dashboardCardBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </article>

        <article className="rounded-2xl border border-[#DFCDBE] bg-gradient-to-br from-[#FBF7F3] via-white to-[#F7FAF6] p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start gap-4">
            <span className="w-12 h-12 rounded-xl bg-[#7F5539] text-white flex items-center justify-center shrink-0">
              <Compass className="w-6 h-6" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#1A241E]">
                AI Smart Farm Planner
              </h2>
              <p className="text-xs font-semibold text-[#7F5539] mt-0.5">
                Integrated Farming Land Designer
              </p>
              <p className="text-sm text-[#506055] mt-2 leading-relaxed">
                Plan crops, dairy, poultry, fish pond, orchard, and compost on your exact land size with an interactive top-view blueprint and PDF report.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('planner')}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#7F5539] hover:bg-[#6B442A] text-white text-sm font-semibold transition-colors whitespace-nowrap self-start cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#7F5539]"
          >
            <span>Open Farm Planner</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </article>
      </div>

      {/* Persistent Alert History */}
      <RecentAlertsPanel
        language={language}
        alerts={alerts}
        onAcknowledge={onAcknowledgeAlert}
        onClearAcknowledged={onClearAcknowledged}
      />
    </div>
  );
}
