// Original WebAudio synthesis: paper, ink, lantern bells and a quiet
// library hum. No audio files, no network. Starts on first user gesture.

let ctx = null;
let master = null;
let muted = false;
let ambientStarted = false;

function ensureCtx() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}
export const isMuted = () => muted;

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  if (!ensureCtx()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise(dur, filterFreq, gain = 0.18, type = 'bandpass', delay = 0) {
  if (!ensureCtx()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type; filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  card() { noise(0.16, 1800, 0.12); tone(520, 0.1, 'triangle', 0.06, 760); },
  draw() { noise(0.1, 2400, 0.07); },
  hit() { noise(0.14, 500, 0.22, 'lowpass'); tone(150, 0.16, 'sine', 0.26, 60); },
  bigHit() { noise(0.24, 380, 0.3, 'lowpass'); tone(110, 0.3, 'sine', 0.34, 45); },
  block() { tone(880, 0.14, 'triangle', 0.12); tone(1320, 0.1, 'sine', 0.07, null, 0.03); },
  poison() { tone(300, 0.3, 'sine', 0.12, 140); tone(420, 0.22, 'sine', 0.08, 200, 0.09); },
  burn() { noise(0.35, 900, 0.14); tone(200, 0.3, 'sawtooth', 0.05, 90); },
  coin() { tone(1180, 0.09, 'square', 0.05); tone(1560, 0.16, 'square', 0.05, null, 0.07); },
  potion() { tone(500, 0.2, 'sine', 0.12, 900); noise(0.18, 1200, 0.06); },
  heal() { tone(523, 0.25, 'sine', 0.1); tone(659, 0.3, 'sine', 0.1, null, 0.1); tone(784, 0.4, 'sine', 0.09, null, 0.2); },
  death() { tone(320, 0.5, 'triangle', 0.16, 70); noise(0.4, 700, 0.1); },
  hurt() { tone(220, 0.18, 'sawtooth', 0.1, 130); },
  select() { tone(740, 0.07, 'triangle', 0.07); },
  turn() { tone(440, 0.12, 'triangle', 0.09); tone(587, 0.16, 'triangle', 0.09, null, 0.09); },
  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.42, 'triangle', 0.14, null, i * 0.13));
    tone(1319, 0.7, 'sine', 0.1, null, 0.55);
  },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.55, 'triangle', 0.13, null, i * 0.22)); },
  ambient() {
    if (ambientStarted || !ensureCtx()) return;
    ambientStarted = true;
    // A slow two-note library hum under everything.
    const g = ctx.createGain();
    g.gain.value = 0.028;
    g.connect(master);
    for (const freq of [110, 164.8, 220]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine'; osc.frequency.value = freq;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07 + freq / 4000;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.012;
      lfo.connect(lfoGain).connect(g.gain);
      osc.connect(g);
      osc.start(); lfo.start();
    }
  },
};
