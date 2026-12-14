import { config } from "../experience.config";

class AmbientAudio {
  private ctx?: AudioContext;
  private gain?: GainNode;
  private timer?: ReturnType<typeof setInterval>;
  private fadeTimer?: ReturnType<typeof setInterval>;
  private track?: HTMLAudioElement;
  private level = 0.18;
  private enabled = false;
  private starting = false;
  private revision = 0;

  get needsResume() {
    return (
      !this.starting &&
      (!this.enabled ||
        (this.track ? this.track.paused : this.ctx?.state !== "running"))
    );
  }

  // Call directly from a click/touch/keyboard handler. iOS requires play() and
  // resume() to run before the first await, within the user activation itself.
  async set(on: boolean): Promise<boolean> {
    const revision = ++this.revision;
    clearInterval(this.timer);
    clearInterval(this.fadeTimer);
    this.enabled = on;
    this.starting = on;
    if (!on) {
      this.starting = false;
      this.track?.pause();
      if (this.gain && this.ctx)
        this.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
      return false;
    }

    // Where available, request a media playback session instead of iOS's
    // ambient session (which can be silenced by the hardware silent switch).
    try {
      const session = (
        navigator as Navigator & { audioSession?: { type: string } }
      ).audioSession;
      if (session) session.type = "playback";
    } catch {
      /* Older Safari versions use their default media session. */
    }

    let resume: Promise<void> | undefined;
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as typeof window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if ((!this.ctx || this.ctx.state === "closed") && AudioContextClass) {
        this.ctx = new AudioContextClass();
        this.gain = this.ctx.createGain();
        this.gain.gain.value = 0;
        this.gain.connect(this.ctx.destination);
      }
      resume = this.ctx?.resume();
      // Web Audio is optional for the chimes; it must not block media playback.
      void resume?.catch(() => {});
      if (this.ctx && this.gain)
        this.gain.gain.setTargetAtTime(this.level, this.ctx.currentTime, 0.5);
    } catch {
      /* HTML audio remains usable without Web Audio. */
    }

    try {
      if (config.assets.music) {
        if (!this.track) {
          this.track = new Audio(config.assets.music);
          this.track.loop = true;
          this.track.preload = "auto";
          this.track.setAttribute("playsinline", "");
        }
        // Keep this on the native media output, not a MediaElementAudioSource:
        // routing it through a suspended iOS AudioContext can produce silence.
        this.track.volume = 0.45;
        const playback = this.track.play();
        let timeout: ReturnType<typeof setTimeout> | undefined;
        try {
          await Promise.race([
            playback,
            new Promise<never>((_, reject) => {
              timeout = setTimeout(
                () => reject(new Error("Audio activation timed out")),
                7000,
              );
            }),
          ]);
        } finally {
          clearTimeout(timeout);
        }
      } else {
        await resume;
        if (!this.ctx || this.ctx.state !== "running")
          throw new Error("Audio context suspended");
      }
      if (revision !== this.revision) return false;
      this.starting = false;
      if (!this.track) {
        this.chord();
        this.timer = setInterval(() => this.chord(), 5400);
      }
      return true;
    } catch {
      if (revision === this.revision) {
        this.enabled = false;
        this.starting = false;
        this.track?.pause();
        if (this.gain && this.ctx)
          this.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
      }
      return false;
    }
  }

  private note(freq: number, delay = 0, duration = 4) {
    if (
      !this.ctx ||
      !this.gain ||
      !this.enabled ||
      this.ctx.state !== "running"
    )
      return;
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
    if (this.track && this.enabled) {
      clearInterval(this.fadeTimer);
      const track = this.track,
        target = 0.45 + value * 0.15;
      let ticks = 0;
      this.fadeTimer = setInterval(() => {
        track.volume += (target - track.volume) * 0.2;
        // iOS can reserve volume control for its hardware buttons.
        if (++ticks >= 20 || Math.abs(track.volume - target) < 0.005) {
          track.volume = target;
          clearInterval(this.fadeTimer);
        }
      }, 60);
    }
  }
}
export const audio = new AmbientAudio();
