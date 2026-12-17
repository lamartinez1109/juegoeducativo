// Gentle Web Audio API chimes optimized for school Chromebooks (zero external audio dependencies)
class SoundEffects {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', gainPeak = 0.08, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  jump() {
    this.playTone(340, 0.12, 'triangle', 0.06);
    this.playTone(510, 0.12, 'sine', 0.04, 0.05);
  }

  spark() {
    this.playTone(660, 0.12, 'sine', 0.07);
    this.playTone(880, 0.18, 'triangle', 0.06, 0.07);
  }

  craft() {
    this.playTone(440, 0.14, 'triangle', 0.07, 0);
    this.playTone(554.37, 0.14, 'triangle', 0.07, 0.09);
    this.playTone(659.25, 0.24, 'sine', 0.08, 0.18);
    this.playTone(880, 0.3, 'sine', 0.06, 0.27);
  }

  success() {
    this.playTone(523.25, 0.14, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.08, 0.1);
    this.playTone(783.99, 0.18, 'sine', 0.08, 0.2);
    this.playTone(1046.5, 0.32, 'sine', 0.07, 0.3);
  }

  gentleHint() {
    // Encouraging warm interval instead of harsh buzzer
    this.playTone(392, 0.16, 'sine', 0.05, 0);
    this.playTone(440, 0.22, 'sine', 0.05, 0.12);
  }

  rescue() {
    this.playTone(480, 0.16, 'sine', 0.05, 0);
    this.playTone(620, 0.2, 'sine', 0.05, 0.08);
  }

  coopJoin() {
    this.playTone(587.33, 0.12, 'triangle', 0.07, 0);
    this.playTone(880, 0.2, 'triangle', 0.07, 0.08);
  }
}

export const soundFx = new SoundEffects();
