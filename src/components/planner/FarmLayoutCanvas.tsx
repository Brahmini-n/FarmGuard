import { forwardRef, useMemo } from 'react';
import type {
  FarmPlannerInput,
  FarmPlanResult,
  FarmZoneAllocation,
  FarmZoneKey,
} from '../../types/farmPlanner';
import {
  ACTIVITY_META,
  computeFarmLayoutRects,
  formatArea,
  SQFT_PER_ACRE,
} from '../../utils/farmPlannerMath';

interface FarmLayoutCanvasProps {
  input: FarmPlannerInput;
  plan: FarmPlanResult;
  selectedKey: FarmZoneKey | null;
  onSelectZone: (zone: FarmZoneAllocation) => void;
}

function renderZoneTexture(key: FarmZoneKey, x: number, y: number, w: number, h: number) {
  if (w < 24 || h < 24) return null;

  switch (key) {
    case 'crops': {
      const lines = [];
      const spacing = Math.max(9, Math.min(14, h / 12));
      for (let py = y + spacing; py < y + h - 4; py += spacing) {
        lines.push(
          <line
            key={py}
            x1={x + 6}
            y1={py}
            x2={x + w - 6}
            y2={py}
            stroke="#1B4332"
            strokeOpacity={0.18}
            strokeWidth={1.3}
            strokeDasharray="6 3"
          />
        );
      }
      return <g pointerEvents="none">{lines}</g>;
    }

    case 'vegetables': {
      const beds = [];
      const bedW = Math.max(12, Math.min(20, (w - 16) / 6));
      for (let px = x + 8; px + bedW <= x + w - 6; px += bedW + 6) {
        beds.push(
          <rect
            key={px}
            x={px}
            y={y + 8}
            width={bedW}
            height={Math.max(8, h - 16)}
            rx={3}
            fill="#1B4332"
            fillOpacity={0.15}
          />
        );
      }
      return <g pointerEvents="none">{beds}</g>;
    }

    case 'fish': {
      const cx = x + w / 2;
      const cy = y + h / 2;
      return (
        <g pointerEvents="none">
          <rect
            x={x + 6}
            y={y + 6}
            width={Math.max(4, w - 12)}
            height={Math.max(4, h - 12)}
            rx={10}
            fill="#0077B6"
            fillOpacity={0.3}
            stroke="#023E8A"
            strokeOpacity={0.45}
            strokeWidth={1.5}
          />
          <ellipse
            cx={cx}
            cy={cy}
            rx={Math.max(6, w * 0.28)}
            ry={Math.max(4, h * 0.16)}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.45}
            strokeWidth={1.2}
          />
          <path
            d={`M ${x + w * 0.2} ${cy - h * 0.18} Q ${cx} ${cy - h * 0.25} ${x + w * 0.8} ${cy - h * 0.18}`}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.4}
            strokeWidth={1.2}
          />
          <path
            d={`M ${x + w * 0.22} ${cy + h * 0.2} Q ${cx} ${cy + h * 0.12} ${x + w * 0.78} ${cy + h * 0.2}`}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.4}
            strokeWidth={1.2}
          />
        </g>
      );
    }

    case 'orchard':
    case 'agroforestry': {
      const trees = [];
      const step = key === 'agroforestry' ? 24 : 30;
      const r = key === 'agroforestry' ? 7 : 9;
      let idx = 0;
      for (let py = y + 18; py < y + h - 12; py += step) {
        for (let px = x + 18; px < x + w - 12; px += step) {
          idx += 1;
          trees.push(
            <g key={idx}>
              <circle
                cx={px}
                cy={py}
                r={r}
                fill={key === 'orchard' ? '#1B4332' : '#0F291E'}
                fillOpacity={0.35}
                stroke="#95D5B2"
                strokeOpacity={0.45}
                strokeWidth={1}
              />
              <circle cx={px} cy={py} r={2} fill="#D8F3DC" fillOpacity={0.7} />
            </g>
          );
        }
      }
      return <g pointerEvents="none">{trees}</g>;
    }

    case 'dairy':
    case 'goat':
    case 'poultry': {
      const pad = 8;
      const rw = Math.max(12, w - pad * 2);
      const rh = Math.max(12, h - pad * 2);
      return (
        <g pointerEvents="none">
          <rect
            x={x + pad}
            y={y + pad}
            width={rw}
            height={rh}
            rx={4}
            fill="#FFFFFF"
            fillOpacity={0.25}
            stroke="#5A3921"
            strokeOpacity={0.5}
            strokeWidth={1.2}
            strokeDasharray="4 2"
          />
          <line
            x1={x + pad}
            y1={y + pad + rh / 2}
            x2={x + pad + rw}
            y2={y + pad + rh / 2}
            stroke="#5A3921"
            strokeOpacity={0.4}
            strokeWidth={1.2}
          />
        </g>
      );
    }

    case 'vermicompost': {
      const pits = [];
      const pitH = Math.max(8, Math.min(18, (h - 20) / 3));
      for (let py = y + 10; py + pitH <= y + h - 8; py += pitH + 5) {
        pits.push(
          <rect
            key={py}
            x={x + 8}
            y={py}
            width={Math.max(10, w - 16)}
            height={pitH}
            rx={2}
            fill="#3E2723"
            fillOpacity={0.35}
          />
        );
      }
      return <g pointerEvents="none">{pits}</g>;
    }

    case 'beekeeping': {
      const hives = [];
      let count = 0;
      for (let px = x + 16; px < x + w - 10; px += 22) {
        count += 1;
        hives.push(
          <polygon
            key={count}
            points={`${px},${y + h / 2 - 7} ${px + 6},${y + h / 2 - 3.5} ${px + 6},${y + h / 2 + 3.5} ${px},${y + h / 2 + 7} ${px - 6},${y + h / 2 + 3.5} ${px - 6},${y + h / 2 - 3.5}`}
            fill="#FFFFFF"
            fillOpacity={0.5}
            stroke="#7F410E"
            strokeOpacity={0.65}
            strokeWidth={1}
          />
        );
      }
      return <g pointerEvents="none">{hives}</g>;
    }

    case 'infrastructure': {
      const cx = x + w / 2;
      const cy = y + h / 2;
      return (
        <g pointerEvents="none">
          <circle
            cx={cx}
            cy={cy}
            r={Math.min(14, Math.min(w, h) * 0.24)}
            fill="#4895EF"
            fillOpacity={0.4}
            stroke="#1D4E89"
            strokeOpacity={0.55}
            strokeWidth={1.2}
          />
        </g>
      );
    }

    default:
      return null;
  }
}

