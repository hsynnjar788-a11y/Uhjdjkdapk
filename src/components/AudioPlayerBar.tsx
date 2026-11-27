import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  SkipBack,
  Download,
  Sparkles,
  Volume2,
  VolumeX,
  Sliders,
  Radio,
  Loader2,
} from 'lucide-react';
import { VoiceSettings, AudioPlaybackState } from '../types.ts';
import { AudioVisualizer } from './AudioVisualizer.tsx';

interface AudioPlayerBarProps {
  playbackState: AudioPlaybackState;
  voiceSettings: VoiceSettings;
  totalSections: number;
  hasGeneratedAudio: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  onNext: () => void;
  onPrev: () => void;
  onGenerateAiSpeech: () => void;
  onDownloadAudio: () => void;
  onChangeSpeed: (speed: number) => void;
  onToggleAmbience: () => void;
  onToggleSettingsModal: () => void;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  playbackState,
  voiceSettings,
  totalSections,
  hasGeneratedAudio,
  onTogglePlay,
  onReset,
  onNext,
  onPrev,
  onGenerateAiSpeech,
  onDownloadAudio,
  onChangeSpeed,
  onToggleAmbience,
  onToggleSettingsModal,
}) => {
  const isClimax = playbackState.activeSectionIndex >= totalSections - 2;

  return (
    <div className="sticky bottom-0 z-40 w-full bg-neutral-950/95 backdrop-blur-md border-t border-neutral-800/90 shadow-2xl font-['Cairo',sans-serif]">
      {/* Visualizer bar */}
      <AudioVisualizer
        isPlaying={playbackState.isPlaying}
        isClimax={isClimax}
      />

      <div className="max-w-4xl mx-auto px-4 pb-4 pt-1 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left Side: Status, Voice mode, and speed */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                playbackState.isPlaying
                  ? 'bg-red-500 animate-ping'
                  : 'bg-neutral-600'
              }`}
            />
            <div className="text-xs">
              <span className="text-neutral-400">
                {playbackState.activeSectionIndex >= 0
                  ? `الجملة ${playbackState.activeSectionIndex + 1} من ${totalSections}`
                  : 'جاهز للاستماع'}
              </span>
              <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-mono">
                <Radio className="w-3 h-3 text-red-500" />
                {hasGeneratedAudio
                  ? `Gemini TTS (${voiceSettings.voiceName})`
                  : 'الراوي الصوتي التفاعلي'}
              </div>
            </div>
          </div>

          {/* Speed Presets */}
          <div className="flex items-center gap-1 bg-neutral-900 border border-neutral-800 p-0.5 rounded-lg text-xs">
            {[0.75, 0.85, 1.0].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChangeSpeed(s)}
                className={`px-2 py-1 rounded text-xs font-mono transition-colors ${
                  voiceSettings.speed === s
                    ? 'bg-red-900/60 text-red-200 font-bold'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Center: Playback Controls */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onReset}
            title="إعادة البدء من الأول"
            className="p-2.5 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onPrev}
            disabled={playbackState.activeSectionIndex <= 0}
            title="العبارة السابقة"
            className="p-2.5 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            disabled={playbackState.isGenerating}
            title={playbackState.isPlaying ? 'إيقاف مؤقت' : 'تشغيل السرد'}
            className="p-4 rounded-full bg-gradient-to-tr from-red-800 to-red-600 text-white font-bold shadow-lg shadow-red-950/80 hover:from-red-700 hover:to-red-500 hover:scale-105 active:scale-95 transition-all"
          >
            {playbackState.isPlaying ? (
              <Pause className="w-6 h-6 fill-current" />
            ) : (
              <Play className="w-6 h-6 fill-current translate-x-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={playbackState.activeSectionIndex >= totalSections - 1}
            title="العبارة التالية"
            className="p-2.5 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {/* Ambient sound toggle */}
          <button
            type="button"
            onClick={onToggleAmbience}
            title={
              voiceSettings.enableAmbience
                ? 'إيقاف الخلفية المرعبة'
                : 'تفعيل الخلفية المرعبة (Ambience)'
            }
            className={`p-2.5 rounded-full border transition-colors ${
              voiceSettings.enableAmbience
                ? 'bg-red-950/60 border-red-800 text-red-300'
                : 'bg-neutral-900 border-neutral-800 text-neutral-500 hover:text-neutral-300'
            }`}
          >
            {voiceSettings.enableAmbience ? (
              <Volume2 className="w-4 h-4 text-red-400" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Right Side: AI TTS generation & Actions */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          {/* Gemini AI Voice Generator button */}
          <button
            type="button"
            onClick={onGenerateAiSpeech}
            disabled={playbackState.isGenerating}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-neutral-900 border border-red-900/50 hover:border-red-700 text-red-300 text-xs font-semibold hover:bg-neutral-800/80 transition-all shadow-sm"
          >
            {playbackState.isGenerating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-red-400" />
                <span>جاري توليد الصوت...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-red-400" />
                <span>توليد بالذكاء الاصطناعي</span>
              </>
            )}
          </button>

          {/* Download button if audio available */}
          {hasGeneratedAudio && (
            <button
              type="button"
              onClick={onDownloadAudio}
              title="تحميل الملف الصوتي (WAV)"
              className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700 transition-colors"
            >
              <Download className="w-4 h-4" />
            </button>
          )}

          {/* Settings modal button */}
          <button
            type="button"
            onClick={onToggleSettingsModal}
            title="إعدادات الصوت والتوجيه الدرامي"
            className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700 transition-colors"
          >
            <Sliders className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
