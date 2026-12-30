import { useState } from 'react';
import {
  CheckCircle2,
  CloudRain,
  Droplets,
  PawPrint,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { formatDateTime } from '../data/farmData';
import { TRANSLATIONS } from '../i18n/translations';
import type { AlertEvent, AlertType, Language } from '../types/farmguard';

interface RecentAlertsPanelProps {
  language: Language;
  alerts: AlertEvent[];
  onAcknowledge: (id: string) => void;
  onClearAcknowledged: () => void;
  title?: string;
  initialFilter?: 'all' | AlertType;
  maxVisible?: number;
}

export function RecentAlertsPanel({
  language,
  alerts,
  onAcknowledge,
  onClearAcknowledged,
  title,
  initialFilter = 'all',
  maxVisible,
}: RecentAlertsPanelProps) {
  const t = TRANSLATIONS[language];
  const [filter, setFilter] = useState<'all' | AlertType>(initialFilter);

  const filtered = alerts.filter((a) =>
    filter === 'all' ? true : a.type === filter
  );
  const displayed = maxVisible ? filtered.slice(0, maxVisible) : filtered;
  const acknowledgedCount = alerts.filter((a) => a.acknowledged).length;

  const getIcon = (type: AlertType) => {
    switch (type) {
      case 'animal':
        return <PawPrint className="w-4 h-4" />;
      case 'rain':
        return <CloudRain className="w-4 h-4" />;
      case 'soil':
        return <Droplets className="w-4 h-4" />;
      default:
        return <ShieldCheck className="w-4 h-4" />;
    }
  };

  const getSeverityClasses = (severity: AlertEvent['severity']) => {
    if (severity === 'danger') {
      return {
        iconBg: 'bg-red-50 text-red-700 border-red-200',
        label: t.common.danger,
        text: 'text-red-700',
      };
    }
    if (severity === 'warning') {
      return {
        iconBg: 'bg-amber-50 text-amber-800 border-amber-200',
        label: t.common.warning,
        text: 'text-amber-800',
      };
    }
    return {
      iconBg: 'bg-[#E7F3EC] text-[#1B4332] border-[#CBE3D4]',
      label: t.common.normal,
      text: 'text-[#1B4332]',
    };
  };

  const renderAlertCopy = (alert: AlertEvent) => {
    const seed = t.seedAlerts[alert.id];
    if (seed) {
      return seed;
    }
    return {
      title: alert.title,
      description: alert.description,
    };
  };

  const filterTabs: { id: 'all' | AlertType; label: string }[] = [
    { id: 'all', label: t.alertsPanel.filters.all },
    { id: 'animal', label: t.alertsPanel.filters.animal },
    { id: 'rain', label: t.alertsPanel.filters.rain },
    { id: 'soil', label: t.alertsPanel.filters.soil },
  ];

  return (
    <section className="bg-white rounded-2xl border border-[#E1E6DE] overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-[#E1E6DE] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#1A241E]">
            {title ?? t.alertsPanel.defaultTitle}
          </h2>
          <p className="text-sm text-[#506055] mt-0.5">
            {t.alertsPanel.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F2F4F0]">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white text-[#1B4332] shadow-sm'
                    : 'text-[#506055] hover:text-[#1B4332]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={acknowledgedCount === 0}
            onClick={onClearAcknowledged}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E1E6DE] text-xs font-semibold text-[#506055] hover:bg-[#F7F8F5] hover:text-[#1B4332] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>
              {t.alertsPanel.clearAcknowledged} ({acknowledgedCount})
            </span>
          </button>
        </div>
      </div>

      {displayed.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F2F8F4] text-[#2D6A4F] mx-auto flex items-center justify-center mb-3">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-display text-base font-semibold text-[#1A241E]">
            {t.alertsPanel.emptyTitle}
          </h3>
          <p className="text-sm text-[#506055] mt-1 max-w-md mx-auto">
            {t.alertsPanel.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F8F5] border-b border-[#E1E6DE] text-xs font-semibold text-[#506055]">
                <th className="py-3 px-5 whitespace-nowrap">
                  {t.alertsPanel.cols.type}
                </th>
                <th className="py-3 px-5">{t.alertsPanel.cols.desc}</th>
                <th className="py-3 px-5 whitespace-nowrap">
                  {t.alertsPanel.cols.dateTime}
                </th>
                <th className="py-3 px-5 whitespace-nowrap">
                  {t.alertsPanel.cols.source}
                </th>
                <th className="py-3 px-5 whitespace-nowrap">
                  {t.alertsPanel.cols.status}
                </th>
                <th className="py-3 px-5 text-right whitespace-nowrap">
                  {t.alertsPanel.cols.action}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E6DE] text-sm">
              {displayed.map((alert) => {
                const style = getSeverityClasses(alert.severity);
                const copy = renderAlertCopy(alert);
                return (
                  <tr
                    key={alert.id}
                    className={`transition-colors hover:bg-[#FAFBF9] ${
                      !alert.acknowledged && alert.severity === 'danger'
                        ? 'bg-red-50/40'
                        : ''
                    }`}
                  >
                    <td className="py-4 px-5 align-top whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${style.iconBg}`}
                        >
                          {getIcon(alert.type)}
                        </span>
                        <div>
                          <div className="font-semibold text-[#1A241E]">
                            {t.alertTypes[alert.type]}
                          </div>
                          <div className={`text-xs font-medium ${style.text}`}>
                            {style.label}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-5 align-top min-w-[240px]">
                      <div className="font-semibold text-[#1A241E]">
                        {copy.title}
                      </div>
                      <p className="text-xs text-[#506055] mt-1 leading-relaxed max-w-md">
                        {copy.description}
                      </p>
                      {alert.zone && (
                        <div className="text-xs text-[#7F5539] mt-1">
                          {t.common.zone}: {t.zones[alert.zone] ?? alert.zone}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-5 align-top whitespace-nowrap">
                      <span className="font-mono text-xs text-[#1A241E] tabular-nums">
                        {formatDateTime(alert.timestamp, language)}
                      </span>
                    </td>

                    <td className="py-4 px-5 align-top whitespace-nowrap text-xs font-semibold text-[#506055]">
                      {alert.source === 'DEMO'
                        ? t.common.demoData
                        : t.common.hardware}
                    </td>

                    <td className="py-4 px-5 align-top whitespace-nowrap text-xs font-semibold">
                      {alert.acknowledged ? (
                        <span className="inline-flex items-center gap-1.5 text-[#1B4332]">
                          <CheckCircle2 className="w-4 h-4" />
                          {t.common.acknowledged}
                        </span>
                      ) : (
                        <span className="text-red-700 font-bold">
                          {t.common.needsReview}
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                      {alert.acknowledged ? (
                        <span className="text-xs text-[#6B7A70]">
                          {t.common.reviewed}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAcknowledge(alert.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#23533E] text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          {t.common.acknowledge}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
