import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { StationLevels, StationType } from '../game/types';

export interface PowerWheelItem {
  key: keyof StationLevels;
  short: string;
  title: string;
  color: string;
  effect: string;
  formatBonus: (level: number) => string;
}

export const POWER_WHEEL_ITEMS: PowerWheelItem[] = [
  {
    key: 'upgrade',
    short: 'ARM',
    title: 'Armory Bay',
    color: '#ffc733',
    effect: 'Upgrades rifle Mk tier, white armor kit & gunner dome',
    formatBonus: (lv) => (lv <= 0 ? 'MK I' : `MK ${lv >= 6 ? 'III' : lv >= 3 ? 'II' : 'I'}`),
  },
  {
    key: 'power_proximity',
    short: 'AIM',
    title: 'Proximity Turret',
    color: '#26dcff',
    effect: 'Boosts auto-gunner accuracy & turret damage per level',
    formatBonus: (lv) => `+${lv * 4}%`,
  },
  {
    key: 'power_rocket',
    short: 'RKT',
    title: 'Rocket Foundry',
    color: '#ff5c24',
    effect: 'Increases rocket impact power & launcher punch',
    formatBonus: (lv) => `+${lv * 4}%`,
  },
  {
    key: 'power_speed',
    short: 'SPD',
    title: 'Turbo Drive',
    color: '#c7ff33',
    effect: 'Raises top driving speed & acceleration torque',
    formatBonus: (lv) => `+${lv * 4}%`,
  },
  {
    key: 'power_guns',
    short: 'GUN',
    title: 'Gun Array',
    color: '#ff3870',
    effect: 'Adds heavier calibre cannons & extra muzzle firepower',
    formatBonus: (lv) => `+${lv * 14}%`,
  },
  {
    key: 'power_wheels',
    short: 'WHL',
    title: 'Wheel System',
    color: '#14f0d1',
    effect: 'Upgrades tires for higher grip, bounce control & speed',
    formatBonus: (lv) => `+${Math.round(lv * 7.5)}%`,
  },
  {
    key: 'power_multishot',
    short: 'MLT',
    title: 'Salvo Splitter',
    color: '#d947f2',
    effect: 'Fires multiple simultaneous projectiles per shot',
    formatBonus: (lv) => `×${1 + Math.min(4, Math.floor((lv + 1) / 2))}`,
  },
  {
    key: 'power_jump',
    short: 'JMP',
    title: 'Jump Thrusters',
    color: '#38c7ff',
    effect: 'Boosts vertical jump thruster height & air clearance',
    formatBonus: (lv) => `+${Math.round(lv * 14.5)}%`,
  },
  {
    key: 'power_shield',
    short: 'SHD',
    title: 'Shield Matrix',
    color: '#4d9eff',
    effect: 'Reduces all incoming hull & armor damage taken',
    formatBonus: (lv) => `-${Math.round(lv * 4.5)}%`,
  },
  {
    key: 'power_reload',
    short: 'OC',
    title: 'Overclock Bay',
    color: '#ff8c24',
    effect: 'Speeds up power & super-rocket cooldown recovery',
    formatBonus: (lv) => `+${lv * 8}%`,
  },
  {
    key: 'power_magnet',
    short: 'MAG',
    title: 'Magnet Core',
    color: '#ad59ff',
    effect: 'Strengthens missile homing curve & lock tracking',
    formatBonus: (lv) => `+${lv * 12}%`,
  },
  {
    key: 'power_regen',
    short: 'REG',
    title: 'Nano Repair',
    color: '#33f585',
    effect: 'Continuously regenerates hull HP in combat',
    formatBonus: (lv) => `+${(lv * 1.6).toFixed(1)}/s`,
  },
  {
    key: 'power_emp',
    short: 'EMP',
    title: 'EMP Coil',
    color: '#808cfa',
    effect: 'Slows & disrupts enemy buggies hit by your weapons',
    formatBonus: (lv) => `+${lv * 4}%`,
  },
  {
    key: 'power_crit',
    short: 'OPT',
    title: 'Optics Bay',
    color: '#fff085',
    effect: 'Raises critical strike chance for bonus burst damage',
    formatBonus: (lv) => `+${lv * 6}%`,
  },
  {
    key: 'power_blast',
    short: 'BLT',
    title: 'Blast Core',
    color: '#fa706b',
    effect: 'Expands splash radius of rockets & explosions',
    formatBonus: (lv) => `+${lv * 10}%`,
  },
];

const POWER_META_MAP = new Map<StationType, PowerWheelItem>(
  POWER_WHEEL_ITEMS.map((item) => [item.key, item]),
);

export function getPowerUpMeta(type: StationType | null): PowerWheelItem | null {
  if (!type) return null;
  return POWER_META_MAP.get(type) ?? null;
}

