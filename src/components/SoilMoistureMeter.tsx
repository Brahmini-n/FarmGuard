import { useId } from 'react';
import { Droplets } from 'lucide-react';
import { getDetailedMoistureStatus } from '../data/farmData';

interface SoilMoistureMeterProps {
  value: number;
  isOffline?: boolean;
  offlineLabel?: string;
  size?: 'sm' | 'lg';
  sourceBadge?: 'DEMO DATA' | 'LIVE SENSOR DATA';
}

export function SoilMoistureMeter({
  value,
  isOffline = false,
  offlineLabel = 'Waiting for sensor',
  size = 'lg',
  sourceBadge,
}: SoilMoistureMeterProps) {
  const gradId = useId().replace(/:/g, '');
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const info = getDetailedMoistureStatus(clamped);

  const dim = size === 'sm' ? 148 : 212;
  const radius = size === 'sm' ? 58 : 82;
  const strokeWidth = size === 'sm' ? 12 : 16;
  const center = dim / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = isOffline
    ? circumference
    : circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center">
      <div
        className="relative flex items-center justify-center"
        style={{ width: dim, height: dim }}
      >
        <svg
          width={dim}
          height={dim}
          viewBox={`0 0 ${dim} ${dim}`}
          className="-rotate-90 drop-shadow-xs"
          role="img"
          aria-label={
            isOffline
              ? offlineLabel
              : `Soil moisture ${clamped}% — ${info.label}`
          }
        >
          <defs>
            <linearGradient id={`moisture-grad-${gradId}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={info.strokeStart} />
              <stop offset="100%" stopColor={info.strokeEnd} />
            </linearGradient>
          </defs>

          {/* Soft Outer Track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#E5ECE7"
            strokeWidth={strokeWidth}
          />

          {/* Subtle Inner Ticks Ring */}
          <circle
            cx={center}
            cy={center}
            r={radius - strokeWidth / 2 - 6}
            fill="none"
            stroke="#DCE8E2"
            strokeWidth={1.5}
            strokeDasharray="3 7"
          />

          {/* Animated Progress Arc */}
          {!isOffline && (
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={`url(#moisture-grad-${gradId})`}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{
                transition: 'stroke-dashoffset 750ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          )}
        </svg>

        {/* Center Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center mb-1 ${
              isOffline
                ? 'bg-[#EEF2EE] text-[#7A877E]'
                : info.tier === 'high'
                ? 'bg-blue-100 text-blue-700'
                : info.tier === 'good'
                ? 'bg-teal-100 text-teal-800'
                : info.tier === 'moderate'
                ? 'bg-[#E7F3EC] text-[#1B4332]'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            <Droplets className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          </span>

          <div
            className={`font-mono font-bold tabular-nums leading-none text-[#1A241E] transition-all duration-300 ${
              size === 'sm' ? 'text-2xl' : 'text-4xl'
            }`}
          >
            {isOffline ? '—%' : `${clamped}%`}
          </div>

          <div
            className={`mt-1.5 font-semibold leading-tight ${
              size === 'sm' ? 'text-[10.5px]' : 'text-xs'
            } ${isOffline ? 'text-[#6B7A70]' : info.textClass}`}
          >
            {isOffline ? offlineLabel : info.label}
          </div>
        </div>
      </div>

      {sourceBadge && (
        <span
          className={`mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide border ${
            sourceBadge === 'LIVE SENSOR DATA'
              ? 'bg-blue-50 text-blue-900 border-blue-200'
              : 'bg-[#E7F3EC] text-[#1B4332] border-[#B7DBC6]'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              sourceBadge === 'LIVE SENSOR DATA'
                ? 'bg-blue-600 animate-pulse'
                : 'bg-[#2D6A4F]'
            }`}
          />
          {sourceBadge}
        </span>
      )}
    </div>
  );
}
