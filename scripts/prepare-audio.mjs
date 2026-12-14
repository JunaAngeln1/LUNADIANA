import { writeFile } from "node:fs/promises";

// Original, deterministic piano-like ambient loop. No remote audio dependency.
const rate = 22050,
  seconds = 32;
const samples = new Float64Array(rate * seconds);
const chords = [
  [130.81, 196, 261.63, 329.63],
  [110, 164.81, 220, 329.63],
  [87.31, 174.61, 261.63, 349.23],
  [98, 196, 246.94, 293.66],
];
for (let c = 0; c < chords.length; c++) {
  for (let n = 0; n < 4; n++) {
    const start = Math.round((c * 8 + n * 0.55) * rate);
    const frequency = chords[c][n];
    for (let i = 0; i < rate * 6 && start + i < samples.length; i++) {
      const t = i / rate;
      const envelope =
        Math.min(1, t / 0.025) *
        Math.exp(-t * 1.05) *
        Math.min(1, (6 - t) / 0.5);
      samples[start + i] +=
        envelope *
        (Math.sin(2 * Math.PI * frequency * t) +
          0.22 * Math.sin(2 * Math.PI * frequency * 2 * t) +
          0.06 * Math.sin(2 * Math.PI * frequency * 3 * t));
    }
  }
}
let peak = 0;
for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
const wav = Buffer.alloc(44 + samples.length * 2);
wav.write("RIFF", 0);
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(rate, 24);
wav.writeUInt32LE(rate * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(samples.length * 2, 40);
for (let i = 0; i < samples.length; i++)
  wav.writeInt16LE(Math.round((samples[i] / peak) * 0.85 * 32767), 44 + i * 2);
await writeFile("public/assets/lunar-ambient.wav", wav);
console.log("Ambientación original: WAV PCM mono, 32 segundos, 22050 Hz.");
