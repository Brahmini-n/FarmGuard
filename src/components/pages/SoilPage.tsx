import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Cpu,
  Droplets,
  RefreshCw,
  Sliders,
  Sprout,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  calibrateRawSoilMoisture,
  FARM_IMAGES,
  formatDateTime,
  getDetailedMoistureStatus,
} from '../../data/farmData';
import { TRANSLATIONS } from '../../i18n/translations';
import type {
  Language,
  SensorSnapshot,
  SensorSourceMode,
} from '../../types/farmguard';
import { SafeImage } from '../SafeImage';
import { SoilMoistureMeter } from '../SoilMoistureMeter';

export interface HardwareMoistureMeta {
  connected: boolean;
  stale: boolean;
  deviceId: string | null;
  board: 'UNO' | 'ESP32' | null;
  rawAdc: number | null;
  dryAdc: number | null;
  wetAdc: number | null;
}

interface SoilPageProps {
  language: Language;
  mode: SensorSourceMode;
  sensor: SensorSnapshot;
  hardwareMeta: HardwareMoistureMeta;
  refreshing: boolean;
  onChangeMode: (mode: SensorSourceMode) => void;
  onChangeMoisture: (value: number) => void;
  onRefreshMoisture: () => void;
  onLogSoilCheck: () => void;
}

