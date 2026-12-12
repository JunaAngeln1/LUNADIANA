import { config } from "../experience.config";
class AmbientAudio {
  private ctx?: AudioContext;
  private gain?: GainNode;
  private timer?: ReturnType<typeof setInterval>;
  private track?: HTMLAudioElement;
  private pauseTimer?: ReturnType<typeof setTimeout>;
  private level = 0.18;
  private enabled = false;
  async set(on: boolean) {
    this.enabled = on;
    try {
      if (!this.ctx && on) {
        this.ctx = new AudioContext();
        this.gain = this.ctx.createGain();
        this.gain.gain.value = 0;
        this.gain.connect(this.ctx.destination);
      }
      if (!this.ctx || !this.gain) return;
      if (on) await this.ctx.resume();
      this.gain.gain.setTargetAtTime(
        on ? this.level : 0,
        this.ctx.currentTime,
        0.8,
      );
      clearInterval(this.timer);
      if (config.assets.music) {
        if (!this.track) {
          this.track = new Audio(config.assets.music);
          this.track.loop = true;
          this.ctx.createMediaElementSource(this.track).connect(this.gain);
        }
        clearTimeout(this.pauseTimer);
        if (on) await this.track.play();
        else this.pauseTimer = setTimeout(() => this.track?.pause(), 2000);
      } else if (on) {
        this.chord();
        this.timer = setInterval(() => this.chord(), 5400);
      }
    } catch {
      /* Silent experience remains available. */
    }
  }
  private note(freq: number, delay = 0, duration = 4) {
    if (!this.ctx || !this.gain || !this.enabled) return;
    const t = this.ctx.currentTime + delay;
    for (const [ratio, volume] of [
      [1, 0.32],
      [2, 0.08],
      [3, 0.025],
    ]) {
      const oscillator = this.ctx.createOscillator(),
        envelope = this.ctx.createGain();
      oscillator.frequency.value = freq * ratio;
      envelope.gain.setValueAtTime(0, t);
      envelope.gain.linearRampToValueAtTime(volume, t + 0.035);
      envelope.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      oscillator.connect(envelope);
      envelope.connect(this.gain);
      oscillator.start(t);
      oscillator.stop(t + duration);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
    }
  }
  private chord() {
    const chords = [
      [130.81, 196, 261.63, 329.63],
      [110, 164.81, 220, 329.63],
      [87.31, 174.61, 261.63, 349.23],
    ];
    chords[Math.floor(Math.random() * chords.length)].forEach((n, i) =>
      this.note(n, i * 0.55, 6),
    );
  }
  chime() {
    this.note(659.25, 0, 2.5);
    this.note(987.77, 0.14, 3);
  }
  intensity(value: number) {
    this.level = 0.18 + value * 0.1;
    if (this.ctx && this.gain && this.enabled)
      this.gain.gain.setTargetAtTime(this.level, this.ctx.currentTime, 0.6);
  }
}
export const audio = new AmbientAudio();
