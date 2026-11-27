/**
 * Audio processing utilities for PCM decoding, WAV creation, and horror ambient synthesis
 */

// Convert base64 string to Uint8Array
export function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Convert PCM 16-bit 24kHz audio to a playable standard WAV Blob
export function createWavBlobFromAudioData(base64Audio: string, sampleRate = 24000): Blob {
  const pcmBytes = base64ToUint8Array(base64Audio);

  // Check if data is already a RIFF WAV container
  if (
    pcmBytes.length >= 4 &&
    pcmBytes[0] === 0x52 && // 'R'
    pcmBytes[1] === 0x49 && // 'I'
    pcmBytes[2] === 0x46 && // 'F'
    pcmBytes[3] === 0x46    // 'F'
  ) {
    return new Blob([pcmBytes.buffer as ArrayBuffer], { type: 'audio/wav' });
  }

  // Prepend standard 44-byte WAV header (16-bit mono 24kHz)
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataLength = pcmBytes.length;
  const header = new ArrayBuffer(44);
  const view = new DataView(header);

  // ChunkID "RIFF"
  view.setUint32(0, 0x52494646, false);
  // ChunkSize (36 + dataLength)
  view.setUint32(4, 36 + dataLength, true);
  // Format "WAVE"
  view.setUint32(8, 0x57415645, false);

  // Subchunk1ID "fmt "
  view.setUint32(12, 0x666d7420, false);
  // Subchunk1Size (16 for PCM)
  view.setUint32(16, 16, true);
  // AudioFormat (1 for PCM)
  view.setUint16(20, 1, true);
  // NumChannels
  view.setUint16(22, numChannels, true);
  // SampleRate
  view.setUint32(24, sampleRate, true);
  // ByteRate
  view.setUint32(28, byteRate, true);
  // BlockAlign
  view.setUint16(32, blockAlign, true);
  // BitsPerSample
  view.setUint16(34, bitsPerSample, true);

  // Subchunk2ID "data"
  view.setUint32(36, 0x64617461, false);
  // Subchunk2Size
  view.setUint32(40, dataLength, true);

  const fullWav = new Uint8Array(44 + dataLength);
  fullWav.set(new Uint8Array(header), 0);
  fullWav.set(pcmBytes, 44);

  return new Blob([fullWav.buffer as ArrayBuffer], { type: 'audio/wav' });
}

/**
 * Procedural horror soundscape generator using Web Audio API.
 * Produces deep sub-bass drone, eerie detuned atmospheric pads, and subtle tension pulses.
 */
export class HorrorAmbienceEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private isRunning = false;

  public init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();
  }

  public start(volume = 0.3) {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.isRunning) return;

    const ctx = this.ctx;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), ctx.currentTime + 2.5);
    this.masterGain.connect(ctx.destination);

    // Deep sub-drone (around 52 Hz, eerie low G)
    this.subOsc = ctx.createOscillator();
    this.subOsc.type = 'sine';
    this.subOsc.frequency.setValueAtTime(51.91, ctx.currentTime);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.6, ctx.currentTime);
    this.subOsc.connect(subGain);
    subGain.connect(this.masterGain);

    // Detuned eerie saws through a dark lowpass filter
    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(260, ctx.currentTime);
    this.filter.Q.setValueAtTime(4.0, ctx.currentTime);
    this.filter.connect(this.masterGain);

    // Slow creepy filter LFO
    this.lfo = ctx.createOscillator();
    this.lfo.type = 'sine';
    this.lfo.frequency.setValueAtTime(0.12, ctx.currentTime); // very slow swell
    this.lfoGain = ctx.createGain();
    this.lfoGain.gain.setValueAtTime(140, ctx.currentTime);
    this.lfo.connect(this.lfoGain);
    this.lfoGain.connect(this.filter.frequency);

    this.osc1 = ctx.createOscillator();
    this.osc1.type = 'sawtooth';
    this.osc1.frequency.setValueAtTime(103.8, ctx.currentTime); // ~G#2

    this.osc2 = ctx.createOscillator();
    this.osc2.type = 'triangle';
    this.osc2.frequency.setValueAtTime(104.9, ctx.currentTime); // eerie binaural beating

    const oscMix = ctx.createGain();
    oscMix.gain.setValueAtTime(0.15, ctx.currentTime);
    this.osc1.connect(oscMix);
    this.osc2.connect(oscMix);
    oscMix.connect(this.filter);

    this.subOsc.start();
    this.osc1.start();
    this.osc2.start();
    this.lfo.start();

    this.isRunning = true;
  }

  public setVolume(volume: number) {
    if (!this.masterGain || !this.ctx) return;
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, volume), this.ctx.currentTime + 0.3);
  }

  // Play a chilling telephone ring burst for the dramatic ringing section
  public playPhoneRing() {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    const ctx = this.ctx;
    if (ctx.state === 'suspended') ctx.resume();

    const ringOsc1 = ctx.createOscillator();
    const ringOsc2 = ctx.createOscillator();
    const ringGain = ctx.createGain();

    ringOsc1.type = 'sine';
    ringOsc1.frequency.setValueAtTime(440, ctx.currentTime); // Dual tone multi-frequency style
    ringOsc2.type = 'sine';
    ringOsc2.frequency.setValueAtTime(480, ctx.currentTime);

    ringGain.gain.setValueAtTime(0.001, ctx.currentTime);
    ringGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.1);
    ringGain.gain.setValueAtTime(0.12, ctx.currentTime + 1.2);
    ringGain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 1.5);

    ringOsc1.connect(ringGain);
    ringOsc2.connect(ringGain);
    ringGain.connect(ctx.destination);

    ringOsc1.start(ctx.currentTime);
    ringOsc2.start(ctx.currentTime);
    ringOsc1.stop(ctx.currentTime + 1.5);
    ringOsc2.stop(ctx.currentTime + 1.5);
  }

  // Play a sudden creepy sub-bass hit for the twist ("لكن الصوت... كان صوته هو")
  public playTensionHit() {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    const ctx = this.ctx;
    if (ctx.state === 'suspended') ctx.resume();

    const hitOsc = ctx.createOscillator();
    const hitGain = ctx.createGain();
    hitOsc.type = 'sine';
    hitOsc.frequency.setValueAtTime(90, ctx.currentTime);
    hitOsc.frequency.exponentialRampToValueAtTime(32, ctx.currentTime + 1.2);

    hitGain.gain.setValueAtTime(0.3, ctx.currentTime);
    hitGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);

    hitOsc.connect(hitGain);
    hitGain.connect(ctx.destination);

    hitOsc.start(ctx.currentTime);
    hitOsc.stop(ctx.currentTime + 1.8);
  }

  public stop() {
    if (!this.isRunning || !this.ctx) return;
    try {
      if (this.masterGain) {
        this.masterGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.8);
      }
      setTimeout(() => {
        try {
          this.subOsc?.stop();
          this.osc1?.stop();
          this.osc2?.stop();
          this.lfo?.stop();
        } catch {
          // Ignore
        }
        this.isRunning = false;
        this.subOsc = null;
        this.osc1 = null;
        this.osc2 = null;
        this.lfo = null;
        this.masterGain = null;
      }, 900);
    } catch {
      this.isRunning = false;
    }
  }
}

export const horrorAmbience = new HorrorAmbienceEngine();
