// Synthesized WebAudio: lamp clicks, tide swells, harpoon thunks. No files,
// no network. Silent until the first user gesture (browser policy).

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export const isMuted = () => muted;

function ensure() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    ctx = null;
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, delay = 0, freq = 800) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click: () => tone(660, 0.06, 'triangle', 0.06),
  queue: (phase) => tone(330 + phase * 160, 0.14, 'triangle', 0.1, 440 + phase * 220),
  unqueue: () => tone(440, 0.1, 'triangle', 0.07, 300),
  release: () => { noise(0.9, 0.14, 0, 500); tone(98, 0.9, 'sine', 0.12, 196); },
  hit: (big) => { noise(0.16, big ? 0.2 : 0.11, 0, 1400); tone(big ? 90 : 140, 0.2, 'square', 0.07, 60); },
  ward: () => tone(520, 0.22, 'sine', 0.09, 780),
  hurt: () => tone(180, 0.25, 'sawtooth', 0.09, 110),
  kill: () => { tone(392, 0.16, 'triangle', 0.1); tone(587, 0.22, 'triangle', 0.1, null, 0.1); },
  draft: () => { tone(523, 0.14, 'triangle', 0.09); tone(659, 0.14, 'triangle', 0.09, null, 0.09); tone(784, 0.24, 'triangle', 0.09, null, 0.18); },
  gold: () => tone(1180, 0.1, 'square', 0.05, 1560),
  win: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.4, 'triangle', 0.11, null, i * 0.16)),
  lose: () => [330, 262, 196].forEach((f, i) => tone(f, 0.5, 'sine', 0.11, null, i * 0.22)),
};
