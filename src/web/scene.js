// The stage: bubbles, the band and the words with their numbers. Used for the page and for the video.
import { drawBand, light, mix, on, seats } from "../core/band.js";
export const FONT = '"Avenir Next", "Nunito Sans", "Segoe UI", system-ui, sans-serif';

export function paint(x, list) {
  for (const d of list) {
    x.fillStyle = d.c;
    if (d.e) { x.beginPath(); x.ellipse(d.e[0], d.e[1], Math.max(0, d.e[2]), Math.max(0, d.e[3]), d.e[4] ?? 0, 0, 7); x.fill(); }
    else if (d.p) { x.beginPath(); d.p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); x.closePath(); x.fill(); }
    else if (d.b) { const l = d.b, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; x.beginPath(); x.moveTo(...m(l.at(-1), l[0])); l.forEach((q, i) => x.quadraticCurveTo(...q, ...m(q, l[(i + 1) % l.length]))); x.fill(); }
    else if (d.l) { x.beginPath(); d.l.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); x.strokeStyle = d.c; x.lineWidth = d.w; x.lineCap = x.lineJoin = "round"; x.stroke(); }
    else { x.font = `800 ${d.s}px ${FONT}`; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillText(d.t, d.x, d.y + d.s * 0.36); }
  }
}

