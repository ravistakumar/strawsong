// Plays the straws. Every sound is made here from waves and noise. There are no audio files.
import { blow } from "../core/voice.js";
let ctx = null, out = null, end = null, room = null, muted = false;
const made = new Map();
export const isMuted = () => muted;
export const clock = () => ctx?.currentTime ?? 0;
export function mute(v) { muted = v; if (out) out.gain.value = v ? 0 : 1; }
export function wake() {
  if (!ctx) {
    ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = muted ? 0 : 1;
    const stop = ctx.createDynamicsCompressor(); stop.threshold.value = -9; stop.knee.value = 0; stop.ratio.value = 20; stop.attack.value = 0.001; stop.release.value = 0.08; end = ctx.createGain(); end.gain.value = 0.62;
    // a small tiled bathroom, where everything sounds better
    room = ctx.createGain(); room.gain.value = 0.2; for (const [t, back] of [[0.083, 0.42], [0.127, 0.36], [0.191, 0.3]]) { const d = ctx.createDelay(1), g = ctx.createGain(), dull = ctx.createBiquadFilter(); d.delayTime.value = t; g.gain.value = back; dull.type = "lowpass"; dull.frequency.value = 2600; room.connect(d).connect(dull).connect(g).connect(d); dull.connect(out); }
    out.connect(stop).connect(end).connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
export function tape() { // for the video. The hum is far too quiet to hear, but some recorders cut off a silent ending
  wake(); const d = ctx.createMediaStreamDestination(), hum = ctx.createOscillator(), g = ctx.createGain(); g.gain.value = 0.0001; hum.connect(g).connect(d); hum.start(); const tap = ctx.createGain(); tap.gain.value = 0.66; end.connect(tap).connect(d); // videos are a little quieter than the page
  return { stream: d.stream, stop: () => { hum.stop(); end.disconnect(tap); } };
}
function sample(hz, long) {
  const key = `${hz.toFixed(2)} ${long.toFixed(3)}`; let b = made.get(key);
  if (!b) { const data = blow(hz, long, ctx.sampleRate, Math.round(hz)); b = ctx.createBuffer(1, data.length, ctx.sampleRate); b.copyToChannel(data, 0); if (made.size > 200) made.clear(); made.set(key, b); }
  return b;
}
// One blown note. Returns a function that ends it softly.
export function note(hz, long, wait = 0, loud = 0.36) {
  wake(); const t = ctx.currentTime + wait, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = sample(hz, long); g.gain.value = loud; s.connect(g); g.connect(out); g.connect(room); s.start(t);
  return () => { const n = ctx.currentTime; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.linearRampToValueAtTime(0, n + 0.09); s.stop(Math.max(n, t) + 0.1); };
}
export const ready = (hz, long) => { wake(); sample(hz, long); };
// A bubble pops on every beat, and somebody shakes a bag of rice in between.
export function beat(wait, strong) {
  const t = ctx.currentTime + wait, o = ctx.createOscillator(), g = ctx.createGain(), f = strong ? 150 : 230; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.6, t + 0.07); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(strong ? 0.4 : 0.22, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + 0.13); o.connect(g).connect(out); o.start(t); o.stop(t + 0.15);
  return () => g.disconnect();
}
let rice = null;
export function shake(wait, loud = 0.12) {
  if (!rice) { rice = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.09), ctx.sampleRate); const d = rice.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / d.length) ** 2; }
  const s = ctx.createBufferSource(), g = ctx.createGain(), h = ctx.createBiquadFilter(); h.type = "highpass"; h.frequency.value = 5000; s.buffer = rice; g.gain.value = loud; s.connect(h).connect(g).connect(out); s.start(ctx.currentTime + wait); return () => g.disconnect();
}
