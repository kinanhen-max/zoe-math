/** Warm piano/marimba tones. No audio files and no speech. */

export function createAudio() {
  let ctx = null;
  let muted = false;
  let token = 0;

  function context() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  async function unlock() {
    const audio = context();
    if (!audio) return false;
    if (audio.state === "suspended") {
      try {
        await audio.resume();
      } catch {
        return false;
      }
    }
    return audio.state === "running";
  }

  function voice(audio, freq, when, dur, amount) {
    const master = audio.createGain();
    master.connect(audio.destination);
    master.gain.setValueAtTime(0.0001, when);
    master.gain.exponentialRampToValueAtTime(amount, when + 0.02);
    master.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    const partials = [
      ["sine", 1, 0.62],
      ["triangle", 2, 0.22],
      ["sine", 3, 0.1],
      ["triangle", 4, 0.05],
    ];
    for (const [type, ratio, gain] of partials) {
      const osc = audio.createOscillator();
      const amp = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq * ratio, when);
      amp.gain.setValueAtTime(gain, when);
      osc.connect(amp);
      amp.connect(master);
      osc.start(when);
      osc.stop(when + dur + 0.03);
    }
  }

  function audible() {
    return !muted && ctx && ctx.state === "running";
  }

  function playNotes(notes, { gap = 0.5, dur = 0.48, onNote } = {}) {
    const mine = ++token;
    const audio = context();
    const can = audible();
    notes.forEach((note, index) => {
      const at = index * gap;
      if (can && note?.hz) voice(audio, note.hz, audio.currentTime + at, dur, 0.85);
      window.setTimeout(() => {
        if (mine === token) onNote?.(note, index);
      }, at * 1000);
    });
    return mine;
  }

  function playChord(notes) {
    const mine = ++token;
    const audio = context();
    if (!audible()) return mine;
    const when = audio.currentTime + 0.01;
    for (const note of notes) voice(audio, note.hz, when, 0.7, 0.45);
    return mine;
  }

  function stop() {
    token += 1;
  }

  return {
    unlock,
    playNotes,
    playChord,
    stop,
    setMuted(value) {
      muted = value === true;
      if (muted) stop();
    },
    get muted() {
      return muted;
    },
    get blocked() {
      return !ctx || ctx.state !== "running";
    },
  };
}