function polarToCartesian(cx: number, cy: number, r: number, angleRad: number) {
  return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) };
}

function wedgePath(cx: number, cy: number, rIn: number, rOut: number, startRad: number, endRad: number): string {
  const sOut = polarToCartesian(cx, cy, rOut, startRad);
  const eOut = polarToCartesian(cx, cy, rOut, endRad);
  const eIn = polarToCartesian(cx, cy, rIn, endRad);
  const sIn = polarToCartesian(cx, cy, rIn, startRad);
  const largeArc = endRad - startRad > Math.PI ? 1 : 0;
  return [
    `M ${sOut.x.toFixed(2)} ${sOut.y.toFixed(2)}`,
    `A ${rOut.toFixed(2)} ${rOut.toFixed(2)} 0 ${largeArc} 1 ${eOut.x.toFixed(2)} ${eOut.y.toFixed(2)}`,
    `L ${eIn.x.toFixed(2)} ${eIn.y.toFixed(2)}`,
    `A ${rIn.toFixed(2)} ${rIn.toFixed(2)} 0 ${largeArc} 0 ${sIn.x.toFixed(2)} ${sIn.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

interface PowerWheelProps {
  stationLevels: StationLevels;
  chargingType: StationType | null;
  chargingPct: number;
  flashType: StationType | null;
  size?: number;
  compact?: boolean;
}

export function PowerWheel({
  stationLevels,
  chargingType,
  chargingPct,
  flashType,
  size = 62,
  compact = false,
}: PowerWheelProps) {
  const [expanded, setExpanded] = useState(false);

  const { totalLevels, acquiredCount, enhancementPct } = useMemo(() => {
    let total = 0;
    let count = 0;
    for (const item of POWER_WHEEL_ITEMS) {
      const lv = stationLevels[item.key] ?? 0;
      total += lv;
      if (lv > 0) count += 1;
    }
    const pct = Math.round((total / (POWER_WHEEL_ITEMS.length * 10)) * 100);
    return { totalLevels: total, acquiredCount: count, enhancementPct: pct };
  }, [stationLevels]);

  const activeMeta = getPowerUpMeta(flashType) ?? getPowerUpMeta(chargingType);
  const cx = 50;
  const cy = 50;
  const rInner = 20;
  const rOuter = 44;
  const step = (Math.PI * 2) / POWER_WHEEL_ITEMS.length;
  const gap = 0.036;

  return (
    <div className="relative pointer-events-auto">
      <button
        type="button"
        tabIndex={-1}
        title="Power Wheel — click to view all acquired enhancements"
        onClick={(e) => {
          e.currentTarget.blur();
          setExpanded((v) => !v);
        }}
        className="tac-panel cursor-pointer p-[3px] flex items-center gap-1.5 hover:brightness-110 transition-all"
        style={
          activeMeta
            ? {
                boxShadow: `0 0 14px ${activeMeta.color}66, inset 0 0 8px ${activeMeta.color}33`,
                borderColor: activeMeta.color,
              }
            : undefined
        }
      >
        <div
          className="tac-screen relative rounded-full flex items-center justify-center shrink-0"
          style={{ width: size, height: size }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {POWER_WHEEL_ITEMS.map((item, idx) => {
              const start = -Math.PI / 2 + idx * step + gap / 2;
              const end = -Math.PI / 2 + (idx + 1) * step - gap / 2;
              const lv = stationLevels[item.key] ?? 0;
              const isCharging = chargingType === item.key;
              const isFlashing = flashType === item.key;
              const fillR = rInner + ((rOuter - rInner) * Math.max(0, Math.min(10, lv))) / 10;

              return (
                <g key={item.key}>
                  {/* Empty capacity track */}
                  <path
                    d={wedgePath(cx, cy, rInner, rOuter, start, end)}
                    fill={isCharging ? `${item.color}28` : 'rgba(20, 42, 34, 0.72)'}
                    stroke={isCharging || isFlashing ? item.color : 'rgba(92, 168, 128, 0.22)'}
                    strokeWidth={isCharging || isFlashing ? 1.5 : 0.7}
                  />
                  {/* Filled radial enhancement wedge */}
                  {lv > 0 && (
                    <path
                      d={wedgePath(cx, cy, rInner, fillR, start, end)}
                      fill={item.color}
                      fillOpacity={isFlashing ? 1 : 0.88}
                      stroke={isFlashing ? '#ffffff' : 'none'}
                      strokeWidth={isFlashing ? 1.2 : 0}
                    />
                  )}
                  {/* Outer charging progress arc */}
                  {isCharging && chargingPct > 0 && (
                    <path
                      d={wedgePath(
                        cx,
                        cy,
                        rOuter + 1.5,
                        rOuter + 4.5,
                        start,
                        start + ((end - start) * Math.min(100, chargingPct)) / 100,
                      )}
                      fill={item.color}
                    />
                  )}
                </g>
              );
            })}
            {/* Center hub */}
            <circle
              cx={cx}
              cy={cy}
              r={rInner - 1.5}
              fill="rgba(8, 22, 18, 0.96)"
              stroke={activeMeta ? activeMeta.color : 'rgba(116, 224, 168, 0.42)'}
              strokeWidth={activeMeta ? 1.8 : 1.1}
            />
            <text
              x={cx}
              y={49}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={activeMeta ? activeMeta.color : '#e8f8ee'}
              fontSize="14.5"
              fontWeight="800"
              fontFamily="monospace"
            >
              {totalLevels}
            </text>
            <text
              x={cx}
              y={60.5}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#9fd6b6"
              fontSize="6.5"
              fontWeight="700"
              fontFamily="monospace"
            >
              +{enhancementPct}%
            </text>
          </svg>
        </div>

        {!compact && (
          <div className="pr-1.5 hidden lg:flex flex-col items-start text-left leading-tight font-mono-num">
            <span className="text-[7px] uppercase tracking-[0.08em] text-[#98caa9]">
              PWR WHEEL
            </span>
            <span className="text-[11px] font-bold text-[#e9faf0] whitespace-nowrap">
              {acquiredCount}/{POWER_WHEEL_ITEMS.length}{' '}
              <span className="text-[8.5px] text-[#78f2ad]">+{enhancementPct}%</span>
            </span>
            <span className="text-[7.5px] uppercase text-[#a8ccb4] whitespace-nowrap max-w-[78px] truncate">
              {activeMeta ? activeMeta.short + ' ACTIVE' : `LV ${totalLevels}/150`}
            </span>
          </div>
        )}
      </button>

      {expanded && (
        <div
          className="tac-panel fixed sm:absolute bottom-24 sm:bottom-[calc(100%+8px)] left-1/2 sm:left-0 -translate-x-1/2 sm:translate-x-0 w-[min(320px,calc(100vw-20px))] p-[5px] z-40 shadow-[0_12px_36px_rgba(0,0,0,0.72)]"
        >
          <div className="tac-screen p-2 flex flex-col gap-1.5">
            <div className="flex items-center justify-between border-b border-[rgba(106,232,174,0.2)] pb-1">
              <div className="font-mono-num uppercase leading-tight">
                <div className="text-[10px] font-bold text-[#e8f8ee]">
                  POWER WHEEL · {acquiredCount}/{POWER_WHEEL_ITEMS.length} ACTIVE
                </div>
                <div className="text-[7.5px] text-[#9ad1b0]">
                  TOTAL ENHANCEMENT: LV {totalLevels}/150 (+{enhancementPct}%)
                </div>
              </div>
              <button
                type="button"
                aria-label="Close power wheel"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setExpanded(false);
                }}
                className="tac-btn tac-btn-olive p-1 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-1 max-h-[260px] overflow-y-auto pr-0.5">
              {POWER_WHEEL_ITEMS.map((item) => {
                const lv = stationLevels[item.key] ?? 0;
                const isCharging = chargingType === item.key;
                return (
                  <div
                    key={item.key}
                    className="rounded-[2px] px-1.5 py-1 border flex flex-col gap-0.5"
                    style={{
                      background: isCharging ? `${item.color}1e` : 'rgba(8, 22, 18, 0.72)',
                      borderColor: isCharging
                        ? item.color
                        : lv > 0
                          ? `${item.color}55`
                          : 'rgba(100, 175, 136, 0.14)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-1 font-mono-num text-[8.5px] leading-none">
                      <span className="flex items-center gap-1.5 font-bold uppercase text-[#ecf8f1]">
                        <span
                          className="inline-block w-2 h-2 rounded-full shrink-0"
                          style={{ background: item.color, opacity: lv > 0 || isCharging ? 1 : 0.35 }}
                        />
                        {item.title}
                        {isCharging && (
                          <span style={{ color: item.color }}>· CHARGING</span>
                        )}
                      </span>
                      <span className="font-bold whitespace-nowrap" style={{ color: lv > 0 ? item.color : '#739182' }}>
                        LV {lv}/10 · {item.formatBonus(lv)}
                      </span>
                    </div>
                    <div className="h-[3px] w-full bg-[rgba(12,26,20,0.9)] rounded-[1px] overflow-hidden">
                      <div
                        className="h-full transition-[width] duration-150"
                        style={{
                          width: `${(lv / 10) * 100}%`,
                          background: item.color,
                        }}
                      />
                    </div>
                    <div className="text-[7px] font-mono-num text-[#a6cbb4] leading-tight">
                      {item.effect}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
