/**
 * Sintetizador Web Audio liviano (sin archivos externos de audio).
 */
class SoundFx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureCtx() {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, duration, type = 'sine', volume = 0.08, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration + 0.02);
  }

  spark() {
    this.tone(587.33, 0.14, 'triangle', 0.08, 0);
    this.tone(880, 0.2, 'sine', 0.07, 0.06);
  }

  jump() {
    this.tone(260, 0.12, 'triangle', 0.05, 0);
    this.tone(420, 0.12, 'sine', 0.04, 0.04);
  }

  craft() {
    this.tone(440, 0.15, 'triangle', 0.08, 0);
    this.tone(554.37, 0.16, 'triangle', 0.08, 0.08);
    this.tone(659.25, 0.22, 'sine', 0.09, 0.16);
    this.tone(880, 0.35, 'sine', 0.08, 0.26);
  }

  success() {
    this.tone(523.25, 0.16, 'triangle', 0.08, 0);
    this.tone(659.25, 0.16, 'triangle', 0.08, 0.09);
    this.tone(783.99, 0.18, 'triangle', 0.08, 0.18);
    this.tone(1046.5, 0.36, 'sine', 0.09, 0.27);
  }

  gentleHint() {
    this.tone(330, 0.18, 'sine', 0.05, 0);
    this.tone(293.66, 0.22, 'sine', 0.045, 0.1);
  }

  coopJoin() {
    this.tone(392, 0.14, 'triangle', 0.07, 0);
    this.tone(523.25, 0.18, 'triangle', 0.07, 0.08);
    this.tone(783.99, 0.22, 'sine', 0.07, 0.16);
  }

  rescue() {
    this.tone(320, 0.2, 'sine', 0.05, 0);
    this.tone(520, 0.25, 'sine', 0.05, 0.08);
  }

  quest() {
    this.tone(659.25, 0.14, 'triangle', 0.08, 0);
    this.tone(783.99, 0.14, 'triangle', 0.08, 0.08);
    this.tone(1046.5, 0.28, 'sine', 0.09, 0.16);
  }

  flip() {
    this.tone(480, 0.08, 'sine', 0.04, 0);
  }

  connect() {
    this.tone(523.25, 0.1, 'triangle', 0.06, 0);
    this.tone(698.46, 0.12, 'sine', 0.06, 0.06);
  }

  restoreIsland() {
    this.tone(392, 0.18, 'triangle', 0.08, 0);
    this.tone(493.88, 0.18, 'triangle', 0.08, 0.1);
    this.tone(587.33, 0.22, 'triangle', 0.08, 0.2);
    this.tone(783.99, 0.38, 'sine', 0.09, 0.3);
  }

  finale() {
    this.tone(523.25, 0.22, 'triangle', 0.09, 0);
    this.tone(659.25, 0.22, 'triangle', 0.09, 0.12);
    this.tone(783.99, 0.25, 'triangle', 0.09, 0.24);
    this.tone(1046.5, 0.55, 'sine', 0.11, 0.36);
    this.tone(1318.5, 0.55, 'sine', 0.08, 0.48);
  }
}

export const soundFx = new SoundFx();