const fizz = Array.from({ length: 26 }, (_, i) => ({ u: (i * 0.618) % 1, v: (i * 0.377) % 1, r: 5 + ((i * 7) % 11) * 3.2, s: 0.014 + ((i * 5) % 7) * 0.004 }));
export class Stage {
  constructor(calm) { this.calm = calm; this.time = 0; this.puffs = []; this.moods = []; this.eye = null; }
  load(recipe, plan) { this.recipe = recipe; this.plan = plan; this.moods = plan.straws.map(() => ({ puff: 0, hop: 0, v: 0, look: 0, down: 0, red: 0, held: 0, glad: false })); this.puffs = []; this.rows = null; this.last = -1; }
  // blowing: the straws that sing right now. at: which note of the song is next or sounding. glad: the song is over.
  step(dt, blowing, glad = false) {
    this.time += dt; const n = this.moods.length, who = [...blowing][0];
    this.moods.forEach((m, i) => {
      const now = blowing.has(i); if (now && !m.now) { m.v = 9; this.fresh = i; this.spawn = (this.spawn ?? []).concat(i); }
      m.now = now; m.held = now ? m.held + dt : 0; m.puff += ((now ? 1 : 0) - m.puff) * Math.min(1, dt * (now ? 26 : 14)); if (!now && m.puff < 0.02) m.puff = 0;
      m.v += (-m.hop * 190 - m.v * 13) * dt; m.hop += m.v * dt; if (this.calm) m.hop = 0;
      m.red += (Math.min(1, Math.max(0, m.held - 1.6) / 2) - m.red) * Math.min(1, dt * 5);
      const to = who !== undefined && !now ? Math.max(-1, Math.min(1, (who - i) / 2)) : this.eye && this.at ? Math.max(-1, Math.min(1, (this.eye[0] - this.at.list[i].x) / 160)) : Math.sin(this.time * 0.5 + i) * 0.4;
      m.look += (to - m.look) * Math.min(1, dt * 9); m.blink = !now && (this.time * 0.31 + i * 0.37) % 1 < 0.035; m.glad = glad;
      if (glad && !this.calm) m.hop = Math.abs(Math.sin(this.time * 7 + i * 0.8)) * 0.9;
    });
    for (const p of this.puffs) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 1.2; } this.puffs = this.puffs.filter((p) => p.t < 1.7);
  }
  // Cuts the song into rows that fit, once for each width.
  fit(x, across, size) {
    const key = `${across} ${size}`; if (this.rows?.key === key) return this.rows; x.font = `800 ${size}px ${FONT}`; const rows = []; let k = 0; const small = size * 1.55;
    for (const l of this.plan.lines) {
      const all = l.filter((n) => n.midi !== null).map((n) => { const w = n.word ? x.measureText(n.word).width : 0; return { n, k: k++, w, wide: Math.max(small, w + size * 0.42) }; }), total = all.reduce((a, b) => a + b.wide, 0), parts = Math.ceil(total / across), each = total / parts; let row = [], sum = 0;
      for (const o of all) { if (row.length && (sum + o.wide > across || (sum + o.wide / 2 > each && rows.length < 99 && parts > 1))) { rows.push(row); row = []; sum = 0; } row.push(o); sum += o.wide; } if (row.length) rows.push(row);
    }
    rows.key = key; return (this.rows = rows);
  }
  sing(x, [x0, y0, x1], size, at, phase) {
    const rows = this.fit(x, x1 - x0, size), row = rows.find((r) => r.at(-1).k >= at) ?? rows.at(-1), back = this.recipe.background, ink = on(back), hot = light(back) > 0.3 ? "#c4004f" : "#ffe14d", total = row.reduce((a, b) => a + b.wide, 0); let left = (x0 + x1) / 2 - total / 2;
    x.textAlign = "center"; x.textBaseline = "alphabetic";
    for (const o of row) {
      const c = left + o.wide / 2, now = o.k === at, s = this.plan.straws[o.n.straw], r = size * (now ? 0.78 : 0.62), y = y0 + size * 2.35; left += o.wide;
      x.globalAlpha = o.k <= at ? 1 : 0.72; x.fillStyle = now ? hot : ink; x.font = `800 ${size}px ${FONT}`; if (o.n.word) x.fillText(o.n.word, c, y0 + size * 1.25); x.globalAlpha = 1;
      x.fillStyle = now ? "#ffffff" : mix(back, "#000000", 0.35); x.beginPath(); x.arc(c, y, r + size * 0.11, 0, 7); x.fill(); x.fillStyle = s.color; x.beginPath(); x.arc(c, y, r, 0, 7); x.fill(); x.fillStyle = on(s.color); x.font = `800 ${r * 1.35}px ${FONT}`; x.fillText(s.number, c, y + r * 0.48);
      if (now) { const h = this.calm ? 0 : Math.abs(Math.sin(phase * Math.PI)) * size * 0.45; x.fillStyle = hot; x.beginPath(); x.arc(c, y0 + size * 0.12 - h, size * 0.17, 0, 7); x.fill(); }
    }
  }
  draw(x, W, H, box, song, extra = {}) {
    const back = this.recipe.background, foam = mix(back, "#ffffff", 0.16), deep = mix(back, "#000000", 0.16); x.fillStyle = back; x.fillRect(0, 0, W, H);
    const t = this.calm ? 0 : this.time, k = Math.min(W, H) / 700; x.fillStyle = deep; x.beginPath(); x.moveTo(0, H); const base = box[3] - (box[3] - box[1]) * 0.12; for (let i = 0; i <= 40; i++) x.lineTo((i / 40) * W, base + Math.sin(i * 0.42 + t * 0.7) * 10 * k + Math.sin(i * 0.19 - t * 0.4) * 9 * k); x.lineTo(W, H); x.fill();
    for (const b of fizz) { const y = (((b.v - t * b.s) % 1) + 1) % 1, r = b.r * k, u = b.u * W + Math.sin(t * 0.8 + b.v * 20) * 9 * k; x.fillStyle = foam; x.globalAlpha = 0.75; x.beginPath(); x.arc(u, y * (H + 80) - 40, r, 0, 7); x.fill(); x.fillStyle = "#ffffff"; x.globalAlpha = 0.45; x.beginPath(); x.arc(u - r * 0.35, y * (H + 80) - 40 - r * 0.35, r * 0.2, 0, 7); x.fill(); } x.globalAlpha = 1;
    this.at = seats(this.plan, box);
    const clear = song ? song.box[1] + song.size * 3.6 : -1e4; // nothing floats over the words
    for (const p of this.puffs) { x.globalAlpha = Math.max(0, Math.min(1, (1.7 - p.t) * 1.4, (p.y - p.r * 1.8 - clear) / (24 * k))); x.fillStyle = mix(p.c, "#ffffff", 0.3); if (p.note) { x.font = `800 ${p.r * 4.4}px ${FONT}`; x.textAlign = "center"; x.fillText("♪", p.x, p.y); } else { x.beginPath(); x.arc(p.x, p.y, p.r * (1 + p.t * 0.6), 0, 7); x.fill(); } } x.globalAlpha = 1;
    paint(x, drawBand(this.plan, this.at, this.moods, extra.plain ? false : on(back)));
    for (const i of this.spawn ?? []) { const s = this.at.list[i], c = this.plan.straws[i].color; if (!this.calm) for (let j = 0; j < 4; j++) this.puffs.push({ x: s.x + (j % 2 ? 1 : -1) * this.at.r * 0.5, y: s.y - this.at.r * 0.6, vx: (j % 2 ? 1 : -1) * (30 + j * 26) * k, vy: -(70 + ((i * 31 + j * 47) % 60)) * k, t: 0, c, r: (5 + ((i + j * 3) % 5) * 2) * k, note: j === (i % 4) }); } this.spawn = [];
    if (song) this.sing(x, song.box, song.size, song.at, song.phase);
    extra.after?.(x);
  }
  // Which straw is at a point, if any.
  hit(px, py) { if (!this.at) return -1; const { list, gap, r, w } = this.at; let best = -1; list.forEach((s, i) => { if (Math.abs(px - s.x) <= gap / 2 && py > s.y - r * 2.6 && py < s.y + s.h + w * 1.6) best = i; }); return best; }
}
