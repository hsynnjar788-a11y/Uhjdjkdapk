export interface StorySection {
  id: string;
  text: string;
  pauseAfterMs: number;
  ambience: string;
  tone: string;
}

export interface StoryData {
  title: string;
  voiceDirection: string;
  sections: StorySection[];
}

export type VoiceOption = 'Charon' | 'Fenrir' | 'Puck' | 'Kore';

export interface VoiceSettings {
  voiceName: VoiceOption;
  speed: number;
  pitch: number;
  voiceDirection: string;
  enableAmbience: boolean;
  ambienceVolume: number;
  voiceVolume: number;
}

export interface AudioPlaybackState {
  isPlaying: boolean;
  activeSectionIndex: number;
  currentTime: number;
  duration: number;
  isGenerating: boolean;
  audioSource: 'gemini' | 'speech_synthesis' | null;
  error: string | null;
}
