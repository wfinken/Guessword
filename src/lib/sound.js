let context;
let enabled = true;

export function setSoundEnabled(value) {
  enabled = value;
}

function tone(frequency, { at = 0, length = 0.12, type = 'triangle', volume = 0.08, slideTo } = {}) {
  if (!enabled) {
    return;
  }
  try {
    context ??= new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') {
      context.resume();
    }
    const start = context.currentTime + at;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo) {
      oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + length);
    }
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + length);
  } catch {
    // No audio available: play on in silence.
  }
}

export const sounds = {
  key: () => tone(520, { length: 0.04, type: 'square', volume: 0.02 }),
  erase: () => tone(300, { length: 0.05, type: 'square', volume: 0.02 }),
  buzz: () => tone(130, { length: 0.28, type: 'sawtooth', volume: 0.06, slideTo: 95 }),
  lifeline: () => [660, 880, 1320].forEach((f, i) => tone(f, { at: i * 0.09, length: 0.22 })),
  reveal: (evaluation, stepSeconds, offsetSeconds) => {
    let pitch = 0;
    evaluation.forEach((state, index) => {
      const at = index * stepSeconds + offsetSeconds;
      if (state === 'absent') {
        tone(196, { at, length: 0.1, volume: 0.05 });
      } else {
        pitch += state === 'correct' ? 2 : 1;
        tone(392 * 2 ** (pitch / 12), { at, length: 0.24, volume: state === 'correct' ? 0.1 : 0.07 });
      }
    });
  },
  win: () => {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
      tone(f, { at: i * 0.12, length: i === 5 ? 0.7 : 0.2, type: 'square', volume: 0.045 }),
    );
  },
  lose: () => {
    [392, 370, 349, 294].forEach((f, i) =>
      tone(f, { at: i * 0.24, length: i === 3 ? 0.7 : 0.24, type: 'sawtooth', volume: 0.04 }),
    );
  },
};
