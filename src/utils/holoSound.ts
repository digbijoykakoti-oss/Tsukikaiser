// Browser SpeechSynthesis Welcome Voice controller

class WelcomeVoiceController {
  private muted = false;
  private unlocked = false;

  public unlock() {
    if (this.unlocked || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      // Warm up speechSynthesis inside user gesture without audible speech
      const silent = new SpeechSynthesisUtterance('');
      silent.volume = 0;
      window.speechSynthesis.speak(silent);
      this.unlocked = true;
    } catch {
      // Ignore if blocked
    }
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (mute) {
      this.stop();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public stop() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  public speakWelcome() {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance('Welcome. Authentication complete.');
      utterance.lang = 'en-US';
      utterance.rate = 0.92;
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
      // Ignore speech errors if browser blocks autoplay prior to gesture
    }
  }
}

export const welcomeVoice = new WelcomeVoiceController();
