let AC = null;
let mus = null;
let settingsRef = { mh: 1, mg: 1, vh: 50, vg: 50 };

const TUNES = {
  home: [523, 659, 784, 659, 587, 698, 880, 698],
  game: [392, 494, 587, 494, 440, 523, 659, 523]
};

if (typeof window !== 'undefined') {
  window.addEventListener(
    'click',
    () => {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
    },
    true
  );
}

export function syncAudioSettings(s) {
  if (s) settingsRef = { ...settingsRef, ...s };
}

export function tone(f, d, v, type = 'triangle') {
  if (!AC || AC.state !== 'running' || v <= 0) return;
  const o = AC.createOscillator();
  const g = AC.createGain();
  o.type = type;
  o.frequency.value = f;
  g.gain.value = v;
  g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + d);
  o.connect(g);
  g.connect(AC.destination);
  o.start();
  o.stop(AC.currentTime + d);
}

export function playMusic(kind) {
  clearInterval(mus);
  mus = null;
  if (!kind) return;
  const k = kind === 'home' ? 'h' : 'g';
  let i = 0;
  mus = setInterval(() => {
    if (settingsRef['m' + k]) {
      tone(TUNES[kind][i % 8] * (i % 16 > 7 ? 1.25 : 1), 0.35, settingsRef['v' + k] / 500);
    }
    i++;
  }, kind === 'home' ? 420 : 320);
}

export function playSfx(ok) {
  if (!settingsRef.mg) return;
  (ok ? [523, 659, 784, 1047] : [330, 262, 196]).forEach((f, i) =>
    setTimeout(() => tone(f, 0.25, settingsRef.vg / 250, ok ? 'triangle' : 'sawtooth'), i * 120)
  );
}