export function SoilPage({
  language,
  mode,
  sensor,
  hardwareMeta,
  refreshing,
  onChangeMode,
  onChangeMoisture,
  onRefreshMoisture,
  onLogSoilCheck,
}: SoilPageProps) {
  const t = TRANSLATIONS[language];
  const isHardware = mode === 'hardware';
  const liveConnected = isHardware && hardwareMeta.connected;
  const clamped = Math.max(0, Math.min(100, Math.round(sensor.moisturePct)));
  const detailed = getDetailedMoistureStatus(clamped);

  // Interactive calibration preview tool (clearly separated from live readings)
  const [showCalibration, setShowCalibration] = useState(false);
  const [calcBoard, setCalcBoard] = useState<'ESP32' | 'UNO'>('ESP32');
  const [calcDry, setCalcDry] = useState(3200);
  const [calcWet, setCalcWet] = useState(1200);
  const [calcRaw, setCalcRaw] = useState(1850);

  const calibratedPreview = calibrateRawSoilMoisture(calcRaw, calcDry, calcWet);

  const handleSwitchBoard = (board: 'ESP32' | 'UNO') => {
    setCalcBoard(board);
    if (board === 'UNO') {
      setCalcDry(920);
      setCalcWet(320);
      setCalcRaw(500);
    } else {
      setCalcDry(3200);
      setCalcWet(1200);
      setCalcRaw(1850);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-10 animate-fade-up">
      {/* Split Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-xs font-semibold text-[#7F5539]">
              {t.soilPage.kicker}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                isHardware
                  ? 'bg-blue-50 text-blue-900 border-blue-200'
                  : 'bg-[#E7F3EC] text-[#1B4332] border-[#B7DBC6]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isHardware
                    ? liveConnected
                      ? 'bg-blue-600 animate-pulse'
                      : 'bg-slate-400'
                    : 'bg-[#2D6A4F] animate-pulse'
                }`}
              />
              {isHardware ? 'LIVE SENSOR DATA' : 'DEMO DATA'}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A241E] tracking-tight">
            {t.soilPage.title}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#506055] leading-relaxed max-w-2xl">
            {t.soilPage.intro}
          </p>

          {/* 3 Moisture Status Zones */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl">
            <div className="p-3.5 rounded-xl bg-[#E7F3EC] border border-[#B7DBC6]">
              <div className="text-xs font-bold text-[#1B4332]">
                Moderate Moisture
              </div>
              <div className="font-mono text-sm font-bold text-[#2D6A4F] tabular-nums mt-0.5">
                60% – 70%
              </div>
              <div className="text-[11px] text-[#1B4332]/85 mt-0.5">
                Balanced &amp; steady
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-gradient-to-br from-[#E7F3EC] to-sky-50 border border-teal-200">
              <div className="text-xs font-bold text-teal-900">
                Good Moisture
              </div>
              <div className="font-mono text-sm font-bold text-teal-800 tabular-nums mt-0.5">
                71% – 85%
              </div>
              <div className="text-[11px] text-teal-900/80 mt-0.5">
                Healthy root hydration
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200">
              <div className="text-xs font-bold text-blue-900">
                High Moisture
              </div>
              <div className="font-mono text-sm font-bold text-blue-700 tabular-nums mt-0.5">
                86% – 90%
              </div>
              <div className="text-[11px] text-blue-900/80 mt-0.5">
                Check drainage
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E1E6DE] min-h-[260px] bg-[#E7F3EC]">
          <SafeImage
            src={FARM_IMAGES.soilMoisture}
            alt="Indian farmer checking red loamy soil moisture in a groundnut field"
            fallbackTitle={t.nav.soil}
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Source Switcher Toolbar */}
      <section className="rounded-2xl bg-white border border-[#DCE5DA] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isHardware
                ? liveConnected
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600'
                : 'bg-[#1B4332] text-white'
            }`}
          >
            {isHardware ? (
              liveConnected ? (
                <Wifi className="w-5 h-5" />
              ) : (
                <WifiOff className="w-5 h-5" />
              )
            ) : (
              <Droplets className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="text-sm font-bold text-[#1A241E]">
              {isHardware
                ? liveConnected
                  ? `Connected to ${hardwareMeta.board ?? 'ESP32'} (${hardwareMeta.deviceId ?? 'NODE-01'})`
                  : 'LIVE SENSOR DATA mode — waiting for Arduino UNO / ESP32'
                : 'DEMO DATA mode — auto-updating every 4 seconds (60%–90%)'}
            </div>
            <p className="text-xs text-[#506055] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#2D6A4F]" />
                <span>Last updated:</span>
                <span className="font-mono font-semibold text-[#1A241E] tabular-nums">
                  {formatDateTime(sensor.updatedAt, language)}
                </span>
              </span>
              {isHardware && !liveConnected && hardwareMeta.stale && (
                <span className="text-amber-800 font-semibold">
                  · Signal stale (&gt;30s since last packet)
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className="inline-flex items-center p-1 rounded-xl bg-[#EDF1EC] border border-[#DCE1D9]"
            role="group"
            aria-label="Soil data source mode"
          >
            <button
              type="button"
              onClick={() => onChangeMode('demo')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                !isHardware
                  ? 'bg-white text-[#1B4332] shadow-xs'
                  : 'text-[#506055] hover:text-[#1B4332]'
              }`}
            >
              DEMO DATA
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('hardware')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isHardware
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-[#506055] hover:text-blue-800'
              }`}
            >
              LIVE SENSOR
            </button>
          </div>

          <button
            type="button"
            onClick={onRefreshMoisture}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#C9DEC9] bg-[#F2F8F4] hover:bg-[#E7F3EC] text-[#1B4332] text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </section>

      {/* Circular Animated Gauge & Recommendation */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#DCE5DA] p-6 sm:p-8 flex flex-col items-center justify-between text-center shadow-xs">
          <div className="w-full flex items-center justify-between text-xs font-semibold text-[#506055] mb-3">
            <span>{t.soilPage.meterTitle}</span>
            <span className="font-mono text-[11px] text-[#2D6A4F]">
              {isHardware ? 'Hardware Feed' : 'Auto: 4s'}
            </span>
          </div>

          <SoilMoistureMeter
            value={clamped}
            isOffline={isHardware && !liveConnected}
            offlineLabel="No live sensor"
            size="lg"
            sourceBadge={isHardware ? 'LIVE SENSOR DATA' : 'DEMO DATA'}
          />

          {/* Green-to-Blue Scale Bar */}
          {(!isHardware || liveConnected) && (
            <div className="w-full mt-5 space-y-1.5">
              <div className="h-3 w-full rounded-full bg-[#E5ECE7] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${detailed.barClass}`}
                  style={{ width: `${clamped}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono font-semibold text-[#506055] tabular-nums">
                <span>0%</span>
                <span className="text-[#1B4332]">60%</span>
                <span className="text-teal-800">70%</span>
                <span className="text-blue-700">85%</span>
                <span className="text-blue-900">100%</span>
              </div>
            </div>
          )}

          {isHardware && liveConnected && hardwareMeta.rawAdc !== null && (
            <div className="w-full mt-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-center justify-between">
              <span>Raw {hardwareMeta.board} ADC:</span>
              <span className="font-mono font-bold tabular-nums">
                {hardwareMeta.rawAdc} (dry {hardwareMeta.dryAdc} / wet {hardwareMeta.wetAdc})
              </span>
            </div>
          )}

          {!isHardware && (
            <div className="w-full mt-6 pt-5 border-t border-[#E1E6DE] space-y-3 text-left">
              <label
                htmlFor="soil-page-slider"
                className="flex items-center justify-between text-xs font-medium text-[#506055]"
              >
                <span>{t.soilPage.sliderLabel}</span>
                <span className="font-mono font-semibold text-[#1A241E] tabular-nums">
                  {clamped}%
                </span>
              </label>
              <input
                id="soil-page-slider"
                type="range"
                min={0}
                max={100}
                value={clamped}
                onChange={(e) => onChangeMoisture(Number(e.target.value))}
                className="w-full accent-[#0D9488] cursor-pointer"
              />
              <button
                type="button"
                onClick={onLogSoilCheck}
                className="w-full py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#23533E] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {t.soilPage.saveReadingBtn}
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#DCE5DA] p-6 sm:p-8 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2.5 text-[#1B4332]">
                <Droplets className="w-5 h-5 text-[#0284C7]" />
                <h2 className="font-display text-xl font-bold text-[#1A241E]">
                  {t.soilPage.recTitle}
                </h2>
              </div>
              {(!isHardware || liveConnected) && (
                <span
                  className={`px-2.5 py-1 rounded-lg border text-xs font-bold ${detailed.badgeClass}`}
                >
                  {detailed.label}
                </span>
              )}
            </div>

            {isHardware && !liveConnected ? (
              <div className="mt-4 p-5 rounded-2xl bg-blue-50/70 border border-blue-200 text-sm text-blue-950 space-y-2">
                <div className="font-bold flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-blue-700" />
                  <span>No live Arduino UNO / ESP32 data received yet</span>
                </div>
                <p className="text-xs leading-relaxed text-blue-900">
                  FarmGuard never generates fake random numbers in{' '}
                  <strong>LIVE SENSOR DATA</strong> mode. Connect your Arduino UNO
                  or ESP32 moisture node to <code className="font-mono bg-white/80 px-1.5 py-0.5 rounded">POST /api/sensors/ingest</code>{' '}
                  to see calibrated real-time percentages here, or explicitly switch
                  back to <strong>DEMO DATA</strong>.
                </p>
              </div>
            ) : (
              <div className={`mt-4 p-5 rounded-2xl border ${detailed.panelClass}`}>
                <div className="flex items-start gap-3">
                  {detailed.tier === 'low' ? (
                    <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        detailed.tier === 'high' ? 'text-blue-700' : 'text-[#1B4332]'
                      }`}
                    />
                  )}
                  <div>
                    <div className="font-display text-base font-bold text-[#1A241E]">
                      {detailed.recommendation}
                    </div>
                    <p className="text-sm text-[#506055] mt-1 leading-relaxed">
                      {detailed.detail}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Arduino UNO / ESP32 Calibration Helper */}
            <div className="mt-6 rounded-2xl border border-[#DCE5DA] bg-[#F7F9F8] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowCalibration((v) => !v)}
                className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-bold text-[#1B4332] hover:bg-[#EEF4F0] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#0284C7]" />
                  <span>Arduino UNO / ESP32 Sensor Calibration Tool</span>
                </span>
                <span className="text-[#506055]">
                  {showCalibration ? 'Hide' : 'Expand'}
                </span>
              </button>

              {showCalibration && (
                <div className="p-4 border-t border-[#DCE5DA] space-y-4 bg-white">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex gap-1.5">
                      {(['ESP32', 'UNO'] as const).map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => handleSwitchBoard(b)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                            calcBoard === b
                              ? 'bg-blue-600 text-white'
                              : 'bg-[#F0F4F1] text-[#506055]'
                          }`}
                        >
                          {b === 'UNO' ? 'Arduino UNO (0–1023)' : 'ESP32 (0–4095)'}
                        </button>
                      ))}
                    </div>
                    <span className="font-mono text-xs font-bold text-teal-800 bg-sky-50 border border-teal-200 px-2.5 py-1 rounded-lg">
                      Calibrated: {calibratedPreview}%
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <label className="space-y-1">
                      <span className="text-[#506055] font-medium">Dry ADC</span>
                      <input
                        type="number"
                        value={calcDry}
                        onChange={(e) => setCalcDry(Number(e.target.value) || 0)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#DCE1D9] font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[#506055] font-medium">Wet ADC</span>
                      <input
                        type="number"
                        value={calcWet}
                        onChange={(e) => setCalcWet(Number(e.target.value) || 0)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#DCE1D9] font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[#506055] font-medium">Raw Read</span>
                      <input
                        type="number"
                        value={calcRaw}
                        onChange={(e) => setCalcRaw(Number(e.target.value) || 0)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#DCE1D9] font-mono"
                      />
                    </label>
                  </div>

                  <pre className="p-3 rounded-xl bg-[#0F291E] text-[#CBE3D4] text-[11px] font-mono overflow-x-auto leading-relaxed">
{`POST /api/sensors/ingest
{ "deviceId": "NODE-01", "board": "${calcBoard}", "rawAdc": ${calcRaw}, "dryAdc": ${calcDry}, "wetAdc": ${calcWet} }`}
                  </pre>
                </div>
              )}
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#F7F8F5] border border-[#E1E6DE]">
                <h3 className="font-display text-sm font-bold text-[#1A241E]">
                  {t.soilPage.underwaterTitle}
                </h3>
                <ul className="mt-2.5 space-y-1.5 text-xs text-[#506055] leading-relaxed">
                  {t.soilPage.underwaterTips.map((tip) => (
                    <li key={tip}>· {tip}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F8F5] border border-[#E1E6DE]">
                <h3 className="font-display text-sm font-bold text-[#1A241E]">
                  {t.soilPage.overwaterTitle}
                </h3>
                <ul className="mt-2.5 space-y-1.5 text-xs text-[#506055] leading-relaxed">
                  {t.soilPage.overwaterTips.map((tip) => (
                    <li key={tip}>· {tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <p className="mt-6 text-xs text-[#6B7A70] pt-4 border-t border-[#E1E6DE]">
            {t.soilPage.placementTip}
          </p>
        </div>
      </section>

      {/* Crop Moisture Table */}
      <section className="bg-white rounded-2xl border border-[#E1E6DE] overflow-hidden">
        <div className="p-6 border-b border-[#E1E6DE] flex items-center gap-2.5">
          <Sprout className="w-5 h-5 text-[#2D6A4F]" />
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A241E]">
              {t.soilPage.cropTableTitle}
            </h2>
            <p className="text-xs text-[#506055]">{t.soilPage.cropTableSub}</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F8F5] border-b border-[#E1E6DE] text-xs font-semibold text-[#506055]">
                <th className="py-3 px-6">{t.soilPage.cropCols.crop}</th>
                <th className="py-3 px-6">{t.soilPage.cropCols.ideal}</th>
                <th className="py-3 px-6">{t.soilPage.cropCols.stage}</th>
                <th className="py-3 px-6">{t.soilPage.cropCols.tip}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E6DE] text-sm">
              {t.soilPage.crops.map((row) => (
                <tr key={row.crop} className="hover:bg-[#FAFBF9]">
                  <td className="py-3.5 px-6 font-semibold text-[#1A241E] whitespace-nowrap">
                    {row.crop}
                  </td>
                  <td className="py-3.5 px-6 font-mono text-xs font-semibold text-[#1B4332] tabular-nums whitespace-nowrap">
                    {row.idealRange}
                  </td>
                  <td className="py-3.5 px-6 text-xs text-[#506055] whitespace-nowrap">
                    {row.criticalStage}
                  </td>
                  <td className="py-3.5 px-6 text-xs text-[#506055] leading-relaxed">
                    {row.tip}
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
