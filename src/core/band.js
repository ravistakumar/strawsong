// Draws the band: a pan flute made of straws, and somebody blowing each one. The result is a list of simple
// shapes, so the page, the video and the preview picture all show the same thing.
//   { e: [x, y, rx, ry, turn], c }  oval      { p: [[x, y], ...], c }  shape with corners
//   { b: [[x, y], ...], c }  soft shape       { l: [[x, y], ...], w, c }  round line       { t, x, y, s, c }  text
const INK = "#1d0f33";
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return `#${p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, "0")).join("")}`; };
export const light = (c) => { const [r, g, b] = rgb(c).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const on = (c) => (light(c) > 0.3 ? INK : "#ffffff");

const LOOK = {
  cow: { skin: "#fff4ec", cheek: "#ffc2cf", muzzle: "#ffb0bf" },
  bear: { skin: "#b5713f", cheek: "#e09a63", muzzle: "#e8b98a" },
  pig: { skin: "#ff9dbb", cheek: "#ff7ba3" },
  dog: { skin: "#f3c581", cheek: "#ffdba6", muzzle: "#fff0d8" },
  octopus: { skin: "#ff6a3d", cheek: "#ffb08f" },
  toast: { skin: "#ffd694", cheek: "#ffab7a" },
  cat: { skin: "#ff9f33", cheek: "#ffc37a", muzzle: "#fff0dc" },
  rabbit: { skin: "#f3ecff", cheek: "#ffb8d4", muzzle: "#ffffff" },
  frog: { skin: "#6ccf4c", cheek: "#a4ee7f" },
  chick: { skin: "#ffdc3a", cheek: "#ffb23e" },
};

// One face. x, y is the middle of the head, r its size. s: puff (0 to 1, how hard it blows), look (-1 to 1),
// down (0 to 1), blink, red (0 to 1), glad.
export function face(kind, x, y, r, s = {}) {
  const { puff = 0, look = 0, down = 0, blink = false, red = 0, glad = false } = s, L = LOOK[kind], skin = mix(L.skin, "#ff3b30", red * 0.6), out = [];
  const X = (v) => x + v * r * (1 + puff * 0.06), Y = (v) => y + v * r, oval = (a, b, w, h, c, turn = 0) => out.push({ e: [X(a), Y(b), w * r, h * r, turn], c }), soft = (pts, c) => out.push({ b: pts.map(([a, b]) => [X(a), Y(b)]), c }), shape = (pts, c) => out.push({ p: pts.map(([a, b]) => [X(a), Y(b)]), c }), line = (pts, w, c) => out.push({ l: pts.map(([a, b]) => [X(a), Y(b)]), w: w * r, c });
  const both = (f) => { f(-1); f(1); }, dark = mix(skin, INK, 0.28), flap = puff * 0.12;
  if (kind === "cow") { both((d) => { oval(d * 0.98, -0.32 - flap, 0.34, 0.2, dark, d * 0.35); oval(d * 0.98, -0.3 - flap, 0.2, 0.1, L.muzzle, d * 0.35); soft([[d * 0.35, -0.8], [d * 0.62, -0.78], [d * 0.72, -1.28], [d * 0.45, -1.05]], "#f1d29a"); }); }
  if (kind === "bear") both((d) => { oval(d * 0.7, -0.7, 0.34, 0.34, skin); oval(d * 0.7, -0.68, 0.19, 0.19, L.muzzle); });
  if (kind === "pig") both((d) => soft([[d * 0.28, -0.82], [d * 0.78, -1.2 + flap], [d * 0.92, -0.45]], dark));
  if (kind === "cat") both((d) => { shape([[d * 0.18, -0.85], [d * 0.8, -1.38], [d * 0.96, -0.35]], skin); shape([[d * 0.42, -0.85], [d * 0.73, -1.12], [d * 0.8, -0.55]], "#ffd0b0"); });
  if (kind === "rabbit") both((d) => { oval(d * 0.4, -1.32 + puff * 0.1, 0.23, 0.72, skin, d * (0.12 + flap)); oval(d * 0.4, -1.28 + puff * 0.1, 0.11, 0.5, L.cheek, d * (0.12 + flap)); });
  if (kind === "frog") both((d) => oval(d * 0.5, -0.72, 0.42, 0.42, skin));
  if (kind === "chick") for (const [a, t] of [[-0.18, -0.4], [0.02, 0], [0.22, 0.4]]) oval(a, -1.02, 0.09, 0.28, mix(skin, "#ff8a1f", 0.35), t);
  if (kind === "octopus") for (const d of [-1, 1]) for (const [a, b] of [[1.02, 0.62], [0.78, 1.02], [0.36, 1.2]]) { line([[d * a * 0.6, 0.4], [d * a, b], [d * (a + 0.24), b + 0.06], [d * (a + 0.34), b - 0.2 - flap]], 0.27, dark); line([[d * a * 0.6, 0.4], [d * a, b], [d * (a + 0.22), b + 0.04]], 0.2, skin); }
  // the head
  if (kind === "toast") { soft([[-0.78, 0.98], [-0.86, 0.1], [-1.14, -0.36], [-0.86, -0.92], [0, -1.02], [0.86, -0.92], [1.14, -0.36], [0.86, 0.1], [0.78, 0.98]], mix("#a85a22", "#ff3b30", red * 0.4)); soft([[-0.66, 0.84], [-0.72, 0.06], [-0.96, -0.36], [-0.72, -0.76], [0, -0.85], [0.72, -0.76], [0.96, -0.36], [0.72, 0.06], [0.66, 0.84]], skin); shape([[-0.3, -1.14 - puff * 0.12], [0.26, -1.2 - puff * 0.12], [0.36, -0.86 - puff * 0.06], [-0.22, -0.8 - puff * 0.06]], "#fff3a0"); shape([[-0.3, -1.14 - puff * 0.12], [0.26, -1.2 - puff * 0.12], [0.2, -1.3 - puff * 0.12], [-0.22, -1.25 - puff * 0.12]], "#fffbd8"); }
  else oval(0, 0, 1, kind === "octopus" ? 1.02 : 0.93, skin);
  if (kind === "cow") { soft([[0.1, -0.85], [0.62, -0.75], [0.86, -0.2], [0.42, 0.02], [0.08, -0.3]], "#4a3350"); }
  if (kind === "dog") both((d) => soft([[d * 0.5, -0.86], [d * 1.02, -0.72], [d * (1.26 + flap), 0.12], [d * 0.98, 0.34], [d * 0.78, -0.18]], "#99592c"));
  if (kind === "cat") { for (const a of [-0.22, 0, 0.22]) line([[a, -0.86], [a * 0.8, -0.6]], 0.08, "#d96f0e"); }
  if (kind === "octopus") for (const [a, b, w] of [[-0.5, -0.62, 0.1], [-0.28, -0.8, 0.07], [0.55, -0.6, 0.08]]) oval(a, b, w, w, L.cheek);
  // cheeks fill with air
  const c = 0.2 + puff * 0.2, wide = 0.6 + puff * 0.14;
  if (L.muzzle) oval(0, 0.5, 0.62 + puff * 0.1, 0.4, L.muzzle);
  both((d) => { oval(d * wide, 0.36, c * 1.12, c, mix(L.cheek, "#ff3b30", red * 0.5)); if (puff > 0.3) oval(d * wide - 0.08, 0.36 - c * 0.45, c * 0.28, c * 0.18, "#ffffff"); });
  if (kind === "pig") { oval(0, 0.16, 0.34, 0.25, "#ff7ba3"); both((d) => oval(d * 0.13, 0.16, 0.06, 0.1, "#a72e57")); }
  if (["bear", "dog", "cat", "rabbit", "cow"].includes(kind)) { if (kind === "cow") both((d) => oval(d * 0.2, 0.34, 0.07, 0.09, "#a8466a")); else oval(0, 0.22, 0.14, 0.1, kind === "rabbit" || kind === "cat" ? "#ff6f9c" : INK); }
  if (kind === "cat") both((d) => { line([[d * 0.75, 0.3], [d * 1.22, 0.2]], 0.035, "#ffffff"); line([[d * 0.75, 0.42], [d * 1.22, 0.46]], 0.035, "#ffffff"); });
  // eyes: they bulge while blowing, and otherwise watch whoever is playing
  const ey = kind === "frog" ? -0.74 : -0.2, ex = kind === "frog" ? 0.5 : 0.36, er = 0.23 + puff * 0.09;
  both((d) => {
    if (glad && !puff) line([[d * ex - 0.17, ey + 0.08], [d * ex, ey - 0.12], [d * ex + 0.17, ey + 0.08]], 0.09, kind === "cow" && d > 0 ? "#ffffff" : INK);
    else if (blink) line([[d * ex - 0.17, ey], [d * ex, ey + 0.06], [d * ex + 0.17, ey]], 0.08, kind === "cow" && d > 0 ? "#ffffff" : INK);
    else { oval(d * ex, ey, er, er * 1.12, "#ffffff"); const p = 0.125 - puff * 0.035; oval(d * ex + look * 0.085 - puff * d * 0.06, ey + 0.02 + (down + puff) * 0.09, p, p * 1.1, INK); oval(d * ex + look * 0.085 - puff * d * 0.06 - 0.04, ey - 0.03 + (down + puff) * 0.09, 0.035, 0.035, "#ffffff"); }
  });
  if (puff > 0.2) both((d) => line([[d * 0.18, ey - 0.38 - er * 0.3], [d * 0.56, ey - 0.5 - er * 0.3]], 0.08, kind === "cow" && d > 0 ? "#ffffff" : dark));
  // the mouth
  if (kind === "chick") { const o = 0.05 + puff * 0.07; soft([[-0.26, 0.46], [0, 0.26 - o], [0.26, 0.46], [0, 0.5]], "#ff8a1f"); soft([[-0.2, 0.52], [0, 0.56], [0.2, 0.52], [0, 0.72 + o]], "#f06a00"); if (puff > 0.1) oval(0, 0.53, 0.09, 0.05 + o * 0.4, "#7c2340"); }
  else if (puff > 0.12) { oval(0, 0.66, 0.19 + puff * 0.03, 0.17, mix(skin, "#e0245e", 0.55)); oval(0, 0.68, 0.09, 0.08, "#4d0f2c"); }
  else if (glad) { soft([[-0.26, 0.5], [0, 0.55], [0.26, 0.5], [0.16, 0.78], [-0.16, 0.78]], "#7c1f43"); oval(0, 0.72, 0.12, 0.06, "#ff7d9c"); }
  else line([[-0.18, 0.56], [0, 0.65], [0.18, 0.56]], 0.07, mix(INK, skin, 0.1));
  return out;
}

const cutBand = (pts, low, high) => { let p = pts; for (const [edge, keep] of [[low, 1], [high, -1]]) { const q = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], ia = (a[1] - edge) * keep >= 0, ib = (b[1] - edge) * keep >= 0; if (ia) q.push(a); if (ia !== ib) q.push([a[0] + ((edge - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), edge]); }); p = q; } return p; };

