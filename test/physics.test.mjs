// The lengths are checked with physics that is written down separately here: the straw as a tube with sticky,
// heat-stealing walls, solved with complex numbers from the properties of air. No formula from src is used.
import test from "node:test";
import assert from "node:assert/strict";
import { airLength, hertz } from "../src/core/physics.js";

function sings(mm, bore, celsius, lips = 0.82) { // the lowest note of a stopped tube, in Hz
  const T = celsius + 273.15, density = 353.05 / T, sticky = 1.716e-5 * (T / 273.15) ** 1.5 * (383.55 / (T + 110.4)), c = Math.sqrt(1.4 * 287.05 * T), prandtl = 0.71, r = bore / 2000, L = mm / 1000, over = (lips * bore) / 1000;
  const push = (f) => { // the reactance at the open end: it is zero when the tube sings
    const w = 2 * Math.PI * f, skin = Math.sqrt((2 * sticky) / (density * w)), extra = (skin / (2 * r)) * (1 + 0.4 / Math.sqrt(prandtl)), kr = (w / c) * (1 + extra), ki = (w / c) * extra;
    // -j cot(k L) with k = kr - j ki, plus the mass of the air that sticks out
    const a = kr * L, b = ki * L; return -Math.sin(2 * a) / (Math.cosh(2 * b) - Math.cos(2 * a)) + (w / c) * over;
  };
  let lo = 60, hi = c / (4 * (L + over)) * 1.2; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (push(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2;
}
test("a straw cut to the given length sings the right note, worked out a second way", () => {
  let worst = 0; for (const bore of [4, 5.5, 7, 10]) for (const room of [12, 21, 32]) for (let midi = 70; midi <= 96; midi++) {
    const mm = airLength(hertz(midi), bore, room); if (mm < 5 * bore || mm > 30 * bore) continue; worst = Math.max(worst, Math.abs(1200 * Math.log2(sings(mm, bore, room) / hertz(midi))));
  }
  assert.ok(worst < 8, `${worst.toFixed(1)} cents off`); assert.ok(worst > 0);
});
test("the simple formula from school is far off, which is why this exists", () => {
  const f = 659.26, school = (343 / (4 * f)) * 1000, off = 1200 * Math.log2(sings(school, 5.5, 21) / f); assert.ok(off < -80, `${off}`);
});
test("known values: A4 is 440, and an octave needs a bit less than half the straw", () => {
  assert.equal(hertz(69), 440); const a = airLength(660, 5.5, 21), b = airLength(1320, 5.5, 21); assert.ok(b < a / 2 && b > a / 2 - 4);
  assert.ok(airLength(660, 5.5, 30) > a, "warm air needs a longer straw"); assert.ok(airLength(660, 10, 21) < a, "a wide straw is shorter");
});