export const FarmLayoutCanvas = forwardRef<SVGSVGElement, FarmLayoutCanvasProps>(
  function FarmLayoutCanvas({ input, plan, selectedKey, onSelectZone }, ref) {
    const SVG_W = 860;
    const SVG_H = 540;

    // Derive plot aspect ratio faithfully from user's shape & optional length/width
    const plotGeom = useMemo(() => {
      const maxW = 700;
      const maxH = 380;
      let aspect = 1.55;

      if (input.shape === 'square') {
        aspect = 1.0;
      } else if (
        input.shape === 'rectangle' &&
        input.lengthFt &&
        input.widthFt &&
        input.lengthFt > 0 &&
        input.widthFt > 0
      ) {
        aspect = Math.max(0.55, Math.min(2.35, input.lengthFt / input.widthFt));
      } else if (input.shape === 'irregular') {
        aspect = 1.45;
      }

      let w = maxW;
      let h = w / aspect;
      if (h > maxH) {
        h = maxH;
        w = h * aspect;
      }
      const x = (SVG_W - w) / 2;
      const y = 76 + (maxH - h) / 2;
      return { x, y, w, h, aspect };
    }, [input.shape, input.lengthFt, input.widthFt]);

    // Compute approximate display dimensions from actual acres
    const dimensionLabels = useMemo(() => {
      const totalSqFt = plan.totalAreaAcres * SQFT_PER_ACRE;
      if (input.lengthFt && input.widthFt && input.shape === 'rectangle') {
        return {
          widthLabel: `${Math.round(input.lengthFt).toLocaleString('en-IN')} ft`,
          heightLabel: `${Math.round(input.widthFt).toLocaleString('en-IN')} ft`,
        };
      }
      const widthFt = Math.sqrt(totalSqFt * plotGeom.aspect);
      const heightFt = totalSqFt / widthFt;
      return {
        widthLabel: `~${Math.round(widthFt).toLocaleString('en-IN')} ft`,
        heightLabel: `~${Math.round(heightFt).toLocaleString('en-IN')} ft`,
      };
    }, [plan.totalAreaAcres, input.lengthFt, input.widthFt, input.shape, plotGeom.aspect]);

    const rects = useMemo(
      () =>
        computeFarmLayoutRects(
          plan.allocations,
          plotGeom.x + 12,
          plotGeom.y + 12,
          plotGeom.w - 24,
          plotGeom.h - 24
        ),
      [plan.allocations, plotGeom]
    );

    const irregularPath = useMemo(() => {
      const { x, y, w, h } = plotGeom;
      return [
        `M ${x + w * 0.04} ${y + h * 0.08}`,
        `L ${x + w * 0.45} ${y}`,
        `L ${x + w * 0.96} ${y + h * 0.06}`,
        `L ${x + w} ${y + h * 0.56}`,
        `L ${x + w * 0.92} ${y + h}`,
        `L ${x + w * 0.14} ${y + h * 0.97}`,
        `L ${x} ${y + h * 0.62}`,
        'Z',
      ].join(' ');
    }, [plotGeom]);

    const hasAgroBorder = plan.allocations.some((a) => a.key === 'agroforestry');

    return (
      <div className="w-full overflow-x-auto rounded-2xl border border-[#C9DEC9] bg-[#F4F7F2] p-2 sm:p-4">
        <svg
          ref={ref}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full min-w-[600px] h-auto block select-none"
          role="img"
          aria-label={`Interactive top-view farm layout blueprint for ${plan.totalAreaDisplay}`}
        >
          <defs>
            <clipPath id="farm-irregular-clip">
              <path d={irregularPath} />
            </clipPath>
            <pattern
              id="blueprint-grid"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="#DCE4D9"
                strokeWidth="0.7"
              />
            </pattern>
          </defs>

          {/* Sheet Background */}
          <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="#F9FBF8" rx="12" />
          <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="url(#blueprint-grid)" rx="12" />

          {/* Header Bar */}
          <text
            x="24"
            y="32"
            fill="#1B4332"
            fontSize="15"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, DM Sans, sans-serif"
          >
            TOP-VIEW INTEGRATED FARM LAYOUT
          </text>
          <text
            x="24"
            y="50"
            fill="#506055"
            fontSize="11.5"
            fontWeight="500"
            fontFamily="DM Sans, sans-serif"
          >
            Total Land: {plan.totalAreaDisplay} ({plan.totalAreaAcres.toFixed(2)} acres) · Shape:{' '}
            {input.shape.charAt(0).toUpperCase() + input.shape.slice(1)} · Click any zone to inspect
          </text>

          {/* Compass Rose */}
          <g transform={`translate(${SVG_W - 56}, 40)`}>
            <circle r="20" fill="#FFFFFF" stroke="#1B4332" strokeWidth="1.2" />
            <polygon points="0,-14 4,-2 -4,-2" fill="#1B4332" />
            <polygon points="0,14 4,2 -4,2" fill="#A8B8AD" />
            <text
              x="0"
              y="-15"
              dy="-2"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="#1B4332"
              fontFamily="DM Sans, sans-serif"
            >
              N
            </text>
            <text x="15" y="3" fontSize="7.5" fill="#506055" textAnchor="middle">
              E
            </text>
            <text x="-15" y="3" fontSize="7.5" fill="#506055" textAnchor="middle">
              W
            </text>
            <text x="0" y="19" fontSize="7.5" fill="#506055" textAnchor="middle">
              S
            </text>
          </g>

          {/* Dimension Line — Top Width */}
          <g>
            <line
              x1={plotGeom.x}
              y1={plotGeom.y - 14}
              x2={plotGeom.x + plotGeom.w}
              y2={plotGeom.y - 14}
              stroke="#6B7A70"
              strokeWidth="1.2"
            />
            <line
              x1={plotGeom.x}
              y1={plotGeom.y - 20}
              x2={plotGeom.x}
              y2={plotGeom.y - 8}
              stroke="#6B7A70"
              strokeWidth="1.2"
            />
            <line
              x1={plotGeom.x + plotGeom.w}
              y1={plotGeom.y - 20}
              x2={plotGeom.x + plotGeom.w}
              y2={plotGeom.y - 8}
              stroke="#6B7A70"
              strokeWidth="1.2"
            />
            <rect
              x={plotGeom.x + plotGeom.w / 2 - 38}
              y={plotGeom.y - 23}
              width="76"
              height="16"
              rx="4"
              fill="#F9FBF8"
            />
            <text
              x={plotGeom.x + plotGeom.w / 2}
              y={plotGeom.y - 11}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#1A241E"
              fontFamily="JetBrains Mono, monospace"
            >
              {dimensionLabels.widthLabel}
            </text>
          </g>

          {/* Dimension Line — Left Height */}
          <g>
            <line
              x1={plotGeom.x - 16}
              y1={plotGeom.y}
              x2={plotGeom.x - 16}
              y2={plotGeom.y + plotGeom.h}
              stroke="#6B7A70"
              strokeWidth="1.2"
            />
            <line
              x1={plotGeom.x - 22}
              y1={plotGeom.y}
              x2={plotGeom.x - 10}
              y2={plotGeom.y}
              stroke="#6B7A70"
              strokeWidth="1.2"
            />
            <line
              x1={plotGeom.x - 22}
              y1={plotGeom.y + plotGeom.h}
              x2={plotGeom.x - 10}
              y2={plotGeom.y + plotGeom.h}
              stroke="#6B7A70"
              strokeWidth="1.2"
            />
            <text
              x={plotGeom.x - 26}
              y={plotGeom.y + plotGeom.h / 2}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#1A241E"
              fontFamily="JetBrains Mono, monospace"
              transform={`rotate(-90 ${plotGeom.x - 26} ${plotGeom.y + plotGeom.h / 2})`}
            >
              {dimensionLabels.heightLabel}
            </text>
          </g>

          {/* Outer Earthen Bund / Fence Boundary */}
          {input.shape === 'irregular' ? (
            <path
              d={irregularPath}
              fill="#EFEAE0"
              stroke={hasAgroBorder ? '#1B4332' : '#7F5539'}
              strokeWidth={hasAgroBorder ? 6 : 4}
              strokeDasharray={hasAgroBorder ? '10 4' : undefined}
            />
          ) : (
            <rect
              x={plotGeom.x}
              y={plotGeom.y}
              width={plotGeom.w}
              height={plotGeom.h}
              rx={10}
              fill="#EFEAE0"
              stroke={hasAgroBorder ? '#1B4332' : '#7F5539'}
              strokeWidth={hasAgroBorder ? 6 : 4}
              strokeDasharray={hasAgroBorder ? '10 4' : undefined}
            />
          )}

          {/* Allocated Farm Zones */}
          <g clipPath={input.shape === 'irregular' ? 'url(#farm-irregular-clip)' : undefined}>
            {rects.map((r) => {
              const meta = ACTIVITY_META[r.allocation.key] ?? ACTIVITY_META.crops;
              const isSelected = selectedKey === r.allocation.key;
              const innerX = r.x + 2.5;
              const innerY = r.y + 2.5;
              const innerW = Math.max(8, r.w - 5);
              const innerH = Math.max(8, r.h - 5);
              const cx = innerX + innerW / 2;
              const cy = innerY + innerH / 2;
              const canShowSub = innerW >= 78 && innerH >= 52;
              const canShowLabel = innerW >= 46 && innerH >= 28;
              const areaText = formatArea(r.allocation.areaAcres, input.unit);

              return (
                <g
                  key={r.allocation.key}
                  onClick={() => onSelectZone(r.allocation)}
                  className="cursor-pointer transition-opacity"
                  role="button"
                  tabIndex={0}
                  aria-label={`${r.allocation.label}: ${areaText} (${r.allocation.percentage}%)`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectZone(r.allocation);
                    }
                  }}
                >
                  <rect
                    x={innerX}
                    y={innerY}
                    width={innerW}
                    height={innerH}
                    rx={6}
                    fill={meta.color}
                    stroke={isSelected ? '#111827' : meta.stroke}
                    strokeWidth={isSelected ? 3.2 : 1.5}
                    fillOpacity={selectedKey && !isSelected ? 0.72 : 1}
                  />

                  {renderZoneTexture(r.allocation.key, innerX, innerY, innerW, innerH)}

                  {/* Label Pill for readability */}
                  {canShowLabel && (
                    <g pointerEvents="none">
                      <rect
                        x={cx - Math.min(innerW / 2 - 4, 68)}
                        y={cy - (canShowSub ? 20 : 11)}
                        width={Math.min(innerW - 8, 136)}
                        height={canShowSub ? 40 : 22}
                        rx={6}
                        fill="#FFFFFF"
                        fillOpacity={0.9}
                        stroke={meta.stroke}
                        strokeOpacity={0.35}
                        strokeWidth={0.8}
                      />
                      <text
                        x={cx}
                        y={cy - (canShowSub ? 4 : -4)}
                        textAnchor="middle"
                        fontSize={innerW < 95 ? 10 : 11.5}
                        fontWeight="700"
                        fill="#1A241E"
                        fontFamily="Plus Jakarta Sans, DM Sans, sans-serif"
                      >
                        {meta.shortLabel}
                      </text>
                      {canShowSub && (
                        <text
                          x={cx}
                          y={cy + 12}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="600"
                          fill="#506055"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {areaText} ({r.allocation.percentage}%)
                        </text>
                      )}
                    </g>
                  )}
                </g>
              );
            })}
          </g>

          {/* Main Farm Access Gate (South Entry) */}
          <g transform={`translate(${plotGeom.x + plotGeom.w / 2}, ${plotGeom.y + plotGeom.h})`}>
            <rect
              x="-52"
              y="-6"
              width="104"
              height="12"
              rx="4"
              fill="#7F5539"
            />
            <rect
              x="-44"
              y="10"
              width="88"
              height="18"
              rx="4"
              fill="#1B4332"
            />
            <text
              x="0"
              y="22.5"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#FFFFFF"
              fontFamily="DM Sans, sans-serif"
            >
              MAIN GATE &amp; PATH
            </text>
          </g>

          {/* Footer Attribution */}
          <text
            x="24"
            y={SVG_H - 16}
            fill="#6B7A70"
            fontSize="10"
            fontFamily="DM Sans, sans-serif"
          >
            FarmGuard Smart Farm Planner · Conceptual layout — verify exact boundaries, slope &amp; drainage on-site before construction.
          </text>
        </svg>
      </div>
    );
  }
);
