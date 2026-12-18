import { writeFile } from "node:fs/promises";

// "Donde guardo tu recuerdo": original instrumental, no samples or external music.
// Sixteen bars at 56 BPM: a returning melody over major sevenths and minor ninths.
const rate = 22050;
const beat = 60 / 56;
const bar = beat * 4;
const length = Math.round(bar * 16 * rate);
const left = new Float64Array(length);
const right = new Float64Array(length);
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
let seed = 23;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

function piano(midi, time, velocity, pan = 0, duration = 7) {
  const start = Math.round(time * rate);
  const frequency = hz(midi);
  const l = Math.cos((pan + 1) * Math.PI / 4);
  const r = Math.sin((pan + 1) * Math.PI / 4);
  const partials = [1, .3, .105, .04, .018, .007];
  for (let i = 0; i < duration * rate; i++) {
    const t = i / rate;
    const attack = 1 - Math.exp(-t * 180);
    const release = Math.min(1, (duration - t) / .8);
    let sample = 0;
    for (let h = 1; h <= partials.length; h++) {
      const f = frequency * h * Math.sqrt(1 + .000025 * h * h);
      const decay = Math.exp(-t * (.48 + h * .22 + Math.max(0, midi - 60) * .012));
      // Slightly detuned strings and progressively softer upper harmonics.
      sample += partials[h - 1] * decay * (
        .72 * Math.sin(2 * Math.PI * f * t) +
        .28 * Math.sin(2 * Math.PI * f * 1.0011 * t)
      );
    }
    sample *= attack * release * velocity;
    const index = (start + i) % length;
    left[index] += sample * l;
    right[index] += sample * r;
  }
}

function atmosphere(notes, time) {
  const start = Math.round(time * rate);
  const duration = bar + 2;
  for (let i = 0; i < duration * rate; i++) {
    const t = i / rate;
    const envelope = Math.sin(Math.PI * t / duration) ** 2 * .018;
    let l = 0, r = 0;
    for (const midi of notes) {
      l += Math.sin(2 * Math.PI * hz(midi) * t);
      r += Math.sin(2 * Math.PI * hz(midi) * 1.0008 * t);
    }
    const index = (start + i) % length;
    left[index] += l * envelope;
    right[index] += r * envelope;
  }
}

const harmony = [
  { bass: 38, notes: [54, 57, 61, 64] }, // Dmaj9
  { bass: 49, notes: [52, 57, 61, 64] }, // A/C#
  { bass: 47, notes: [54, 57, 61, 62] }, // Bm9
  { bass: 42, notes: [52, 57, 61, 66] }, // F#m7
  { bass: 43, notes: [54, 57, 59, 62] }, // Gmaj9
  { bass: 40, notes: [55, 59, 62, 66] }, // Em9
  { bass: 45, notes: [55, 59, 62, 64] }, // A9sus4
  { bass: 45, notes: [55, 57, 61, 64] }, // A7
];

// [beat offset, MIDI pitch]; pauses let the phrases breathe.
const melody = [
  [[.15, 69], [1.6, 73], [3, 76]],
  [[.35, 73], [2.1, 71]],
  [[.15, 69], [2.3, 66], [3.3, 64]],
  [[.2, 66], [2.4, 69]],
  [[.15, 71], [1.7, 69], [3, 66]],
  [[.3, 67], [2.2, 66], [3.2, 64]],
  [[.2, 62], [2.2, 64]],
  [[.2, 61], [2.8, 64]],
  [[.15, 69], [1.6, 73], [3, 78]],
  [[.35, 76], [2.2, 73]],
  [[.15, 74], [1.8, 73], [3.1, 69]],
  [[.2, 66], [2.4, 64]],
  [[.15, 62], [1.7, 66], [3, 69]],
  [[.3, 67], [2.2, 66]],
  [[.2, 64], [2.3, 62]],
  [[.2, 61]],
];

for (let measure = 0; measure < 16; measure++) {
  const chord = harmony[measure % harmony.length];
  const time = measure * bar;
  piano(chord.bass, time + .035, .27, -.22, 8);
  for (let n = 0; n < 4; n++) {
    const offset = [0.06, 1.04, 2.06, 3.03][n] * beat;
    piano(chord.notes[n], time + offset + random() * .024, .19 + random() * .035, -.16 + n * .09);
  }
  for (const [offset, midi] of melody[measure]) {
    piano(midi, time + offset * beat, .42 + random() * .055, .16, 8);
  }
  atmosphere(chord.notes.slice(0, 3).map(n => n - 12), time);
}

// Circular reverb tails keep the loop continuous instead of cutting the last note.
const dryL = left.slice(), dryR = right.slice();
for (const [seconds, gain] of [[.071,.13],[.113,.10],[.193,.08],[.307,.06],[.491,.045],[.733,.03],[1.13,.02]]) {
  const delay = Math.round(seconds * rate);
  for (let i = 0; i < length; i++) {
    const from = (i - delay + length) % length;
    left[i] += dryR[from] * gain;
    right[i] += dryL[from] * gain;
  }
}
let peak = 0, energy = 0;
for (let i = 0; i < length; i++) {
  peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
  energy += left[i] ** 2 + right[i] ** 2;
}
const scale = .72 / peak;
const wav = Buffer.alloc(44 + length * 4);
wav.write("RIFF", 0); wav.writeUInt32LE(wav.length - 8, 4); wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 4, 28);
wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34);
wav.write("data", 36); wav.writeUInt32LE(length * 4, 40);
for (let i = 0; i < length; i++) {
  wav.writeInt16LE(Math.round(left[i] * scale * 32767), 44 + i * 4);
  wav.writeInt16LE(Math.round(right[i] * scale * 32767), 46 + i * 4);
}
await writeFile("public/assets/recuerdo-lunar.wav", wav);
console.log(JSON.stringify({
  title: "Donde guardo tu recuerdo", seconds: length / rate, bpm: 56,
  channels: 2, peak: .72, rms: Math.sqrt(energy / (length * 2)) * scale,
  loopBoundaryDelta: Math.max(Math.abs(left[0] - left[length - 1]), Math.abs(right[0] - right[length - 1])) * scale,
  bytes: wav.length,
}, null, 2));
