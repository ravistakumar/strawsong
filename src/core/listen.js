// Finds the pitch of a blown straw in a piece of sound, in hertz, or null if there is no clear note.
// It compares the sound with a shifted copy of itself (the YIN method, de Cheveigne and Kawahara 2002).
import { airLength, cents } from "./physics.js";

export function pitch(sound, rate, { low = 120, high = 4200, clear = 0.38 } = {}) {
  const most = Math.min(Math.floor(rate / low) + 2, sound.length >> 1), n = sound.length - most, diff = new Float64Array(most + 1);
  let loud = 0; for (let i = 0; i < sound.length; i++) loud += sound[i] * sound[i]; loud = Math.sqrt(loud / sound.length);
  if (loud < 0.004) return null;
  for (let t = 1; t <= most; t++) { let s = 0; for (let i = 0; i < n; i++) { const d = sound[i] - sound[i + t]; s += d * d; } diff[t] = s; }
  const norm = new Float64Array(most + 1).fill(1); let sum = 0;
  for (let t = 1; t <= most; t++) { sum += diff[t]; norm[t] = sum ? (diff[t] * t) / sum : 1; }
  const least = Math.max(2, Math.floor(rate / high)); let deep = 1, at = -1;
  for (let t = least; t < most; t++) if (norm[t] < norm[t - 1] && norm[t] <= norm[t + 1]) deep = Math.min(deep, norm[t]);
  if (deep > clear) return null;
  for (let t = least; t < most; t++) if (norm[t] < norm[t - 1] && norm[t] <= norm[t + 1] && norm[t] < deep + 0.08) { at = t; break; }
  if (at < 0) return null;
  // Short waves are only a few samples long, so measure again over as many waves as fit.
  let wave = dip(diff, at, 1);
  for (let k = 1; wave * k * 1.03 + wave * 0.2 < most; k++) wave = dip(diff, wave * k, wave * 0.18) / k;
  return { hz: rate / wave, clear: 1 - deep, loud };
}
// The lowest point near t: the best fitting parabola through the samples up to "reach" away.
function dip(d, t, reach) {
  const m = Math.round(t), h = Math.max(1, Math.round(reach)); let n = 0, x2 = 0, x4 = 0, y0 = 0, y1 = 0, y2 = 0;
  for (let i = -h; i <= h; i++) { const y = d[m + i]; if (y === undefined) return t; n++; x2 += i * i; x4 += i ** 4; y0 += y; y1 += i * y; y2 += i * i * y; }
  const curve = (n * y2 - x2 * y0) / (n * x4 - x2 * x2); return curve > 0 ? m - Math.max(-h, Math.min(h, y1 / x2 / (2 * curve))) : t;
}

// What to do with a straw that should sing "target" and sings "hz". Lengths in mm.
export function advise(hz, target, wide, room) {
  const off = cents(hz, target), mm = airLength(hz, wide, room) - airLength(target, wide, room);
  const say = (kind, big, small) => ({ kind, off, mm, big, small });
  if (Math.abs(off - 1902) < 130) return say("squeak", "Blow softer", "That is its squeak, a much higher note. Aim a little further away and blow gently.");
  if (off < -700 || off > 900) return say("other", "Is that the right straw?", "This note is far away from the one it should play. Check the number.");
  if (Math.abs(off) <= 12) return say("good", "Perfect", "Leave it exactly like this.");
  const near = Math.abs(mm), size = Math.max(0.5, (off < 0 ? Math.floor(near * 0.9 * 2) : Math.round(near * 2)) / 2), long = `${size} mm`; // cutting is for good, so a little less
  if (off < 0) return say("low", `Cut ${long} off the top`, "It is too low. Cut, then blow again.");
  return say("high", `Push the clay down ${long}`, "It is too high. Push from the top with a stick. If you folded it, cut a new straw that much longer.");
}
// How much this person's way of blowing differs from the usual, if a straw is exactly "mm" long.
export const learnBlow = (hz, mm, wide, room) => airLength(hz, wide, room) - mm;
