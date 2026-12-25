import test from "node:test";
import assert from "node:assert/strict";
import { advise, learnBlow, pitch } from "../src/core/listen.js";
import { airLength, cents, hertz } from "../src/core/physics.js";
import { blow } from "../src/core/voice.js";

const rand = (seed) => { let x = seed; return () => { x = (x * 48271) % 2147483647; return x / 1073741823.5 - 1; }; };
// A sound made for this test only: a few overtones, hiss and hum, at a random start.
function fake(hz, rate, { hiss = 0.05, parts = [1, 0.05, 0.3, 0.02, 0.1], hum = 0, seed = 5, loud = 0.2 } = {}) { const r = rand(seed), s = parts.map(() => r() * 3); return Float32Array.from({ length: 4096 }, (_, i) => loud * (parts.reduce((a, p, k) => a + p * Math.sin((2 * Math.PI * hz * (k + 1) * i) / rate + s[k]), 0) + hiss * r() * 3 + hum * Math.sin((2 * Math.PI * 50 * i) / rate))); }
test("finds the pitch of a clean note to within 5 cents, and of a very hissy one to within 10", () => {
  for (const rate of [44100, 48000]) for (let m = 67; m <= 98; m++) for (const off of [-37, 0, 18]) for (const hiss of [0, 0.1, 0.25]) {
    const f = hertz(m + off / 100), p = pitch(fake(f, rate, { hiss, seed: m * 100 + off + 50 }), rate); assert.ok(p, `${f} lost`); assert.ok(Math.abs(cents(p.hz, f)) < (hiss > 0.2 ? 10 : 5), `${f.toFixed(1)}: ${cents(p.hz, f).toFixed(1)} cents, hiss ${hiss}`);
  }
});
test("isn't fooled by strong overtones or a humming fridge", () => { for (const f of [480, 700, 1100, 1900]) { for (const o of [{ parts: [1, 0.4, 0.9, 0.2, 0.5] }, { hum: 0.3 }]) assert.ok(Math.abs(cents(pitch(fake(f, 48000, o), 48000).hz, f)) < 12); } });
test("silence and plain hiss are not a note", () => {
  assert.equal(pitch(new Float32Array(4096), 48000), null); for (let s = 1; s < 40; s++) { const r = rand(s * 77); assert.equal(pitch(Float32Array.from({ length: 4096 }, () => r() * 0.3), 48000), null); }
});
test("the page's own straw sound is in tune", () => { for (let m = 69; m <= 95; m++) { const s = blow(hertz(m), 1.2, 48000), all = []; for (let i = 6000; i + 4096 < s.length - 5000; i += 3000) { const p = pitch(s.subarray(i, i + 4096), 48000); if (p) all.push(cents(p.hz, hertz(m))); } all.sort((a, b) => a - b); assert.ok(all.length > 8); assert.ok(Math.abs(all[all.length >> 1]) < 5, `${m}: ${all[all.length >> 1]}`); assert.ok(s.every((v) => Math.abs(v) < 1)); } });
test("following the advice puts a straw in tune", () => {
  // someone who blows in their own way, with a straw of unknown exact length
  for (const [wide, own] of [[4, 0.8], [5.5, -1.5], [5.5, 2], [10, 3]]) for (const m of [76, 81, 86]) {
    const target = hertz(m), right = airLength(target, wide, 21, own), sings = (mm) => { let lo = 100, hi = 6000; for (let i = 0; i < 60; i++) { const f = (lo + hi) / 2; if (airLength(f, wide, 21, own) > mm) lo = f; else hi = f; } return lo; };
    const long = advise(sings(right + 3), target, wide, 21); assert.equal(long.kind, "low"); assert.ok(Math.abs(long.mm - 3) < 0.15, `${long.mm}`); assert.match(long.big, /Cut 2.5 mm off/);
    const short = advise(sings(right - 2), target, wide, 21); assert.equal(short.kind, "high"); assert.ok(Math.abs(short.mm + 2) < 0.15); assert.equal(advise(sings(right), target, wide, 21).kind, "good");
    assert.ok(Math.abs(learnBlow(sings(50), 50, wide, 21) - own) < 0.01);
  }
  assert.equal(advise(3 * 700, 700, 5.5, 21).kind, "squeak"); assert.equal(advise(350, 700, 5.5, 21).kind, "other");
});
