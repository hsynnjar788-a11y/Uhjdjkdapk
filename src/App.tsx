import React, { useState, useEffect, useRef } from 'react';
import {
  Skull,
  Radio,
  Share2,
  Copy,
  Check,
  Sparkles,
  Info,
  PhoneCall,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';
import {
  StorySection,
  StoryData,
  VoiceSettings,
  AudioPlaybackState,
} from './types.ts';
import { AtmosphereBackdrop } from './components/AtmosphereBackdrop.tsx';
import { StoryScriptViewer } from './components/StoryScriptViewer.tsx';
import { AudioPlayerBar } from './components/AudioPlayerBar.tsx';
import { VoiceSettingsModal } from './components/VoiceSettingsModal.tsx';
import {
  createWavBlobFromAudioData,
  horrorAmbience,
} from './utils/audio.ts';

export default function App() {
  const [story, setStory] = useState<StoryData | null>(null);
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>({
    voiceName: 'Charon',
    speed: 0.85, // Default slow creepy pace
    pitch: 0.7,
    voiceDirection: 'رجل، هادئ جدًا، مخيف، غامض، وبسرعة بطيئة',
    enableAmbience: true,
    ambienceVolume: 0.35,
    voiceVolume: 1.0,
  });

  const [playbackState, setPlaybackState] = useState<AudioPlaybackState>({
    isPlaying: false,
    activeSectionIndex: -1,
    currentTime: 0,
    duration: 0,
    isGenerating: false,
    audioSource: null,
    error: null,
  });

  const [hasGeneratedAudio, setHasGeneratedAudio] = useState(false);
  const [audioBlobUrl, setAudioBlobUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const isPlayingRef = useRef(false);
  isPlayingRef.current = playbackState.isPlaying;

  // Load initial story data from server
  useEffect(() => {
    fetch('/api/story')
      .then((res) => res.json())
      .then((data: StoryData) => {
        setStory(data);
      })
      .catch(() => {
        // Fallback static data if fetch fails
        setStory({
          title: 'موقع غريب في ليلة هادئة',
          voiceDirection: 'رجل، هادئ جدًا، مخيف، غامض، وبسرعة بطيئة',
          sections: [
            {
              id: 'intro-1',
              text: 'في ليلة هادية... كان أحمد بيتصفح الإنترنت لوحده.',
              pauseAfterMs: 1200,
              ambience: 'rain_drone',
              tone: 'هادئ، غامض، متريث',
            },
            {
              id: 'intro-2',
              text: 'وفجأة... ظهر قدامه موقع غريب... مكنش عمره شافه قبل كده.',
              pauseAfterMs: 1400,
              ambience: 'glitch_hum',
              tone: 'مفاجأة خافتة، نبرة تحذيرية',
            },
            {
              id: 'shock-1',
              text: 'وكان أغرب حاجة... إن الموقع... كاتب رقم تليفونه.',
              pauseAfterMs: 1500,
              ambience: 'tension_rise',
              tone: 'صدمة هامسة، توجس',
            },
            {
              id: 'ring-1',
              text: 'قبل ما يفهم أي حاجة... تليفونه رِن.',
              pauseAfterMs: 1800,
              ambience: 'phone_ring',
              tone: 'مباغتة، رعب حابس للأنفاس',
            },
            {
              id: 'answer-1',
              text: 'المكالمة كانت من رقم مجهول... لكنه... رد.',
              pauseAfterMs: 1600,
              ambience: 'silence_eerie',
              tone: 'تردد، حذر مميت',
            },
            {
              id: 'silence-1',
              text: 'في البداية... مفيش صوت.',
              pauseAfterMs: 2000,
              ambience: 'heartbeat_slow',
              tone: 'سكون مطبق، ترقب مرعب',
            },
            {
              id: 'voice-1',
              text: 'وبعدين... سمع صوتًا من الطرف الآخر.',
              pauseAfterMs: 1400,
              ambience: 'low_drone',
              tone: 'انكشاف، همس مريب',
            },
            {
              id: 'twist-1',
              text: 'لكن الصوت... كان صوته هو.',
              pauseAfterMs: 1800,
              ambience: 'horror_chord',
              tone: 'ذهول، رعب نفسي عميق',
            },
            {
              id: 'camera-1',
              text: 'أحمد بص على شاشة الموبايل... وكانت الكاميرا مفتوحة.',
              pauseAfterMs: 1500,
              ambience: 'shiver',
              tone: 'ارتباك بارد، فزع',
            },
            {
              id: 'camera-2',
              text: 'لكن الكاميرا... كانت بتصوره... من وراه.',
              pauseAfterMs: 1800,
              ambience: 'paranoia',
              tone: 'قشعريرة، إدراك مميت',
            },
            {
              id: 'screen-1',
              text: 'المكالمة انتهت... لكن قبل ما الشاشة تطفي... ظهرت رسالة واحدة.',
              pauseAfterMs: 2500,
              ambience: 'long_pause',
              tone: 'وقفة طويلة، هدوء ما قبل العاصفة',
            },
            {
              id: 'climax-1',
              text: 'أنا مش جوه الموبايل...',
              pauseAfterMs: 1800,
              ambience: 'whisper_echo',
              tone: 'همس هادئ ومخيف جدًا',
            },
            {
              id: 'climax-2',
              text: 'أنا... وراك.',
              pauseAfterMs: 3000,
              ambience: 'chilling_finish',
              tone: 'نهاية باردة، اقتراب قاتل',
            },
          ],
        });
      });
  }, []);

  // Update ambience volume if changed
  useEffect(() => {
    if (voiceSettings.enableAmbience && playbackState.isPlaying) {
      horrorAmbience.setVolume(voiceSettings.ambienceVolume);
    }
  }, [voiceSettings.ambienceVolume, voiceSettings.enableAmbience, playbackState.isPlaying]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      horrorAmbience.stop();
      if (timerRef.current) clearTimeout(timerRef.current);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  // Speak a sentence using SpeechSynthesis with creepy male acoustics
  const speakSectionFallback = (
    index: number,
    sections: StorySection[],
    onFinishedSentence: () => void
  ) => {
    if (!('speechSynthesis' in window)) {
      onFinishedSentence();
      return;
    }

    const section = sections[index];
    if (!section) {
      onFinishedSentence();
      return;
    }

    window.speechSynthesis.cancel();

    // Trigger sound effects for key horror moments
    if (section.id === 'ring-1' && voiceSettings.enableAmbience) {
      horrorAmbience.playPhoneRing();
    }
    if (section.id === 'twist-1' && voiceSettings.enableAmbience) {
      horrorAmbience.playTensionHit();
    }

    const utterance = new SpeechSynthesisUtterance(section.text);
    utterance.lang = 'ar-SA';
    utterance.rate = voiceSettings.speed;
    utterance.pitch = voiceSettings.pitch; // Lower pitch for eerie deep male voice

    // Try finding Arabic male voice if available in system
    const voices = window.speechSynthesis.getVoices();
    const arabicVoice =
      voices.find((v) => v.lang.startsWith('ar') && v.name.toLowerCase().includes('male')) ||
      voices.find((v) => v.lang.startsWith('ar')) ||
      voices.find((v) => v.name.toLowerCase().includes('arabic'));

    if (arabicVoice) {
      utterance.voice = arabicVoice;
    }

    utterance.onend = () => {
      // Pause for the section's dramatic pause duration
      const pauseDuration = (section.pauseAfterMs || 1500) / voiceSettings.speed;
      timerRef.current = setTimeout(() => {
        if (isPlayingRef.current) {
          onFinishedSentence();
        }
      }, pauseDuration);
    };

    utterance.onerror = () => {
      onFinishedSentence();
    };

    window.speechSynthesis.speak(utterance);
  };

  // Run sequential playback for section by section
  const playSequentialFromIndex = (startIndex: number) => {
    if (!story) return;

    if (voiceSettings.enableAmbience) {
      horrorAmbience.start(voiceSettings.ambienceVolume);
    }

    setPlaybackState((prev) => ({
      ...prev,
      isPlaying: true,
      activeSectionIndex: startIndex,
      audioSource: 'speech_synthesis',
    }));

    const nextStep = (curIdx: number) => {
      if (!isPlayingRef.current) return;

      if (curIdx >= story.sections.length - 1) {
        // Finished story
        setPlaybackState((prev) => ({
          ...prev,
          isPlaying: false,
          activeSectionIndex: -1,
        }));
        horrorAmbience.stop();
        return;
      }

      const nextIdx = curIdx + 1;
      setPlaybackState((prev) => ({
        ...prev,
        activeSectionIndex: nextIdx,
      }));

      // Scroll to active sentence smoothly
      const el = document.getElementById(`story-section-${nextIdx}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      speakSectionFallback(nextIdx, story.sections, () => nextStep(nextIdx));
    };

    speakSectionFallback(startIndex, story.sections, () => nextStep(startIndex));
  };

  // Toggle playback
  const handleTogglePlay = () => {
    if (playbackState.isPlaying) {
      // Pause
      setPlaybackState((prev) => ({ ...prev, isPlaying: false }));
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (timerRef.current) clearTimeout(timerRef.current);
      horrorAmbience.stop();
    } else {
      // Play
      if (hasGeneratedAudio && audioRef.current) {
        if (voiceSettings.enableAmbience) {
          horrorAmbience.start(voiceSettings.ambienceVolume);
        }
        audioRef.current.playbackRate = voiceSettings.speed;
        audioRef.current.play();
        setPlaybackState((prev) => ({
          ...prev,
          isPlaying: true,
          audioSource: 'gemini',
        }));
      } else {
        const startIdx =
          playbackState.activeSectionIndex >= 0
            ? playbackState.activeSectionIndex
            : 0;
        playSequentialFromIndex(startIdx);
      }
    }
  };

  // Generate full audio via Gemini 3.1 Flash TTS
  const handleGenerateAiSpeech = async () => {
    if (!story) return;

    setPlaybackState((prev) => ({
      ...prev,
      isGenerating: true,
      error: null,
    }));
    setStatusNotice('جاري التواصل مع نموذج Gemini TTS لتوليد الأداء الصوتي المرعب...');

    try {
      // Build narrative text with explicit dramatic punctuation and pauses
      const fullText = story.sections
        .map((s) => {
          if (s.id === 'screen-1') {
            return `${s.text} ... [وقفة صمت طويلة] ...`;
          }
          if (s.id === 'climax-1') {
            return `"${s.text}" ... [وقفة] ...`;
          }
          if (s.id === 'climax-2') {
            return `"${s.text}"`;
          }
          return s.text;
        })
        .join('\n');

      const response = await fetch('/api/generate-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: fullText,
          voiceDirection: voiceSettings.voiceDirection,
          voiceName: voiceSettings.voiceName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'فشل في توليد الصوت من الخادم');
      }

      const wavBlob = createWavBlobFromAudioData(data.audioData);
      const url = URL.createObjectURL(wavBlob);

      if (audioBlobUrl) {
        URL.revokeObjectURL(audioBlobUrl);
      }

      setAudioBlobUrl(url);
      setHasGeneratedAudio(true);
      setStatusNotice('تم توليد الأداء الصوتي بنجاح عبر Gemini TTS!');

      // Set up the audio element
      if (!audioRef.current) {
        audioRef.current = new Audio(url);
      } else {
        audioRef.current.src = url;
      }

      audioRef.current.playbackRate = voiceSettings.speed;
      audioRef.current.onended = () => {
        setPlaybackState((prev) => ({
          ...prev,
          isPlaying: false,
          activeSectionIndex: -1,
        }));
        horrorAmbience.stop();
      };

      audioRef.current.ontimeupdate = () => {
        if (!audioRef.current || !story) return;
        const cur = audioRef.current.currentTime;
        const dur = audioRef.current.duration || 1;
        // Estimate active section based on progress
        const ratio = Math.min(1, Math.max(0, cur / dur));
        const estimatedIdx = Math.min(
          story.sections.length - 1,
          Math.floor(ratio * story.sections.length)
        );
        setPlaybackState((prev) => ({
          ...prev,
          currentTime: cur,
          duration: dur,
          activeSectionIndex: estimatedIdx,
        }));
      };

      // Auto start playback with ambient sound
      if (voiceSettings.enableAmbience) {
        horrorAmbience.start(voiceSettings.ambienceVolume);
      }
      audioRef.current.play();
      setPlaybackState((prev) => ({
        ...prev,
        isPlaying: true,
        isGenerating: false,
        audioSource: 'gemini',
      }));
    } catch (err: any) {
      console.warn('AI TTS error, fallback to browser speech synthesis:', err);
      setStatusNotice(
        'ملاحظة: يمكنك الاستماع فوراً عبر راوي المتصفح الدرامي مع مؤثرات الرعب.'
      );
      setPlaybackState((prev) => ({
        ...prev,
        isGenerating: false,
        error: err.message,
      }));
      // Offer immediate fallback playback
      handleTogglePlay();
    }
  };

  // Download the generated audio WAV
  const handleDownloadAudio = () => {
    if (!audioBlobUrl) return;
    const a = document.createElement('a');
    a.href = audioBlobUrl;
    a.download = `horror_story_${voiceSettings.voiceName.toLowerCase()}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Select a specific line to listen
  const handleSelectSection = (idx: number) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (timerRef.current) clearTimeout(timerRef.current);

    playSequentialFromIndex(idx);
  };

  const handleReset = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    horrorAmbience.stop();
    setPlaybackState((prev) => ({
      ...prev,
      isPlaying: false,
      activeSectionIndex: 0,
      currentTime: 0,
    }));
  };

  const handleNext = () => {
    if (!story) return;
    const nextIdx = Math.min(
      story.sections.length - 1,
      playbackState.activeSectionIndex + 1
    );
    handleSelectSection(nextIdx);
  };

  const handlePrev = () => {
    const prevIdx = Math.max(0, playbackState.activeSectionIndex - 1);
    handleSelectSection(prevIdx);
  };

  const handleChangeSpeed = (speed: number) => {
    setVoiceSettings((prev) => ({ ...prev, speed }));
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  const handleToggleAmbience = () => {
    const nextState = !voiceSettings.enableAmbience;
    setVoiceSettings((prev) => ({ ...prev, enableAmbience: nextState }));
    if (nextState && playbackState.isPlaying) {
      horrorAmbience.start(voiceSettings.ambienceVolume);
    } else {
      horrorAmbience.stop();
    }
  };

  const handleCopyScript = () => {
    if (!story) return;
    const fullScript = `توجيه الصوت: ${story.voiceDirection}
${story.sections.map((s) => s.text).join('\n')}`;
    navigator.clipboard.writeText(fullScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isClimax =
    story && playbackState.activeSectionIndex >= story.sections.length - 2;

  return (
    <div className="min-h-screen flex flex-col justify-between text-neutral-100 font-['Cairo',sans-serif] selection:bg-red-900 selection:text-white relative">
      <AtmosphereBackdrop
        isPlaying={playbackState.isPlaying}
        isClimax={!!isClimax}
      />

      {/* Top Header */}
      <header className="sticky top-0 z-30 w-full bg-neutral-950/80 backdrop-blur-md border-b border-neutral-850 py-3.5 px-4 md:px-8">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-950 to-neutral-900 border border-red-800/50 flex items-center justify-center shadow-lg shadow-red-950/50">
              <Skull className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <h1 className="text-base md:text-lg font-black tracking-tight text-neutral-100 flex items-center gap-2">
                <span>الراوي المرعب</span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-red-950/80 text-red-300 border border-red-800/40">
                  سرد درامي
                </span>
              </h1>
              <p className="text-xs text-neutral-400">
                قصة الرعب التفاعلية مع توجيه صوتي خاص
              </p>
            </div>
          </div>

          {/* Action pills */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyScript}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-xs text-neutral-300 hover:text-white transition-colors"
              title="نسخ نص القصة كاملاً"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-neutral-400" />
                  <span className="hidden sm:inline">نسخ النص</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-neutral-300 hover:text-white transition-colors"
              title="إعدادات وتوجيه الصوت"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Story Voice Direction Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-neutral-900/90 to-neutral-950/90 border border-neutral-800 p-5 md:p-7 shadow-xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-800/80 pb-4">
            <div className="space-y-1">
              <span className="text-[11px] font-mono font-semibold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 animate-pulse text-red-500" />
                توجيه الأداء الصوتي المطلوب
              </span>
              <h2 className="text-xl md:text-2xl font-bold text-neutral-100">
                رجل • هادئ جدًا • مخيف • غامض • وبسرعة بطيئة
              </h2>
            </div>

            {/* Quick action: Generate speech */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleGenerateAiSpeech}
                disabled={playbackState.isGenerating}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 active:scale-95 text-white font-bold text-xs md:text-sm transition-all shadow-lg shadow-red-950/60"
              >
                <Sparkles className="w-4 h-4" />
                <span>توليد السرد بـ Gemini AI</span>
              </button>
            </div>
          </div>

          {/* Horror Elements Info Tag Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-950/60 border border-neutral-850">
              <PhoneCall className="w-4 h-4 text-red-400 shrink-0" />
              <div>
                <div className="font-semibold text-neutral-200">مكالمة مجهولة</div>
                <div className="text-[11px] text-neutral-500">رنين ومفاجأة</div>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-950/60 border border-neutral-850">
              <Eye className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <div className="font-semibold text-neutral-200">تصوير من الخلف</div>
                <div className="text-[11px] text-neutral-500">قشعريرة الكاميرا</div>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-950/60 border border-neutral-850">
              <Skull className="w-4 h-4 text-red-400 shrink-0" />
              <div>
                <div className="font-semibold text-neutral-200">الصوت المزدوج</div>
                <div className="text-[11px] text-neutral-500">صوت أحمد نفسه</div>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-950/60 border border-neutral-850">
              <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
              <div>
                <div className="font-semibold text-neutral-200">الرسالة الأخيرة</div>
                <div className="text-[11px] text-neutral-500">"أنا... وراك."</div>
              </div>
            </div>
          </div>

          {statusNotice && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-neutral-900/90 border border-neutral-750 text-xs text-neutral-300">
              <Info className="w-4 h-4 text-red-400 shrink-0" />
              <span className="flex-1">{statusNotice}</span>
            </div>
          )}
        </div>

        {/* Story Script Lines */}
        {story && (
          <StoryScriptViewer
            sections={story.sections}
            activeSectionIndex={playbackState.activeSectionIndex}
            isPlaying={playbackState.isPlaying}
            onSelectSection={handleSelectSection}
          />
        )}
      </main>

      {/* Sticky Bottom Player Bar */}
      {story && (
        <AudioPlayerBar
          playbackState={playbackState}
          voiceSettings={voiceSettings}
          totalSections={story.sections.length}
          hasGeneratedAudio={hasGeneratedAudio}
          onTogglePlay={handleTogglePlay}
          onReset={handleReset}
          onNext={handleNext}
          onPrev={handlePrev}
          onGenerateAiSpeech={handleGenerateAiSpeech}
          onDownloadAudio={handleDownloadAudio}
          onChangeSpeed={handleChangeSpeed}
          onToggleAmbience={handleToggleAmbience}
          onToggleSettingsModal={() => setIsSettingsOpen(true)}
        />
      )}

      {/* Voice Settings & Direction Modal */}
      <VoiceSettingsModal
        isOpen={isSettingsOpen}
        settings={voiceSettings}
        onClose={() => setIsSettingsOpen(false)}
        onSave={(newSettings) => setVoiceSettings(newSettings)}
      />
    </div>
  );
}
