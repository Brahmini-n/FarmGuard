import {
  AlertTriangle,
  CheckCircle2,
  PawPrint,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ANIMAL_TYPES,
  FARM_IMAGES,
  FIELD_ZONES,
  formatDateTime,
} from '../../data/farmData';
import { TRANSLATIONS } from '../../i18n/translations';
import type {
  AlertEvent,
  AnimalType,
  Language,
  SensorSnapshot,
  SensorSourceMode,
} from '../../types/farmguard';
import { RecentAlertsPanel } from '../RecentAlertsPanel';
import { SafeImage } from '../SafeImage';

interface SecurityPageProps {
  language: Language;
  mode: SensorSourceMode;
  sensor: SensorSnapshot;
  alerts: AlertEvent[];
  soundMuted: boolean;
  selectedAnimal: AnimalType;
  selectedZone: string;
  onSelectAnimal: (animal: AnimalType) => void;
  onSelectZone: (zone: string) => void;
  onTriggerAnimalAlert: () => void;
  onClearAnimalStatus: () => void;
  onToggleMute: () => void;
  onAcknowledgeAlert: (id: string) => void;
  onClearAcknowledged: () => void;
}

export function SecurityPage({
  language,
  mode,
  sensor,
  alerts,
  soundMuted,
  selectedAnimal,
  selectedZone,
  onSelectAnimal,
  onSelectZone,
  onTriggerAnimalAlert,
  onClearAnimalStatus,
  onToggleMute,
  onAcknowledgeAlert,
  onClearAcknowledged,
}: SecurityPageProps) {
  const t = TRANSLATIONS[language];
  const isHardware = mode === 'hardware';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-10 animate-fade-up">
      {/* Split Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <p className="text-xs font-semibold text-red-700 mb-2">
            {t.securityPage.kicker}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A241E] tracking-tight">
            {t.securityPage.title}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#506055] leading-relaxed max-w-2xl">
            {t.securityPage.intro}
          </p>

          <div
            className={`mt-6 p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              isHardware
                ? 'bg-[#FBF7F3] border-[#E6DCD2]'
                : sensor.animalDetected
                ? 'bg-red-50 border-red-300'
                : 'bg-[#F2F8F4] border-[#CBE3D4]'
            }`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  isHardware
                    ? 'bg-[#E6DCD2] text-[#6B442A]'
                    : sensor.animalDetected
                    ? 'bg-red-600 text-white'
                    : 'bg-[#1B4332] text-white'
                }`}
              >
                {sensor.animalDetected ? (
                  <AlertTriangle className="w-6 h-6" />
                ) : (
                  <CheckCircle2 className="w-6 h-6" />
                )}
              </span>
              <div>
                <div className="font-display text-lg font-bold text-[#1A241E]">
                  {isHardware
                    ? t.securityPage.offlineTitle
                    : sensor.animalDetected
                    ? t.securityPage.detectedTitle
                    : t.securityPage.safeTitle}
                </div>
                <p className="text-xs sm:text-sm text-[#506055] mt-0.5">
                  {isHardware
                    ? t.securityPage.offlineDesc
                    : sensor.animalDetected
                    ? `${sensor.detectedAnimal ? t.animals[sensor.detectedAnimal] : t.popup.unidentified} ${t.securityPage.detectedDescMid} ${sensor.detectedZone ? (t.zones[sensor.detectedZone] ?? sensor.detectedZone) : ''}`
                    : `${t.dashboard.lastDetectionLabel}: ${formatDateTime(sensor.lastAnimalAt, language)}`}
                </p>
              </div>
            </div>

            {!isHardware && sensor.animalDetected && (
              <button
                type="button"
                onClick={onClearAnimalStatus}
                className="px-4 py-2 rounded-lg bg-[#1B4332] hover:bg-[#23533E] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                {t.common.markFieldSafe}
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E1E6DE] min-h-[260px] bg-[#E7F3EC]">
          <SafeImage
            src={FARM_IMAGES.chilliCotton}
            alt="Indian farmer inspecting green cotton and red chilli fields using a smartphone"
            fallbackTitle={t.nav.security}
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Demo Simulator */}
      <section className="bg-white rounded-2xl border border-[#E1E6DE] p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E1E6DE]">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A241E]">
              {t.securityPage.simTitle}
            </h2>
            <p className="text-sm text-[#506055] mt-0.5">
              {t.securityPage.simDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E1E6DE] bg-[#F7F8F5] hover:bg-[#E8ECE6] text-xs font-semibold text-[#1A241E] whitespace-nowrap cursor-pointer"
          >
            {soundMuted ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>{t.securityPage.unmuteAlarm}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-[#1B4332]" />
                <span>{t.securityPage.alarmOn}</span>
              </>
            )}
          </button>
        </div>

        <div className="pt-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label
              htmlFor="security-animal-select"
              className="block text-xs font-semibold text-[#506055] mb-1.5"
            >
              {t.securityPage.animalTypeLabel}
            </label>
            <select
              id="security-animal-select"
              value={selectedAnimal}
              onChange={(e) => onSelectAnimal(e.target.value as AnimalType)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E1E6DE] bg-[#F7F8F5] text-sm font-medium text-[#1A241E] focus:outline-none focus:border-[#2D6A4F]"
            >
              {ANIMAL_TYPES.map((animal) => (
                <option key={animal} value={animal}>
                  {t.animals[animal]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-5">
            <label
              htmlFor="security-zone-select"
              className="block text-xs font-semibold text-[#506055] mb-1.5"
            >
              {t.securityPage.zoneLabel}
            </label>
            <select
              id="security-zone-select"
              value={selectedZone}
              onChange={(e) => onSelectZone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E1E6DE] bg-[#F7F8F5] text-sm font-medium text-[#1A241E] focus:outline-none focus:border-[#2D6A4F]"
            >
              {FIELD_ZONES.map((zone) => (
                <option key={zone} value={zone}>
                  {t.zones[zone] ?? zone}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <button
              type="button"
              onClick={onTriggerAnimalAlert}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white text-sm font-bold transition-all cursor-pointer shadow-sm"
            >
              <PawPrint className="w-4 h-4" />
              <span>{t.securityPage.triggerBtn}</span>
            </button>
          </div>
        </div>
        <p className="text-xs text-[#7F5539] mt-3">
          {t.securityPage.notePrefix}
          <strong>{t.securityPage.noteStrong}</strong>
          {t.securityPage.noteSuffix}
        </p>
      </section>

      <RecentAlertsPanel
        language={language}
        alerts={alerts}
        onAcknowledge={onAcknowledgeAlert}
        onClearAcknowledged={onClearAcknowledged}
        title={t.alertsPanel.securityTitle}
        initialFilter="animal"
      />

      {/* Humane Deterrence Table */}
      <section className="bg-white rounded-2xl border border-[#E1E6DE] overflow-hidden">
        <div className="p-6 border-b border-[#E1E6DE] flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#1B4332]" />
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A241E]">
              {t.securityPage.guideTitle}
            </h2>
            <p className="text-xs text-[#506055]">{t.securityPage.guideSub}</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F8F5] border-b border-[#E1E6DE] text-xs font-semibold text-[#506055]">
                <th className="py-3 px-6">{t.securityPage.guideCols.animal}</th>
                <th className="py-3 px-6">{t.securityPage.guideCols.window}</th>
                <th className="py-3 px-6">{t.securityPage.guideCols.crops}</th>
                <th className="py-3 px-6">{t.securityPage.guideCols.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E6DE] text-sm">
              {t.securityPage.guides.map((row) => (
                <tr key={row.animal} className="hover:bg-[#FAFBF9]">
                  <td className="py-3.5 px-6 font-semibold text-[#1A241E] whitespace-nowrap">
                    {t.animals[row.animal]}
                  </td>
                  <td className="py-3.5 px-6 text-xs text-[#7F5539] font-medium whitespace-nowrap">
                    {row.riskWindow}
                  </td>
                  <td className="py-3.5 px-6 text-xs text-[#506055] whitespace-nowrap">
                    {row.targetCrops}
                  </td>
                  <td className="py-3.5 px-6 text-xs text-[#506055] leading-relaxed">
                    {row.prevention}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
