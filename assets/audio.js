/** Acoustic piano samples from FluidR3_GM, with a synth fallback if a file fails to decode. */

const FILES = [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72];

export function createAudio() {
  let ctx = null;
  let muted = false;
  let token = 0;
  let ready = false;
  const buffers = new Array(13);
  const raw = new Array(13);
  const sources = new Set();
  const fetched = FILES.map(async (midi, index) => {
    const url = new URL(`./piano/${midi}.mp3`, import.meta.url);
    const response = await fetch(url);
    if (!response.ok) throw new Error(String(response.status));
    raw[index] = await response.arrayBuffer();
  });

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

  async function decodeAll() {
    const audio = context();
    if (!audio) return false;
    try {
      await Promise.all(fetched);
      await Promise.all(raw.map(async (bytes, index) => {
        if (!bytes || buffers[index]) return;
        buffers[index] = await audio.decodeAudioData(bytes.slice(0));
      }));
      ready = buffers.every(Boolean);
    } catch {
      ready = false;
    }
    return ready;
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
    decodeAll();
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

  function playSample(audio, index, when, gain) {
    const buffer = buffers[index];
    if (!buffer) return false;
    const src = audio.createBufferSource();
    const amp = audio.createGain();
    src.buffer = buffer;
    amp.gain.setValueAtTime(gain, when);
    src.connect(amp);
    amp.connect(audio.destination);
    src.start(when);
    sources.add(src);
    src.onended = () => sources.delete(src);
    return true;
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
      if (can && note) {
        const when = audio.currentTime + at;
        if (!playSample(audio, note.index, when, 0.9)) voice(audio, note.hz, when, dur, 0.85);
      }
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
    const when = audio.currentTime + 0.02;
    for (const note of notes) {
      if (!playSample(audio, note.index, when, 0.55)) voice(audio, note.hz, when, 0.7, 0.4);
    }
    return mine;
  }

  function stop() {
    token += 1;
    for (const src of sources) {
      try { src.stop(); } catch { /* already ended */ }
    }
    sources.clear();
  }

  return {
    unlock,
    playNotes,
    playChord,
    stop,
    preload: decodeAll,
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
    get samplesReady() {
      return ready;
    },
  };
}
