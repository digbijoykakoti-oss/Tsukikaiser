// Combined Web Audio API sound effects (Scanning + Access Granted) & SpeechSynthesis ("Authentication complete") voice

class IntroAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private speechUnlocked = false;
  private activeNodes: AudioNode[] = [];

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Browser autoplay policy may block until user gesture
      });
    }
    return this.ctx;
  }

  public isSuspended(): boolean {
    return this.ctx ? this.ctx.state === 'suspended' : true;
  }

  public unlock(): boolean {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    if (!this.speechUnlocked && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const silent = new SpeechSynthesisUtterance('');
        silent.volume = 0;
        window.speechSynthesis.speak(silent);
        this.speechUnlocked = true;
      } catch {
        // Ignore if blocked
      }
    }

    return ctx ? ctx.state === 'running' : false;
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (mute) {
      this.stopAll();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public stopAll() {
    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    });
    this.activeNodes = [];

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  // Stage 1: Futuristic Crystalline Sci-Fi Scanner & Laser Swoosh
  public playScanEffect(durationSec = 2.9) {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    this.stopAll();

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.exponentialRampToValueAtTime(0.2, now + 0.18);
    master.gain.setValueAtTime(0.18, now + durationSec - 0.3);
    master.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    master.connect(ctx.destination);

    // 1. Soft atmospheric sub-shimmer pad
    const pad = ctx.createOscillator();
    const padGain = ctx.createGain();
    pad.type = 'sine';
    pad.frequency.setValueAtTime(110, now);
    pad.frequency.exponentialRampToValueAtTime(165, now + durationSec);
    padGain.gain.setValueAtTime(0.26, now);
    pad.connect(padGain);
    padGain.connect(master);
    pad.start(now);
    pad.stop(now + durationSec);
    this.activeNodes.push(pad);

    // 2. Filtered laser sweep swoosh
    const bufferSize = Math.floor(ctx.sampleRate * durationSec);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const bandFilter = ctx.createBiquadFilter();
    bandFilter.type = 'bandpass';
    bandFilter.frequency.setValueAtTime(380, now);
    bandFilter.frequency.exponentialRampToValueAtTime(2200, now + durationSec * 0.65);
    bandFilter.frequency.exponentialRampToValueAtTime(750, now + durationSec);
    bandFilter.Q.setValueAtTime(4.5, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.14, now);
    noise.connect(bandFilter);
    bandFilter.connect(noiseGain);
    noiseGain.connect(master);
    noise.start(now);
    noise.stop(now + durationSec);
    this.activeNodes.push(noise);

    // 3. Futuristic crystalline data-telemetry arpeggio notes
    const scale = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98, 1975.53];
    const stepCount = 12;
    for (let i = 0; i < stepCount; i++) {
      const t = now + 0.12 + i * ((durationSec - 0.35) / stepCount);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const freq = scale[i % scale.length];
      osc.frequency.setValueAtTime(freq, t);

      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + 0.18);
      this.activeNodes.push(osc);
    }
  }

  // Stage 2: Futuristic Biometric "Access Granted" Lock-In Chime
  public playAccessGranted() {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    this.stopAll();

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.24, now);
    master.connect(ctx.destination);

    // Sub-bass confirmation pulse
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(52, now + 0.28);
    subGain.gain.setValueAtTime(0.45, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    sub.connect(subGain);
    subGain.connect(master);
    sub.start(now);
    sub.stop(now + 0.34);
    this.activeNodes.push(sub);

    // Futuristic 2-step ascending emerald verification tones
    const notes = [
      { freq: 587.33, delay: 0.0, dur: 0.16 }, // D5
      { freq: 880.0, delay: 0.11, dur: 0.45 }, // A5
      { freq: 1174.66, delay: 0.16, dur: 0.55 }, // D6 harmonic shimmer
    ];

    notes.forEach(({ freq, delay, dur }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);

      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.exponentialRampToValueAtTime(0.28, now + delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);

      osc.connect(g);
      g.connect(master);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.05);
      this.activeNodes.push(osc);
    });
  }

  // Stage 3: Spoken "Authentication Complete" voice exactly when Welcome text appears
  public speakAuthenticationComplete() {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance('Authentication complete');
      utterance.lang = 'en-US';
      utterance.rate = 0.94;
      utterance.pitch = 0.92;
      utterance.volume = 1;

      const voices = synth.getVoices();
      if (voices.length > 0) {
        const preferred =
          voices.find(
            (v) =>
              v.lang.startsWith('en') &&
              /google|natural|neural|samantha|daniel|aria|jenny/i.test(v.name)
          ) || voices.find((v) => v.lang.startsWith('en'));

        if (preferred) {
          utterance.voice = preferred;
        }
      }

      synth.speak(utterance);
    } catch {
      // Ignore if speech blocked prior to user gesture
    }
  }
}

export const introAudio = new IntroAudioEngine();
