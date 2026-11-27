import React from 'react';
import { Volume2, Pause, Clock, AlertTriangle, Eye } from 'lucide-react';
import { StorySection } from '../types.ts';

interface StoryScriptViewerProps {
  sections: StorySection[];
  activeSectionIndex: number;
  isPlaying: boolean;
  onSelectSection: (index: number) => void;
}

export const StoryScriptViewer: React.FC<StoryScriptViewerProps> = ({
  sections,
  activeSectionIndex,
  isPlaying,
  onSelectSection,
}) => {
  return (
    <div className="w-full space-y-4 font-['Cairo',sans-serif]">
      {sections.map((sec, idx) => {
        const isActive = activeSectionIndex === idx;
        const isClimax = sec.id.startsWith('climax');
        const isLongPause = sec.id === 'screen-1';

        return (
          <div key={sec.id} className="relative group">
            {/* Main Script Sentence Card */}
            <div
              id={`story-section-${idx}`}
              onClick={() => onSelectSection(idx)}
              className={`relative rounded-xl p-5 md:p-6 transition-all duration-300 cursor-pointer border ${
                isActive
                  ? 'bg-neutral-900/90 border-red-700/60 shadow-lg shadow-red-950/40 ring-1 ring-red-600/30'
                  : 'bg-neutral-900/40 border-neutral-800/80 hover:bg-neutral-900/70 hover:border-neutral-700/70'
              } ${isClimax ? 'bg-red-950/20 border-red-900/40' : ''}`}
            >
              {/* Active Indicator Bar */}
              {isActive && (
                <div className="absolute right-0 top-3 bottom-3 w-1 bg-red-600 rounded-l shadow-[0_0_12px_rgba(220,38,38,0.8)]" />
              )}

              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  {/* Metadata / Tone badge */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-neutral-300 font-mono">
                      #{idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        isActive
                          ? 'bg-red-950/80 text-red-300 border border-red-800/50'
                          : 'bg-neutral-800/70 text-neutral-300'
                      }`}
                    >
                      {sec.tone}
                    </span>

                    {sec.pauseAfterMs >= 2000 && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-amber-300/90 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-800/40">
                        <Clock className="w-3 h-3" />
                        وقفة هادئة ({(sec.pauseAfterMs / 1000).toFixed(1)} ث)
                      </span>
                    )}

                    {isClimax && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-red-300 bg-red-950/70 px-2 py-0.5 rounded border border-red-700/50 animate-pulse">
                        <AlertTriangle className="w-3 h-3 text-red-300" />
                        ذروة الرعب
                      </span>
                    )}
                  </div>

                  {/* The Sentence Text */}
                  <p
                    className={`text-lg md:text-xl leading-relaxed tracking-wide transition-colors ${
                      isActive
                        ? 'text-red-100 font-bold'
                        : isClimax
                        ? 'text-neutral-200 font-semibold'
                        : 'text-neutral-300 group-hover:text-neutral-100'
                    }`}
                  >
                    {sec.text}
                  </p>
                </div>

                {/* Quick play action icon */}
                <button
                  type="button"
                  aria-label="استمع لهذه العبارة"
                  className={`p-2.5 rounded-lg border transition-all ${
                    isActive && isPlaying
                      ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-600/30'
                      : 'bg-neutral-800/50 border-neutral-700/50 text-neutral-400 group-hover:text-neutral-200 group-hover:border-neutral-600'
                  }`}
                >
                  {isActive && isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Visual indicator for dramatic pause in text script */}
            {isLongPause && (
              <div className="py-2 flex items-center justify-center gap-3 text-xs text-red-300/80 font-mono select-none">
                <span className="h-px w-16 bg-red-900/40" />
                <span className="flex items-center gap-1.5 bg-neutral-900/80 px-3 py-1 rounded-full border border-red-900/40">
                  <Eye className="w-3 h-3 text-red-300" />
                  [ وقفة طويلة - صمت مطبق وترقب ]
                </span>
                <span className="h-px w-16 bg-red-900/40" />
              </div>
            )}

            {sec.id === 'climax-1' && (
              <div className="py-1 flex items-center justify-center gap-3 text-xs text-red-300/80 font-mono select-none">
                <span className="h-px w-12 bg-neutral-800" />
                <span className="bg-neutral-900/60 px-2.5 py-0.5 rounded text-[11px] border border-neutral-800 text-neutral-300">
                  [ وقفة قصيرة وهامسة ]
                </span>
                <span className="h-px w-12 bg-neutral-800" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
