// Gobble Dash — all sound is synthesized with WebAudio, no audio files. A gobble is a
// short burst of low square-wave wobble; hops, pickups and stumbles get their own blips.
const NOTE = { gobble: 180, hop: 520, corn: 880, feather: 1174, hurt: 140, win: 660 };

export function makeAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function blip(freq, seconds, type, gainValue, slideTo) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, now);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(now);
    oscillator.stop(now + seconds + 0.02);
  }

  function gobble() {
    blip(NOTE.gobble, 0.16, 'square', 0.12, 90);
    setTimeout(() => blip(NOTE.gobble * 1.25, 0.14, 'square', 0.1, 110), 90);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    gobble,
    hop() { blip(NOTE.hop, 0.12, 'sine', 0.14, 760); },
    dash() { blip(300, 0.18, 'sawtooth', 0.08, 900); },
    corn() { blip(NOTE.corn, 0.1, 'sine', 0.12, 1320); },
    feather() { blip(NOTE.feather, 0.2, 'triangle', 0.12, 1568); },
    hurt() { blip(NOTE.hurt, 0.3, 'sawtooth', 0.16, 60); gobble(); },
    stage() { blip(NOTE.win, 0.16, 'triangle', 0.12, 880); setTimeout(() => blip(880, 0.2, 'triangle', 0.1, 1174), 140); },
    win() { [660, 880, 990, 1320].forEach((freq, i) => setTimeout(() => blip(freq, 0.22, 'triangle', 0.12), i * 130)); },
  };
}
