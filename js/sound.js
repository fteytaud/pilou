// Petits bruitages synthétisés (aucun fichier audio nécessaire).
let ctx = null;

function ac() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Les navigateurs exigent un geste de l'utilisateur avant de jouer du son.
addEventListener('pointerdown', () => { try { ac(); } catch {} }, { once: true });

function tone(freq, start = 0, dur = 0.2, type = 'sine', gain = 0.18) {
  try {
    const c = ac();
    const t = c.currentTime + start;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  } catch {}
}

function noise(dur = 0.12, freq = 1500, gain = 0.6) {
  try {
    const c = ac();
    const len = Math.floor(dur * c.sampleRate);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = 0.8;
    const g = c.createGain();
    g.gain.value = gain;
    src.connect(f).connect(g).connect(c.destination);
    src.start();
  } catch {}
}

export const sfx = {
  tap: () => tone(880, 0, 0.08, 'triangle', 0.1),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.3, 'triangle')),
  oops: () => { tone(330, 0, 0.18, 'sine', 0.12); tone(262, 0.14, 0.25, 'sine', 0.12); },
  clap: () => noise(0.12, 1500),
  flip: () => tone(600, 0, 0.06, 'square', 0.05),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.35, 'triangle', 0.15)),
};
