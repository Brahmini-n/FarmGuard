import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  PawPrint,
  ShieldAlert,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatDateTime } from '../data/farmData';
import { TRANSLATIONS } from '../i18n/translations';
import type { AlertEvent, Language } from '../types/farmguard';

interface AlertPopupProps {
  language: Language;
  alert: AlertEvent;
  soundMuted: boolean;
  onToggleMute: () => void;
  onAcknowledge: (id: string) => void;
  onViewMonitoring: () => void;
  onClosePopup: () => void;
}

export function AlertPopup({
  language,
  alert,
  soundMuted,
  onToggleMute,
  onAcknowledge,
  onViewMonitoring,
  onClosePopup,
}: AlertPopupProps) {
  const t = TRANSLATIONS[language];
  const animalLabel = alert.animalType
    ? t.animals[alert.animalType]
    : t.popup.unidentified;
  const zoneLabel = alert.zone
    ? t.zones[alert.zone] ?? alert.zone
    : t.zones['North Gate – Paddy Plot'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1712]/70 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="farmguard-animal-alert-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-white overflow-hidden border-2 border-red-600 animate-alert-modal">
        {/* Top Warning Header */}
        <div className="bg-gradient-to-r from-red-700 via-red-600 to-orange-600 px-6 py-5 text-white">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0 animate-siren-icon">
                <AlertTriangle className="w-7 h-7 text-white" strokeWidth={2.4} />
              </div>
              <div>
                <div className="text-[11px] font-semibold tracking-wider text-orange-100">
                  {alert.source === 'DEMO' ? t.popup.demoTag : t.popup.liveTag}
                </div>
                <h2
                  id="farmguard-animal-alert-title"
                  className="font-display text-lg sm:text-xl font-bold leading-snug mt-0.5"
                >
                  {t.popup.headline}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={onClosePopup}
              className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer shrink-0"
              aria-label={t.popup.hideAria}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-4 p-4 rounded-xl bg-orange-50 border border-orange-200">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 text-white flex items-center justify-center shrink-0">
              <PawPrint className="w-8 h-8" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-orange-800">
                {t.popup.detectedSubject}
              </div>
              <div className="font-display text-lg font-bold text-[#1A241E]">
                {animalLabel}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#506055] mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0" />
                <span className="truncate">{zoneLabel}</span>
              </div>
            </div>
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-[#1A241E] font-medium">
            {t.popup.warningBody}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#F7F8F5] border border-[#E1E6DE] rounded-xl p-4">
            <div>
              <span className="text-[#506055] block">
                {t.popup.dateTimeLabel}
              </span>
              <span className="font-mono font-semibold text-[#1A241E] tabular-nums mt-0.5 block">
                {formatDateTime(alert.timestamp, language)}
              </span>
            </div>
            <div>
              <span className="text-[#506055] block">{t.popup.sourceLabel}</span>
              <span className="font-semibold text-orange-700 mt-0.5 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {alert.source === 'DEMO'
                    ? t.popup.demoSourceDesc
                    : t.popup.liveSourceDesc}
                </span>
              </span>
            </div>
          </div>

          {/* Sound Toggle Row */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={onToggleMute}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                soundMuted
                  ? 'border-[#E1E6DE] bg-[#F7F8F5] text-[#506055] hover:bg-[#E1E6DE]/50'
                  : 'border-orange-300 bg-orange-50 text-orange-900 hover:bg-orange-100'
              }`}
            >
              {soundMuted ? (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span>{t.common.unmuteSound}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>{t.common.muteSound}</span>
                </>
              )}
            </button>

            <span className="text-xs text-[#506055]">
              {soundMuted ? t.popup.soundMutedNote : t.popup.soundActiveNote}
            </span>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-[#E1E6DE]">
            <button
              type="button"
              onClick={() => onAcknowledge(alert.id)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1B4332] hover:bg-[#23533E] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{t.popup.acknowledgeBtn}</span>
            </button>
            <button
              type="button"
              onClick={onViewMonitoring}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>{t.popup.viewMonitoringBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
