import { Crosshair, Flame, Lock, Rocket, Target, Unlock, X, ZoomIn } from 'lucide-react';
import type { TelemetrySnapshot } from '../game/types';

interface GunnerOpticHudProps {
  telemetry: TelemetrySnapshot;
  onExitGunner: () => void;
  onSetZoom: (z: 1 | 2 | 4 | 6) => void;
  onToggleTrackLock: () => void;
  onSetManualFire: (active: boolean) => void;
  onFirePower: () => void;
  onFireSuper: () => void;
}

const ZOOM_STEPS: Array<1 | 2 | 4 | 6> = [1, 2, 4, 6];

export function GunnerOpticHud({
  telemetry,
  onExitGunner,
  onSetZoom,
  onToggleTrackLock,
  onSetManualFire,
  onFirePower,
  onFireSuper,
}: GunnerOpticHudProps) {
  if (!telemetry.gunnerMode) return null;

  const lockReady = telemetry.lockProgress >= 0.99;
  const solutionColor = telemetry.gunnerLeadReady
    ? '#4dff9b'
    : telemetry.gunnerTrackLock
      ? '#38f0ff'
      : '#a8f0c8';

  // Compass bearing label
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const dirIdx = Math.round(((telemetry.gunnerWorldYawDeg % 360) + 360) % 360 / 45) % 8;
  const dirLbl = dirs[dirIdx];

  return (
    <div className="fixed inset-0 z-30 pointer-events-none select-none overflow-hidden">
      {/* Subtle tactical digital optic vignette & scanline corner framing */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(16,40,28,0) 44%, rgba(6,16,12,0.52) 78%, rgba(4,10,8,0.86) 100%)',
        }}
      />

      {/* Corner digital aperture brackets */}
      <div aria-hidden="true" className="absolute inset-6 sm:inset-10">
        <span className="absolute top-0 left-0 w-7 h-7 border-t-2 border-l-2 border-[#67f2a6]/60" />
        <span className="absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2 border-[#67f2a6]/60" />
        <span className="absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2 border-[#67f2a6]/60" />
        <span className="absolute bottom-0 right-0 w-7 h-7 border-b-2 border-r-2 border-[#67f2a6]/60" />
      </div>

      {/* Top digital azimuth bearing & optical status bar */}
      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 flex items-center gap-2 sm:gap-3 px-3 py-1 rounded-[3px] bg-[rgba(8,22,16,0.84)] border border-[#67f2a6]/40 font-mono-num text-[9px] sm:text-[10.5px] uppercase text-[#d8f8e6] shadow-[0_6px_18px_rgba(0,0,0,0.55)]">
        <span className="font-bold text-[#67f2a6] flex items-center gap-1">
          <Crosshair className="w-3 h-3" />
          FCS OPTIC
        </span>
        <span className="text-[#88bfa0]">|</span>
        <span>
          HDG <strong className="text-white">{String(telemetry.gunnerWorldYawDeg).padStart(3, '0')}°</strong> {dirLbl}
        </span>
        <span className="hidden sm:inline">
          ELV <strong className="text-white">{telemetry.gunnerPitchDeg >= 0 ? `+${telemetry.gunnerPitchDeg}` : telemetry.gunnerPitchDeg}°</strong>
        </span>
        <span className="text-[#88bfa0]">|</span>
        <span className="font-bold text-[#38f0ff]">{telemetry.gunnerZoom}.0× ZOOM</span>
        {telemetry.gunnerTrackLock && (
          <span className="px-1.5 py-[1px] rounded-[2px] bg-[#38f0ff]/20 border border-[#38f0ff] text-[#38f0ff] font-bold">
            TRACK LOCK
          </span>
        )}
        {telemetry.gunnerLeadReady && (
          <span className="px-1.5 py-[1px] rounded-[2px] bg-[#4dff9b]/20 border border-[#4dff9b] text-[#4dff9b] font-bold">
            SOLUTION
          </span>
        )}
      </div>

      {/* Center Digital Ballistic Mil-Dot Reticle & Elevation Drop Ladder */}
      <svg
        viewBox="0 0 200 200"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[210px] h-[210px] sm:w-[270px] sm:h-[270px]"
        aria-hidden="true"
      >
        {/* Outer precision circle */}
        <circle
          cx="100"
          cy="100"
          r="64"
          fill="none"
          stroke={solutionColor}
          strokeOpacity="0.32"
          strokeWidth="0.65"
          strokeDasharray="6 6"
        />
        {/* Inner optical ring */}
        <circle
          cx="100"
          cy="100"
          r="16"
          fill="none"
          stroke={solutionColor}
          strokeOpacity="0.88"
          strokeWidth={telemetry.gunnerLeadReady ? 1.4 : 0.9}
        />
        {/* Center dot */}
        <circle cx="100" cy="100" r="1.4" fill={solutionColor} />

        {/* Horizontal mil-dot stadia lines */}
        <line x1="22" y1="100" x2="78" y2="100" stroke={solutionColor} strokeOpacity="0.72" strokeWidth="0.85" />
        <line x1="122" y1="100" x2="178" y2="100" stroke={solutionColor} strokeOpacity="0.72" strokeWidth="0.85" />
        {[38, 52, 66, 134, 148, 162].map((x) => (
          <line key={x} x1={x} y1="97.5" x2={x} y2="102.5" stroke={solutionColor} strokeOpacity="0.65" strokeWidth="0.75" />
        ))}

        {/* Vertical top line & lower ballistic drop ladder */}
        <line x1="100" y1="28" x2="100" y2="78" stroke={solutionColor} strokeOpacity="0.65" strokeWidth="0.8" />
        <line x1="100" y1="122" x2="100" y2="176" stroke={solutionColor} strokeOpacity="0.65" strokeWidth="0.8" />
        {[128, 140, 152, 164].map((y, idx) => (
          <g key={y}>
            <line
              x1={100 - (idx + 2) * 3}
              y1={y}
              x2={100 + (idx + 2) * 3}
              y2={y}
              stroke={solutionColor}
              strokeOpacity="0.68"
              strokeWidth="0.75"
            />
            <text
              x={106 + (idx + 2) * 3}
              y={y + 1.5}
              fill={solutionColor}
              fillOpacity="0.72"
              fontSize="4.6"
              fontFamily="monospace"
            >
              {(idx + 1) * 100}
            </text>
          </g>
        ))}

        {/* Rocket lock progress arc around center reticle */}
        {telemetry.lockTargetName && telemetry.lockProgress > 0.04 && (
          <circle
            cx="100"
            cy="100"
            r="26"
            fill="none"
            stroke={lockReady ? '#4dff9b' : '#ffb838'}
            strokeWidth="2.1"
            strokeDasharray={`${Math.PI * 52 * Math.min(1, telemetry.lockProgress)} ${Math.PI * 52}`}
            transform="rotate(-90 100 100)"
          />
        )}
      </svg>

      {/* Live Target Boxes + Predictive Ballistic Lead Intercept Vector Lines */}
      <svg className="absolute inset-0 w-full h-full" aria-hidden="true">
        {telemetry.gunnerTargets.map((t) => {
          const lineCol = t.isLocked && lockReady
            ? '#4dff9b'
            : t.alignedOnLead
              ? '#4dff9b'
              : t.hasLineOfSight
                ? '#ff7048'
                : '#f2b857';
          return (
            <line
              key={`vec-${t.id}`}
              x1={`${t.screenX * 100}%`}
              y1={`${t.screenY * 100}%`}
              x2={`${t.leadX * 100}%`}
              y2={`${t.leadY * 100}%`}
              stroke={lineCol}
              strokeOpacity={t.hasLineOfSight ? 0.72 : 0.35}
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
          );
        })}
      </svg>

      {telemetry.gunnerTargets.map((t) => {
        const boxCol = t.isLocked && lockReady
          ? '#4dff9b'
          : t.hasLineOfSight
            ? '#ff5e48'
            : '#f2b857';
        const zoneTxt =
          t.weakZone === 'rear'
            ? 'REAR 1.4×'
            : t.weakZone === 'front'
              ? 'FRONT 1.35×'
              : 'SIDE 0.65×';
        return (
          <div key={t.id}>
            {/* Enemy hull tracking bracket */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${t.screenX * 100}%`, top: `${t.screenY * 100}%` }}
            >
              <div
                className="relative w-11 h-9 rounded-[2px]"
                style={{
                  border: `1.5px solid ${boxCol}`,
                  boxShadow: t.isLocked ? `0 0 12px ${boxCol}66` : undefined,
                  opacity: t.hasLineOfSight ? 1 : 0.52,
                }}
              >
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono-num text-[8px] font-bold uppercase px-1 rounded-[2px] bg-[rgba(8,18,14,0.85)]" style={{ color: boxCol }}>
                  {t.name} · {t.distM}M
                </div>
                {/* Live HP bar */}
                <div className="absolute -bottom-1.5 inset-x-0 h-[3px] bg-black/70 overflow-hidden">
                  <div className="h-full" style={{ width: `${t.hpPct}%`, background: t.hpPct > 50 ? '#4dff9b' : '#ff5e48' }} />
                </div>
                <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono-num text-[7.5px] uppercase text-[#d8f8e6] bg-[rgba(8,18,14,0.8)] px-1 rounded-[2px]">
                  {zoneTxt} · {t.speedKmh}KM/H
                </div>
                {t.isLocked && (
                  <div className="absolute -right-12 top-1/2 -translate-y-1/2 whitespace-nowrap font-mono-num text-[7.5px] font-bold px-1 py-[1px] rounded-[2px] border" style={{ borderColor: boxCol, color: boxCol, background: 'rgba(6,16,12,0.88)' }}>
                    {lockReady ? 'LOCKED!' : `${t.lockPct}%`}
                  </div>
                )}
              </div>
            </div>

            {/* Predictive Ballistic Lead Intercept Pip */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              style={{ left: `${t.leadX * 100}%`, top: `${t.leadY * 100}%` }}
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center"
                style={{
                  border: `1.8px solid ${t.alignedOnLead ? '#4dff9b' : '#38f0ff'}`,
                  boxShadow: t.alignedOnLead ? '0 0 12px #4dff9b99' : '0 0 6px #38f0ff55',
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: t.alignedOnLead ? '#4dff9b' : '#38f0ff' }}
                />
              </div>
              <span className="mt-0.5 font-mono-num text-[7px] font-bold uppercase text-[#9ef2ff] bg-[rgba(6,16,12,0.8)] px-1 rounded-[2px] whitespace-nowrap">
                {t.alignedOnLead ? 'FIRE!' : `LEAD ${t.leadSec}s`}
              </span>
            </div>
          </div>
        );
      })}

      {/* Mini Turret-vs-Chassis Orientation Indicator (Bottom-Left) */}
      <div className="fixed bottom-[calc(max(12px,env(safe-area-inset-bottom))+10px)] left-[max(10px,env(safe-area-inset-left))] tac-panel p-[3px] hidden sm:block">
        <div className="tac-screen w-[76px] h-[76px] flex flex-col items-center justify-center gap-0.5">
          <svg viewBox="0 0 60 60" className="w-[50px] h-[50px]">
            <circle cx="30" cy="30" r="24" fill="none" stroke="rgba(103,242,166,0.28)" strokeWidth="1" />
            {/* Chassis arrow pointing UP */}
            <rect x="23" y="17" width="14" height="26" rx="3" fill="rgba(103,242,166,0.18)" stroke="#67f2a6" strokeWidth="1.2" />
            <polygon points="30,11 25,18 35,18" fill="#67f2a6" />
            {/* Turret barrel vector rotated relative to chassis */}
            <g transform={`rotate(${telemetry.gunnerTurretRelDeg} 30 30)`}>
              <line x1="30" y1="30" x2="30" y2="8" stroke="#38f0ff" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="30" cy="30" r="4" fill="#38f0ff" />
            </g>
          </svg>
          <span className="font-mono-num text-[7.5px] font-bold text-[#9ef2ff] leading-none">
            {telemetry.gunnerTurretRelDeg >= 0 ? `+${telemetry.gunnerTurretRelDeg}°` : `${telemetry.gunnerTurretRelDeg}°`}
          </span>
        </div>
      </div>

      {/* Interactive Gunner Fire-Control Console Strip (Bottom Center — works smoothly on Desktop & Mobile!) */}
      <div className="fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 pointer-events-auto">
        <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap justify-center">
          {/* Zoom selector pills */}
          <div className="tac-panel p-[2px] flex items-center gap-0.5">
            <ZoomIn className="w-3 h-3 text-[#67f2a6] mx-1 hidden sm:block" />
            {ZOOM_STEPS.map((z) => (
              <button
                key={z}
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSetZoom(z);
                }}
                className={`cursor-pointer px-2 py-1.5 rounded-[2px] font-mono-num text-[9.5px] sm:text-[10.5px] font-bold uppercase transition-colors ${
                  telemetry.gunnerZoom === z
                    ? 'bg-[#38f0ff] text-[#05181a]'
                    : 'text-[#cdebd8] hover:bg-[#193b2f]'
                }`}
              >
                {z}×
              </button>
            ))}
          </div>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleTrackLock();
            }}
            className={`tac-btn cursor-pointer px-2.5 py-2 text-[9.5px] sm:text-[10.5px] font-display font-bold uppercase tracking-wider flex items-center gap-1 ${
              telemetry.gunnerTrackLock ? 'tac-btn-blue ring-1 ring-[#38f0ff]' : 'tac-btn-olive'
            }`}
          >
            {telemetry.gunnerTrackLock ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            Lock [T]
          </button>

          {/* Hold-to-Fire main cannon trigger */}
          <button
            type="button"
            tabIndex={-1}
            onPointerDown={(e) => {
              e.preventDefault();
              try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
              onSetManualFire(true);
            }}
            onPointerUp={() => onSetManualFire(false)}
            onPointerCancel={() => onSetManualFire(false)}
            onLostPointerCapture={() => onSetManualFire(false)}
            className="tac-btn tac-btn-gas cursor-pointer px-4 sm:px-5 py-2 text-[10px] sm:text-[11px] font-display font-bold uppercase tracking-wider flex items-center gap-1 touch-none"
          >
            <Target className="w-3.5 h-3.5" />
            Fire
          </button>

          <button
            type="button"
            tabIndex={-1}
            disabled={telemetry.powerCooldown > 0.05}
            onClick={(e) => {
              e.currentTarget.blur();
              onFirePower();
            }}
            className={`tac-btn cursor-pointer px-2.5 py-2 text-[9.5px] sm:text-[10.5px] font-display font-bold uppercase tracking-wider flex items-center gap-1 ${
              telemetry.powerCooldown <= 0.05 ? 'tac-btn-red' : 'tac-btn-olive opacity-60'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            {telemetry.powerCooldown <= 0.05 ? 'PWR [E]' : `${telemetry.powerCooldown.toFixed(1)}s`}
          </button>

          <button
            type="button"
            tabIndex={-1}
            disabled={telemetry.superRocketCooldown > 0.05}
            onClick={(e) => {
              e.currentTarget.blur();
              onFireSuper();
            }}
            className={`tac-btn cursor-pointer px-2.5 py-2 text-[9.5px] sm:text-[10.5px] font-display font-bold uppercase tracking-wider flex items-center gap-1 ${
              telemetry.superRocketCooldown <= 0.05 ? 'tac-btn-amber' : 'tac-btn-olive opacity-60'
            }`}
          >
            <Rocket className="w-3.5 h-3.5" />
            {telemetry.superRocketCooldown <= 0.05 ? 'SUP [B]' : `${telemetry.superRocketCooldown.toFixed(1)}s`}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onExitGunner();
            }}
            className="tac-btn tac-btn-red cursor-pointer px-2.5 py-2 text-[9.5px] sm:text-[10.5px] font-display font-bold uppercase tracking-wider flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" />
            Exit [V]
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-3 font-mono-num text-[8px] uppercase text-[#a8dbb9] bg-[rgba(6,16,12,0.72)] px-2.5 py-0.5 rounded-[2px]">
          <span>Mouse/Drag: Aim</span>
          <span>Scroll/[Z]: Zoom</span>
          <span>RMB/[T]: Track Lock</span>
          <span>LMB/[F]: Fire</span>
          <span>WASD: Drive</span>
        </div>
      </div>
    </div>
  );
}
