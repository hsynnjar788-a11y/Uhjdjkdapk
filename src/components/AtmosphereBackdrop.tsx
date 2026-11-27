import React from 'react';

interface AtmosphereBackdropProps {
  isPlaying: boolean;
  isClimax: boolean;
}

export const AtmosphereBackdrop: React.FC<AtmosphereBackdropProps> = ({ isPlaying, isClimax }) => {
  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none">
      {/* Deep dark gradient */}
      <div className="absolute inset-0 bg-neutral-950" />

      {/* Moody radial glow that pulses when playing */}
      <div
        className={`absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full blur-[120px] transition-all duration-1000 ${
          isClimax
            ? 'bg-red-950/60 scale-125'
            : isPlaying
            ? 'bg-red-950/25 scale-105'
            : 'bg-neutral-900/30 scale-95'
        }`}
      />

      {/* Bottom cold ambient shadow */}
      <div className="absolute -bottom-40 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full blur-[140px] bg-zinc-900/40" />

      {/* Subtle vintage CRT / horror film grain effect overlay */}
      <div
        className="absolute inset-0 opacity-[0.035] bg-repeat mix-blend-overlay"
        style={{
          backgroundImage: `radial-gradient(rgba(255,255,255,0.8) 1px, transparent 0)`,
          backgroundSize: '24px 24px',
        }}
      />

      {/* Vignette border */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.85)_100%)]" />
    </div>
  );
};