// A candy-striped straw from its open top (x, y) down, w wide and h long.
export function straw(x, y, w, h, color) {
  const out = [], a = x - w / 2, b = x + w / 2, white = color === "#ffffff", main = white ? "#fdfbff" : color, stripe = white ? "#d9cfee" : mix(color, "#ffffff", 0.55), step = w * 1.5;
  out.push({ e: [x, y, w / 2, w * 0.17, 0], c: mix(main, INK, 0.25) }, { p: [[a, y], [b, y], [b, y + h], [a, y + h]], c: main }, { e: [x, y + h, w / 2, w * 0.17, 0], c: main });
  for (let t = y - w; t < y + h + w; t += step) { const p = cutBand([[a, t + w * 0.55], [b, t], [b, t + step * 0.45], [a, t + w * 0.55 + step * 0.45]], y, y + h); if (p.length > 2) out.push({ p, c: stripe }); }
  out.push({ p: [[a + w * 0.12, y + w * 0.1], [a + w * 0.25, y + w * 0.12], [a + w * 0.25, y + h], [a + w * 0.12, y + h]], c: mix(main, "#ffffff", 0.78) }, { p: [[b - w * 0.16, y], [b, y], [b, y + h], [b - w * 0.16, y + h]], c: mix(main, INK, 0.16) });
  out.push({ e: [x, y, w / 2, w * 0.17, 0], c: mix(main, "#ffffff", 0.6) }, { e: [x, y + w * 0.01, w * 0.4, w * 0.115, 0], c: mix(main, INK, 0.72) });
  // a blob of clay closes the bottom
  const clay = mix(main, INK, 0.5); out.push({ b: [[a - w * 0.14, y + h - w * 0.12], [b + w * 0.14, y + h - w * 0.12], [b + w * 0.24, y + h + w * 0.3], [x, y + h + w * 0.52], [a - w * 0.24, y + h + w * 0.3]], c: clay }, { e: [x - w * 0.24, y + h + w * 0.12, w * 0.12, w * 0.07, -0.4], c: mix(clay, "#ffffff", 0.35) });
  return out;
}

