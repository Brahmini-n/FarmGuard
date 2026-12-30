import {
  AlertTriangle,
  CloudRain,
  PackageCheck,
  ShieldCheck,
  Sun,
  Umbrella,
} from 'lucide-react';
import { FARM_IMAGES, formatDateTime } from '../../data/farmData';
import { TRANSLATIONS } from '../../i18n/translations';
import type {
  AlertEvent,
  Language,
  SensorSnapshot,
  SensorSourceMode,
} from '../../types/farmguard';
import { RecentAlertsPanel } from '../RecentAlertsPanel';
import { SafeImage } from '../SafeImage';

interface RainPageProps {
  language: Language;
  mode: SensorSourceMode;
  sensor: SensorSnapshot;
  alerts: AlertEvent[];
  onToggleRain: () => void;
  onAcknowledgeAlert: (id: string) => void;
  onClearAcknowledged: () => void;
}

export function RainPage({
  language,
  mode,
  sensor,
  alerts,
  onToggleRain,
  onAcknowledgeAlert,
  onClearAcknowledged,
}: RainPageProps) {
  const t = TRANSLATIONS[language];
  const isHardware = mode === 'hardware';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-10 animate-fade-up">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <p className="text-xs font-semibold text-[#7F5539] mb-2">
            {t.rainPage.kicker} ·{' '}
            {isHardware ? t.soilPage.hwNote : t.soilPage.demoNote}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A241E] tracking-tight">
            {t.rainPage.title}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#506055] leading-relaxed max-w-2xl">
            {t.rainPage.intro}
          </p>

          <div
            className={`mt-6 p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              isHardware
                ? 'bg-[#FBF7F3] border-[#E6DCD2]'
                : sensor.rainDetected
                ? 'bg-amber-50 border-amber-300'
                : 'bg-[#F2F8F4] border-[#CBE3D4]'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <span
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  isHardware
                    ? 'bg-[#E6DCD2] text-[#6B442A]'
                    : sensor.rainDetected
                    ? 'bg-amber-500 text-white'
                    : 'bg-[#1B4332] text-white'
                }`}
              >
                {sensor.rainDetected ? (
                  <CloudRain className="w-6 h-6" />
                ) : (
                  <Sun className="w-6 h-6" />
                )}
              </span>
              <div>
                <div className="font-display text-lg font-bold text-[#1A241E]">
                  {isHardware
                    ? t.rainPage.offlineTitle
                    : sensor.rainDetected
                    ? t.rainPage.detectedTitle
                    : t.rainPage.clearTitle}
                </div>
                <p className="text-xs sm:text-sm text-[#506055] mt-0.5">
                  {isHardware
                    ? t.rainPage.offlineDesc
                    : sensor.rainDetected
                    ? t.rainPage.detectedDesc
                    : `${t.rainPage.clearDescPrefix} ${formatDateTime(sensor.lastRainAt, language)}`}
                </p>
              </div>
            </div>

            {!isHardware && (
              <button
                type="button"
                onClick={onToggleRain}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  sensor.rainDetected
                    ? 'bg-[#1B4332] hover:bg-[#23533E] text-white'
                    : 'bg-amber-600 hover:bg-amber-700 text-white'
                }`}
              >
                {sensor.rainDetected
                  ? t.rainPage.stopRainBtn
                  : t.rainPage.simulateRainBtn}
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E1E6DE] min-h-[260px] bg-[#E7F3EC]">
          <SafeImage
            src={FARM_IMAGES.rainField}
            alt="Indian paddy and chilli agricultural fields during monsoon rainfall"
            fallbackTitle={t.nav.rain}
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {!isHardware && sensor.rainDetected && (
        <section className="rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 text-white p-5 sm:p-6 flex items-start gap-3.5 shadow-sm">
          <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-semibold tracking-wider text-amber-100">
              {t.rainPage.activeBannerTag}
            </div>
            <h2 className="font-display text-lg font-bold mt-0.5">
              {t.rainPage.activeBannerTitle}
            </h2>
            <p className="text-sm text-amber-50 mt-1 leading-relaxed">
              {t.rainPage.activeBannerDesc}
            </p>
          </div>
        </section>
      )}

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E1E6DE] p-6 sm:p-7">
          <div className="flex items-center gap-2.5 text-[#1B4332] mb-4">
            <Umbrella className="w-5 h-5" />
            <h2 className="font-display text-lg font-bold text-[#1A241E]">
              {t.rainPage.actionsTitle}
            </h2>
          </div>
          <ul className="space-y-3.5 text-sm text-[#506055] leading-relaxed">
            {t.rainPage.actions.map((item) => (
              <li key={item.strong} className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#2D6A4F] shrink-0 mt-1" />
                <span>
                  <strong className="text-[#1A241E]">{item.strong}</strong>{' '}
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E1E6DE] p-6 sm:p-7">
          <div className="flex items-center gap-2.5 text-[#7F5539] mb-4">
            <PackageCheck className="w-5 h-5" />
            <h2 className="font-display text-lg font-bold text-[#1A241E]">
              {t.rainPage.harvestTitle}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {t.rainPage.harvestTips.map((item) => (
              <div
                key={item.title}
                className="p-4 rounded-xl bg-[#FBF7F3] border border-[#E6DCD2]"
              >
                <h3 className="font-display text-sm font-bold text-[#1A241E]">
                  {item.title}
                </h3>
                <p className="text-xs text-[#506055] leading-relaxed mt-1.5">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <RecentAlertsPanel
        language={language}
        alerts={alerts}
        onAcknowledge={onAcknowledgeAlert}
        onClearAcknowledged={onClearAcknowledged}
        title={t.alertsPanel.rainTitle}
        initialFilter="rain"
      />
    </div>
  );
}
