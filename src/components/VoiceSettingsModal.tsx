import React from 'react';
import { X, Mic, Volume2, ShieldAlert, Check } from 'lucide-react';
import { VoiceSettings, VoiceOption } from '../types.ts';

interface VoiceSettingsModalProps {
  isOpen: boolean;
  settings: VoiceSettings;
  onClose: () => void;
  onSave: (newSettings: VoiceSettings) => void;
}

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  isOpen,
  settings,
  onClose,
  onSave,
}) => {
  const [localSettings, setLocalSettings] = React.useState<VoiceSettings>(settings);

  React.useEffect(() => {
    setLocalSettings(settings);
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const voices: { id: VoiceOption; name: string; desc: string; vibe: string }[] = [
    {
      id: 'Charon',
      name: 'Charon (كيرون)',
      desc: 'صوت رجل عميق، فائق الهدوء، وقور ومخيف جداً',
      vibe: 'الأنسب لرعب الغموض النفسي',
    },
    {
      id: 'Fenrir',
      name: 'Fenrir (فنرير)',
      desc: 'صوت رجل خشن ومتحفظ بنبرة مشدودة ومرعبة',
      vibe: 'نبرة تهديد خافتة وغليظة',
    },
    {
      id: 'Puck',
      name: 'Puck (باك)',
      desc: 'صوت رجل غامض وساخر بنبرة باردة وغير متوقعة',
      vibe: 'غرابة وهواجس مجهولة',
    },
  ];

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm font-['Cairo',sans-serif]">
      <div className="relative w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-red-500" />
            <h3 className="text-lg font-bold text-neutral-100">
              إعدادات وتوجيه الصوت (Voice Direction)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Voice Actor */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-neutral-300 block">
            المؤدي الصوتي (Gemini TTS Voice)
          </label>
          <div className="grid grid-cols-1 gap-2">
            {voices.map((v) => (
              <div
                key={v.id}
                onClick={() => setLocalSettings({ ...localSettings, voiceName: v.id })}
                className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                  localSettings.voiceName === v.id
                    ? 'bg-red-950/40 border-red-700/80 text-white'
                    : 'bg-neutral-950/40 border-neutral-800 hover:border-neutral-700 text-neutral-300'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="text-sm font-bold flex items-center gap-2">
                    <span>{v.name}</span>
                    <span className="text-[11px] font-normal px-2 py-0.5 rounded bg-neutral-800 text-red-300">
                      {v.vibe}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400">{v.desc}</p>
                </div>
                {localSettings.voiceName === v.id && (
                  <Check className="w-4 h-4 text-red-400 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Voice Direction Text Instruction */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-neutral-300 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
            توجيه الأداء الصوتي (Voice Prompting)
          </label>
          <textarea
            rows={2}
            value={localSettings.voiceDirection}
            onChange={(e) =>
              setLocalSettings({ ...localSettings, voiceDirection: e.target.value })
            }
            className="w-full bg-neutral-950 border border-neutral-800 focus:border-red-600 focus:ring-1 focus:ring-red-600 rounded-xl p-3 text-xs text-neutral-200 resize-none outline-none leading-relaxed"
            placeholder="مثال: رجل، هادئ جدًا، مخيف، غامض، وبسرعة بطيئة"
          />
          <p className="text-[11px] text-neutral-500">
            يتم إرسال هذا التوجيه لنموذج الذكاء الاصطناعي لضبط الوتيرة والهدوء والغموض والوقفات.
          </p>
        </div>

        {/* Ambient Volume slider */}
        <div className="space-y-2 pt-2 border-t border-neutral-800/80">
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-300 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-neutral-400" />
              مستوى الخلفية الصوتية المرعبة (Horror Ambience)
            </span>
            <span className="font-mono text-neutral-400">
              {Math.round(localSettings.ambienceVolume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={localSettings.ambienceVolume}
            onChange={(e) =>
              setLocalSettings({
                ...localSettings,
                ambienceVolume: parseFloat(e.target.value),
              })
            }
            className="w-full accent-red-600 bg-neutral-800 h-1.5 rounded-lg cursor-pointer"
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white transition-all shadow-lg shadow-red-950"
          >
            حفظ وتطبيق
          </button>
        </div>
      </div>
    </div>
  );
};
