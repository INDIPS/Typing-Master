import type { SoundProfile } from './types';

class MechanicalAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.noiseBuffer && this.ctx) {
      const length = Math.floor(this.ctx.sampleRate * 0.04);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        // Exponentially decaying white noise burst for mechanical switch transient
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.25));
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  playKey(profile: SoundProfile): void {
    if (profile === 'off') return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;

    // 1. Tactile click transient (bandpass-filtered short noise burst)
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(profile === 'thock' ? 920 * jitter : 2400 * jitter, now);
    filter.Q.setValueAtTime(profile === 'thock' ? 1.4 : 2.2, now);

    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(profile === 'thock' ? 0.24 : 0.18, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);

    noise.connect(filter);
    filter.connect(clickGain);
    clickGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.032);

    // 2. Switch housing body resonance ("thock")
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    const baseFreq = profile === 'thock' ? 165 * jitter : 290 * jitter;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, now + 0.035);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(profile === 'thock' ? 0.2 : 0.09, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  playError(profile: SoundProfile): void {
    if (profile === 'off') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(88, now + 0.075);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }
}

export const audioEngine = new MechanicalAudioEngine();
