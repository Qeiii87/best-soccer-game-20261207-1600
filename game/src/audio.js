// Harbor Cup: every sound is synthesized with WebAudio — no audio files.
// A kick is a filtered thump, the whistle is two piercing tones, and a goal
// is a swell of filtered noise (the crowd) under a little horn fanfare.
export function createAudio() {
  let ctx = null;
  let master = null;
  let enabled = true;

  function ensure() {
    if (ctx) return ctx;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return ctx;
  }

  function unlock() {
    const c = ensure();
    if (c && c.state === 'suspended') c.resume();
  }

  window.addEventListener('pointerdown', unlock, { once: true });
  window.addEventListener('keydown', unlock, { once: true });

  function tone(freq, dur, type, vol, slideTo) {
    if (!enabled) return;
    const c = ensure();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    gain.gain.setValueAtTime(vol, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    osc.stop(c.currentTime + dur + 0.02);
  }

  function noiseBurst(dur, vol, filterFreq) {
    if (!enabled) return;
    const c = ensure();
    if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buffer = c.createBuffer(1, len, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const source = c.createBufferSource();
    source.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 0.8;
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start();
  }

  return {
    kick(power) {
      tone(150 + power * 60, 0.09, 'sine', 0.5);
      noiseBurst(0.06, 0.25, 900);
    },
    pass() {
      tone(320, 0.07, 'triangle', 0.22, 210);
    },
    bounce() {
      tone(110, 0.06, 'sine', 0.18);
    },
    whistle(times) {
      for (let i = 0; i < times; i++) {
        setTimeout(() => tone(2350, 0.32, 'square', 0.12), i * 420);
      }
    },
    goalCheer() {
      noiseBurst(2.4, 0.5, 700);
      noiseBurst(1.8, 0.35, 1400);
      tone(392, 0.5, 'sawtooth', 0.1, 523);
      setTimeout(() => tone(523, 0.5, 'sawtooth', 0.1, 659), 180);
      setTimeout(() => tone(659, 0.9, 'sawtooth', 0.12), 360);
    },
    tackle() {
      noiseBurst(0.12, 0.3, 500);
    },
    toggle() {
      enabled = !enabled;
      return enabled;
    },
  };
}
