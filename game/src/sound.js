// Starlight Prospector — tiny synthesized sounds: no audio files, just a
// WebAudio oscillator. Created lazily on the first user gesture, so a browser
// that blocks autoplay never complains.

/** Note frequencies (Hz) for the little two-note chimes the game plays. */
const NOTES = { pickup: [660, 880], survey: [523, 784], dock: [392, 523], alarm: [220, 180], win: [523, 659, 784, 1046] };

/** Return the sound board: `play(name)`, `toggleMute()` and `muted`. */
export function createSound() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx === null) {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, start, length, type = 'sine', volume = 0.08) {
    const ac = ensure();
    if (ac === null || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ac.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + length);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + length + 0.02);
  }

  return {
    get muted() {
      return muted;
    },
    /** Play a named chime; unknown names and a muted board stay silent. */
    play(name) {
      const notes = NOTES[name];
      if (!notes) return;
      notes.forEach((freq, i) => tone(freq, i * 0.09, 0.22, name === 'alarm' ? 'sawtooth' : 'sine', name === 'alarm' ? 0.05 : 0.08));
    },
    /** The engine hum while thrusting: one short filtered buzz. */
    thrust() {
      tone(90, 0, 0.08, 'triangle', 0.03);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
  };
}
