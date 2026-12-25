// The sound of a blown straw, made from waves and noise. No recordings.
// A stopped pipe sings mostly the 1st, 3rd and 5th part of a note (Fletcher 2005, figure 5), in a cloud of breath.
export function blow(hz, seconds, rate, seed = 1) {
  const n = Math.round(seconds * rate), out = new Float32Array(n), last = Math.min(0.09, seconds * 0.35);
  let x = (seed * 7919 + 13) % 2147483647, turn = 0;
  const noise = () => { x = (x * 48271) % 2147483647; return x / 1073741823.5 - 1; };
  const ring = (f, wide) => { const r = Math.exp((-Math.PI * wide) / rate), a = 2 * r * Math.cos((2 * Math.PI * f) / rate), g = (1 - r) * 2; let p = 0, q = 0; return (v) => { const y = v * g + a * p - r * r * q; q = p; p = y; return y; }; };
  const body = ring(hz, hz * 0.12), upper = ring(hz * 3, hz * 0.3), air = ring(Math.min(5200, hz * 5), 3000), soft = Math.min(1, (700 / hz) ** 0.35);
  for (let i = 0; i < n; i++) {
    const t = i / rate, on = 1 - Math.exp(-t / 0.028), off = Math.min(1, (seconds - t) / last), wob = Math.min(1, Math.max(0, (t - 0.3) / 0.5)) * Math.sin(2 * Math.PI * 5.1 * t), v = noise();
    turn += (2 * Math.PI * hz * (1 + 0.0035 * wob)) / rate;
    const sing = Math.sin(turn) + 0.045 * Math.sin(2 * turn) + 0.17 * Math.sin(3 * turn + 0.4) + 0.03 * Math.sin(5 * turn), chiff = Math.exp(-t / 0.035);
    const breath = body(v) * 0.75 + upper(v) * (0.35 + 1.6 * chiff) + air(v) * (0.1 + 0.6 * chiff);
    out[i] = soft * off * (on * (0.62 + 0.06 * wob) * sing + (1 - Math.exp(-t / 0.006)) * breath * 0.55) * 0.6;
  }
  return out;
}
