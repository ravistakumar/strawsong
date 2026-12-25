// Shared by the command line and the MCP server: check a tune and save it as a page and a preview picture.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { parseRecipe } from "./core/recipe.js";
import { plan } from "./core/plan.js";
import { judge } from "./core/report.js";
import { drawBand, mix, on, seats } from "./core/band.js";
import { strokes } from "./core/font.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const version = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version;
export const fileName = (name) => name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "tune";

export function tunePage(recipe) {
  const page = fs.readFileSync(path.join(root, "strawsong.html"), "utf8");
  const data = `<script type="application/json" id="tune-recipe">${JSON.stringify(recipe).replace(/</g, "\\u003c")}</script>\n`;
  const at = page.lastIndexOf('<script type="module">');
  return page.slice(0, at) + data + page.slice(at);
}

// The band on stage, as a PNG file. This is how an AI can look at its own colors and players.
export function snapshot(recipe, width = 800, height = 640) {
  const W = width * 2, H = height * 2, px = Buffer.alloc(W * H * 3), hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), back = hex(recipe.background);
  for (let i = 0; i < px.length; i++) px[i] = back[i % 3];
  const fill = (poly, color) => {
    const c = hex(color), ys = poly.map((q) => q[1] * 2);
    for (let j = Math.max(0, Math.floor(Math.min(...ys))); j <= Math.min(H - 1, Math.max(...ys)); j++) {
      const y = (j + 0.5) / 2, hits = []; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (a[1] <= y !== b[1] <= y) hits.push([(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) * 2, b[1] > a[1] ? 1 : -1]); });
      hits.sort((a, b) => a[0] - b[0]); let turns = 0; hits.forEach(([x, way], i) => { turns += way; if (turns) for (let q = Math.max(0, Math.round(x)); q < Math.min(W, Math.round(hits[i + 1]?.[0] ?? x)); q++) px.set(c, (j * W + q) * 3); });
    }
  };
  const oval = ([x, y, a, b, t = 0]) => Array.from({ length: 40 }, (_, i) => { const u = (i / 40) * 2 * Math.PI, p = Math.cos(u) * a, q = Math.sin(u) * b; return [x + p * Math.cos(t) - q * Math.sin(t), y + p * Math.sin(t) + q * Math.cos(t)]; });
  const line = (l, w, c) => { l.forEach(([x, y]) => fill(oval([x, y, w / 2, w / 2]), c)); for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (-(b[1] - a[1]) / d) * (w / 2), v = ((b[0] - a[0]) / d) * (w / 2); fill([[a[0] + u, a[1] + v], [b[0] + u, b[1] + v], [b[0] - u, b[1] - v], [a[0] - u, a[1] - v]], c); } };
  const soft = (l) => l.flatMap((q, i) => { const a = l[(i + l.length - 1) % l.length], b = l[(i + 1) % l.length], s = [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2], e = [(b[0] + q[0]) / 2, (b[1] + q[1]) / 2]; return Array.from({ length: 8 }, (_, k) => { const t = k / 8; return [(1 - t) ** 2 * s[0] + 2 * t * (1 - t) * q[0] + t * t * e[0], (1 - t) ** 2 * s[1] + 2 * t * (1 - t) * q[1] + t * t * e[1]]; }); });
  const words = ({ t, x, y, s, c }) => { for (const l of strokes(t, x, y, s * 0.68)) line(l, s * 0.13, c); };
  const p = plan(recipe), at = seats(p, [30, 20, width - 30, height - 40]), moods = p.straws.map((_, i) => (i === Math.floor(p.straws.length / 2) ? { puff: 1, hop: 1 } : { look: i < p.straws.length / 2 ? 1 : -1 }));
  for (const [x, y, r] of [[0.08, 0.7, 34], [0.93, 0.82, 52], [0.86, 0.6, 20], [0.05, 0.92, 22], [0.7, 0.93, 26]]) { fill(oval([x * width, y * height, r, r]), mix(recipe.background, "#ffffff", 0.12)); }
  for (const d of drawBand(p, at, moods, on(recipe.background))) { if (d.e) fill(oval(d.e), d.c); else if (d.p) fill(d.p, d.c); else if (d.b) fill(soft(d.b), d.c); else if (d.l) line(d.l, d.w, d.c); else words(d); }
  const rows = Buffer.alloc((width * 3 + 1) * height); // four dots become one, for smooth edges
  for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) for (let c = 0; c < 3; c++) { const q = (j * 2 * W + i * 2) * 3 + c; rows[j * (width * 3 + 1) + 1 + i * 3 + c] = (px[q] + px[q + 3] + px[q + W * 3] + px[q + W * 3 + 3]) >> 2; }
  const chunk = (type, body) => { const b = Buffer.concat([Buffer.from(type), body]), out = Buffer.alloc(b.length + 8); out.writeUInt32BE(body.length); b.copy(out, 4); let crc = 0xffffffff; for (const v of b) { crc ^= v; for (let k = 0; k < 8; k++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1; } out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, b.length + 4); return out; };
  const head = Buffer.alloc(13); head.writeUInt32BE(width); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", zlib.deflateSync(rows)), chunk("IEND", Buffer.alloc(0))]);
}

// Writes <name>.html, and <name>.png if a picture is wanted, once the tune can be built and played.
// Existing files are never replaced: the next tune with the same name gets a number.
export function saveTune(input, folder, { withPicture = false } = {}) {
  const recipe = parseRecipe(input), report = judge(recipe);
  if (!report.works) return report;
  fs.mkdirSync(folder, { recursive: true });
  let base = path.join(folder, fileName(recipe.name));
  for (let i = 2, first = base; fs.existsSync(`${base}.html`) || fs.existsSync(`${base}.png`); i++) base = `${first}-${i}`;
  fs.writeFileSync(`${base}.html`, tunePage(recipe), { flag: "wx" });
  if (withPicture) fs.writeFileSync(`${base}.png`, snapshot(recipe), { flag: "wx" });
  return { ...report, html: `${base}.html`, ...(withPicture && { picture: `${base}.png` }) };
}