// Where everything goes inside a box [left, top, right, bottom].
export function seats(p, [x0, y0, x1, y1]) {
  const n = p.straws.length, longest = Math.max(...p.straws.map((s) => s.mm)), W = x1 - x0, H = y1 - y0, gap = Math.min(W / (n + 0.35), H * 0.27, 150), r = gap * 0.47, w = Math.min(gap * 0.52, 58), top = y0 + r * 2.9, arc = Math.min(r * 0.55, H * 0.05), room = y1 - top - arc - w - 8;
  const k = room / longest;
  return { r, w, gap, k, list: p.straws.map((s, i) => { const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0; return { x: (x0 + x1) / 2 + (i - (n - 1) / 2) * gap, y: top + (1 - u * u) * arc, h: s.mm * k, u }; }) };
}

// The whole band. moods[i] is what face() takes, plus hop: how far the straw jumps, 0 to 1.
export function drawBand(p, at, moods = [], label = true) {
  const out = [], n = p.straws.length, { r, w, gap, list } = at, tall = Math.max(w * 0.78, gap * 0.52), down = Math.min(...list.map((s) => s.h)) * 0.5;
  list.forEach((s, i) => out.push(...straw(s.x, s.y - (moods[i]?.hop ?? 0) * r * 0.3, w, s.h, p.straws[i].color)));
  // the paper strip that holds them together, with the numbers
  const edge = (d) => list.map((s) => [s.x, s.y + down + d]), left = list[0], right = list[n - 1], over = gap * 0.42;
  const top = [[left.x - over, left.y + down - tall / 2], ...edge(-tall / 2), [right.x + over, right.y + down - tall / 2]], low = [[left.x - over, left.y + down + tall / 2], ...edge(tall / 2), [right.x + over, right.y + down + tall / 2]];
  out.push({ p: [...low.map(([x, y]) => [x, y + tall * 0.14]), ...[...low].reverse()], c: "#1d0f33" }, { p: [...top, ...low.reverse()], c: "#fff6e9" });
  list.forEach((s, i) => { const lit = moods[i]?.puff ?? 0, size = tall * (0.4 + lit * 0.13), c = p.straws[i].color, y = s.y + down; out.push({ e: [s.x, y, size, size, 0], c: lit > 0.2 ? INK : mix(c, "#ffffff", 0.05) }); if (c === "#ffffff" && lit <= 0.2) out.push({ e: [s.x, y, size, size, 0], c: "#e6dcf7" }); out.push({ t: String(i + 1), x: s.x, y, s: size * 1.35, c: lit > 0.2 ? "#ffffff" : on(c) }); });
  if (label) list.forEach((s, i) => { if (gap > 34) out.push({ t: `${(p.straws[i].cut / 10).toFixed(1)}${gap > 70 || !i ? " cm" : ""}`, x: s.x, y: s.y + s.h + w * 0.95 + 4, s: Math.min(24, gap * (gap > 70 ? 0.21 : 0.27)), c: label === true ? "#ffffff" : label }); });
  list.forEach((s, i) => { const m = moods[i] ?? {}; out.push(...face(p.straws[i].player, s.x, s.y - r * (0.86 - (m.puff ?? 0) * 0.08) - (m.hop ?? 0) * r * 0.3 - (m.puff ? 0 : r * 0.12), r * 0.92, m)); });
  return out;
}
