// The pages for the printer, as SVG in real millimetres: a cutting guide, the number strip, and the song.
import { TAIL } from "./plan.js";
import { drawBand, mix, on, seats } from "./band.js";

export const PAGE = [190, 266]; // fits both A4 and Letter
export const FOLD = 0.3; // a folded end pinches the air a little, so fold this many bores further out (an estimate)
const INK = "#1d0f33", BLUE = "#1566d6", RED = "#d8154f", r2 = (v) => Math.round(v * 100) / 100;
export const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const text = (x, y, size, t, more = "") => `<text x="${r2(x)}" y="${r2(y)}" font-size="${size}"${more ? ` ${more}` : ""}>${esc(t)}</text>`;
const line = (x1, y1, x2, y2, color = INK, w = 0.3, more = "") => `<path d="M${r2(x1)} ${r2(y1)}L${r2(x2)} ${r2(y2)}" stroke="${color}" stroke-width="${w}" fill="none"${more ? ` ${more}` : ""}/>`;
const dot = (x, y, r, color, n, size = r * 1.35) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="${color}" stroke="${INK}" stroke-width=".25"/>${text(x, y + size * 0.36, r2(size), n, `text-anchor="middle" font-weight="800" fill="${on(color)}"`)}`;
const page = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE[0]} ${PAGE[1]}" width="${PAGE[0]}mm" height="${PAGE[1]}mm" font-family="'Avenir Next','Nunito Sans','Segoe UI',system-ui,sans-serif" fill="${INK}">${body}</svg>`;
export const textWide = (t, size) => [...t].reduce((a, c) => a + (/[ilj.,'!|]/.test(c) ? 0.3 : /[mwMW@]/.test(c) ? 0.9 : /[A-Z0-9]/.test(c) ? 0.68 : 0.56), 0) * size;
// The drawing list from band.js as SVG.
const at = (l) => l.map((q) => q.map(r2).join(" "));
const picture = (list) => list.map((d) => (d.e ? `<ellipse rx="${r2(d.e[2])}" ry="${r2(d.e[3])}" transform="translate(${r2(d.e[0])} ${r2(d.e[1])}) rotate(${r2(((d.e[4] ?? 0) * 180) / Math.PI)})" fill="${d.c}"/>` : d.p ? `<path d="M${at(d.p).join("L")}z" fill="${d.c}"/>` : d.b ? `<path d="M${d.b.map((q, i) => { const a = d.b[(i + d.b.length - 1) % d.b.length], b = d.b[(i + 1) % d.b.length], m = (u, v) => `${r2((u[0] + v[0]) / 2)} ${r2((u[1] + v[1]) / 2)}`; return `${i ? "" : m(a, q)}Q${r2(q[0])} ${r2(q[1])} ${m(q, b)}`; }).join("")}z" fill="${d.c}"/>` : d.l ? `<path d="M${at(d.l).join("L")}" stroke="${d.c}" stroke-width="${r2(d.w)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` : text(d.x, d.y + d.s * 0.36, r2(d.s), d.t, `text-anchor="middle" font-weight="800" fill="${d.c}"`))).join("");
const LETTER = "ABCDEFGHIJKL";
// Three small pictures: how to close a straw with clay, how to fold it, and how to blow. They go on page 1 if the straws leave room.
const showsHow = (p) => 241 - p.straws[0].cut - 1 > 48 + 38;
function how(y) {
  const straw = (x, a, b, w = 6) => `<rect x="${x - w / 2}" y="${a}" width="${w}" height="${b - a}" fill="#ffd21f" stroke="${INK}" stroke-width=".3"/>`, arrow = (d, tip) => `<path d="${d}" stroke="${BLUE}" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="${tip}" fill="${BLUE}"/>`, clay = "#b9a6d8";
  const cell = (x, body, words) => `<g transform="translate(${x} ${y})"><rect width="60" height="36" rx="4" fill="#f6f1fc"/>${body}${text(30, 33, 3.5, words, 'text-anchor="middle" font-weight="700"')}</g>`;
  const plug = `<ellipse cx="18" cy="23" rx="11" ry="3.4" fill="${clay}" stroke="${INK}" stroke-width=".3"/>${straw(18, 4, 23)}${arrow("M26 7v7", "M24 13.5h4l-2 3.4z")}${straw(44, 4, 25)}<rect x="41" y="17" width="6" height="8" fill="${clay}" stroke="${INK}" stroke-width=".3"/>${line(38.5, 17, 49.5, 17, BLUE, 0.6)}`;
  const fold = `${straw(18, 4, 25)}${line(14, 18, 22, 18, BLUE, 0.7, 'stroke-dasharray=".1 1.2" stroke-linecap="round"')}${arrow("M22 24q7 -1 6 -8", "M26 16.5h4l-2 -3.4z")}${straw(44, 4, 20)}<rect x="47" y="12" width="3" height="8" rx="1" fill="#ffe98a" stroke="${INK}" stroke-width=".3"/><rect x="39.5" y="12.5" width="12" height="4" fill="#ff8fc4" opacity=".85"/>`;
  // a face from the side: the straw stands under the lower lip and the air goes across its top
  const blow = `<path d="M8 3C17 1 24 3 25 9l3.2 4.2c.5 1-.4 1.500-1.700 1.600l.2 1.200c2 .2 2.600 1.300 1.500 2.100c1.500.500 1.500 2.100-.2 2.500c.2 3-1.700 4.700-5.700 4.400l-2 3H8z" fill="#ffc9a3" stroke="${INK}" stroke-width=".3"/><circle cx="21" cy="10" r=".9" fill="${INK}"/><path d="M28.200 18.100h-3" stroke="${INK}" stroke-width=".4"/>${straw(32, 20, 29)}${arrow("M30 18q5 0 8 3", "M37 22.500l3.400 .800l-1 -3.400z")}`;
  return cell(0, plug, "Clay: push through, twist") + cell(65, fold, "No clay: fold and tape") + cell(130, blow, "Blow across the top");
}

// Page 1. Every straw stands on the same line, so only the top has to be cut.
export function cutPage(p, recipe) {
  const n = p.straws.length, outside = p.wide + 0.5, pitch = Math.min((PAGE[0] - 6) / n, outside + 14), x0 = PAGE[0] / 2 - (pitch * (n - 1)) / 2, foot = 241, clay = foot - TAIL, fold = clay + p.wide * FOLD, many = p.from.length, shared = p.from.some((s) => s.length > 1), out = [];
  out.push(text(0, 9, 9, "Cut your straws", 'font-weight="800"'), text(PAGE[0], 8, 4.2, recipe.name, 'text-anchor="end" font-weight="700"'));
  const steps = [
    ["", `You need ${many} drinking straws, ${r2(p.long / 10)} cm long without the bend${shared ? ` (or ${n} of ${(p.straws[0].cut / 10).toFixed(1)} cm)` : ""}, scissors, clay, tape and glue.`, "", RED, ""],
    ["1.", "Lay a straw on its shape, one end on the bottom line. Cut it at the", "red dashes", RED, "."],
    ["2.", "Roll clay flat, 1 cm thick. Push the bottom end through it and twist, so clay fills it up to the", "blue line", BLUE, "."],
    ["", "No clay? Fold the end over at the", "blue dots", BLUE, " and tape it tight. No air may get out."],
    ["3.", "Rest the top on your lower lip and blow across it, like a bottle. Snip slivers off the top", "", RED, ""],
    ["", "until it sings the right note. That should be close to the", "red line", RED, ". The strawsong page can listen."],
  ];
  steps.forEach(([k, a, b, c, d], i) => out.push(`<text y="${16.5 + i * 5.1}" font-size="3.85"><tspan x="0" font-weight="800">${k}</tspan><tspan x="${i ? 5.5 : 0}">${a} </tspan><tspan font-weight="800" fill="${c}">${b}</tspan><tspan>${d}</tspan></text>`));
  const from = []; p.from.forEach((s, k) => s.forEach((i) => (from[i] = LETTER[k])));
  p.straws.forEach((s, i) => {
    const x = x0 + i * pitch, a = x - outside / 2, b = x + outside / 2, top = clay - s.mm, first = top - p.extra, tint = mix(s.color, "#ffffff", 0.72);
    out.push(`<rect x="${r2(a)}" y="${r2(top)}" width="${r2(outside)}" height="${r2(foot - top)}" fill="${tint}"/>`, `<rect x="${r2(a)}" y="${clay}" width="${r2(outside)}" height="${TAIL}" fill="${mix(s.color, INK, 0.25)}" opacity=".45"/>`);
    out.push(`<path d="M${r2(a)} ${r2(first)}V${foot}M${r2(b)} ${r2(first)}V${foot}" stroke="${INK}" stroke-width=".25" fill="none"/>`);
    out.push(line(a - 2, first, b + 2, first, RED, 0.45, 'stroke-dasharray="1.2 .8"'), line(a - 2, top, b + 2, top, RED, 0.5), line(a - 1.5, clay, b + 1.5, clay, BLUE, 0.5), line(a - 1.5, fold, b + 1.5, fold, BLUE, 0.5, 'stroke-dasharray=".1 1" stroke-linecap="round"'));
    const size = Math.min(4, outside * 0.62); out.push(`<text transform="translate(${r2(x + size * 0.35)} ${r2(clay - 4)}) rotate(-90)" font-size="${r2(size)}" font-weight="700">${s.note}, cut ${s.cut} mm</text>`);
    out.push(dot(x, foot + 5.5, 3.6, s.color, s.number), text(x, foot + 13, 3, shared && from[i] ? `straw ${from[i]}` : "", 'text-anchor="middle"'));
  });
  out.push(line(Math.max(0, x0 - pitch / 2), foot, Math.min(PAGE[0], x0 + pitch * (n - 0.5)), foot, INK, 0.5));
  // the band, if there is an empty corner for it
  const half = Math.ceil(n / 2), roomy = showsHow(p); if (roomy) out.push(how(48));
  const box = [x0 + half * pitch - pitch / 2, roomy ? 86 : 47, PAGE[0], clay - p.straws[half].mm - p.extra - 8]; if (box[3] - box[1] > 52 && box[2] - box[0] > 50) out.push(`<g transform="scale(.2)">${picture(drawBand(p, seats(p, box.map((v) => v * 5)), p.straws.map((_, i) => (i === half ? { puff: 1, hop: 1 } : { look: i < half ? 1 : -1 })), false))}</g>`);
  const y = 264; out.push(`<path d="M0 ${y - 2.5}v2.5h50v-2.5" stroke="${INK}" stroke-width=".4" fill="none"/>`, text(53, y - 3.4, 3.4, "This line must be 5 cm long. If not, print again at 100%."), text(53, y + 0.6, 3.4, shared ? "Pieces marked with the same straw letter are cut from the same drinking straw." : "The number in each straw is the whole piece, from the bottom line to the red dashes."));
  return page(out.join(""));
}

// The strip goes once around all the straws, lying side by side.
export function stripSize(p) { const w = p.wide + 0.6, n = p.straws.length, around = 2 * w * (n - 1) + Math.PI * w, glue = 10; return { w, front: w * n, around, glue, parts: around + glue <= PAGE[0] ? 1 : 2 }; }
function strip(p, y) {
  const { w, front, around, glue, parts } = stripSize(p), n = p.straws.length, high = 20, out = [], half = around / 2;
  // seen from the front the numbers sit above their straws; the rest goes around the back
  const piece = (x, y, long, front_, last) => {
    out.push(`<rect x="${r2(x)}" y="${y}" width="${r2(long + glue)}" height="${high}" fill="#fff" stroke="${INK}" stroke-width=".3"/>`, `<rect x="${r2(x + long)}" y="${y}" width="${glue}" height="${high}" fill="#e4dcef"/>`, text(x + long + glue / 2, y + high / 2 + 1, 2.8, last, 'text-anchor="middle"'));
    for (let k = 0, m = Math.floor(long / 5), d = long / m; k < m; k++) for (const [top, way] of [[y + 0.4, 1], [y + high - 0.4, -1]]) out.push(`<path d="M${r2(x + k * d)} ${top}h${r2(d)}l${r2(-d / 2)} ${2.6 * way}z" fill="${p.straws[k % n].color === "#ffffff" ? "#d9cdf0" : p.straws[k % n].color}"/>`);
    if (front_) p.straws.forEach((s, i) => { const r = Math.min(4.6, w * 0.46), up = w < 8 && n > 1 ? (i % 2 ? 2.4 : -2.4) : 0, big = up ? 3.4 : r; out.push(dot(x + long / 2 - front / 2 + (i + 0.5) * w, y + high / 2 + up, up ? Math.min(3.2, w * 0.62) : big, s.color, s.number, up ? 4 : big * 1.3)); });
  };
  if (parts === 1) piece((PAGE[0] - around - glue) / 2, y, around, true, "glue"); else { piece((PAGE[0] - half - glue) / 2, y, half, true, "glue"); piece((PAGE[0] - half - glue) / 2, y + high + 4, half, false, "glue"); }
  return { svg: out.join(""), end: y + high + (parts - 1) * (high + 4) };
}

// The song as rows of notes: { x, wide, hold, n, word }. A line that doesn't fit is wrapped.
export function songRows(p, across = PAGE[0]) {
  const size = 4.3, rows = [], shortest = Math.max(0.5, Math.min(...p.lines.flat().map((n) => n.beats)));
  for (const l of p.lines) {
    const per = Math.min(9, 6.5 / shortest); let row = [], x = 0, first = true;
    for (const n of l) { const word = n.word ?? "", wide = Math.max(8.2, textWide(word, size) + 1.8, Math.min(26, n.beats * per)); if (x + wide > across && row.length) { rows.push({ notes: row, first }); row = []; x = 0; first = false; } row.push({ x, wide, word, straw: n.straw, beats: n.beats, rest: n.midi === null }); x += wide; }
    if (row.length) rows.push({ notes: row, first });
  }
  return rows;
}
export function songPages(p, recipe) {
  const pages = [], s = strip(p, 21); let out = [text(0, 9, 9, "Tie them together", 'font-weight="800"'), text(0, 16.5, 3.85, "Tune first. Tape the straws side by side, tops level, 1 on the left. " + (stripSize(p).parts > 1 ? "Glue both strips into a loop around them." : "Glue the strip around them.")), s.svg];
  let y = s.end + 9; if (!showsHow(p)) { out.push(how(s.end + 5)); y += 40; }
  const tips = [["Too low?", "Cut a sliver off the top, or push the clay further up from below with a pencil."], ["Too high?", "Push the clay down from the top with a stick. A folded straw can't grow: cut a new, longer one."], ["Only a hiss?", "Move the straw a little up or down on your lip, and make your lips very small."], ["A squeak?", "You blow too hard. Low notes want slow, warm air. Feeling dizzy? Take a break."], ["With kids?", "Scissors are sharp and short bits of straw are easy to swallow. Keep both away from small ones."]];
  tips.forEach(([a, b], i) => out.push(text(0, y + i * 5.2, 3.7, a, `font-weight="800" fill="${RED}"`), text(25, y + i * 5.2, 3.7, b)));
  y += 5.2 * 5 + 7;
  const title = () => { out.push(text(0, y + 3, 8, recipe.name, 'font-weight="800"')); y += 9.5; if (recipe.from) { out.push(text(0, y, 3.4, recipe.from)); y += 2; } y += 4; };
  title();
  // A short song is printed bigger, so it can be read from a music stand.
  const rows = songRows(p), HIGH = 16.2, widest = Math.max(...rows.map((r) => r.notes.at(-1).x + r.notes.at(-1).wide)), k = Math.max(1, Math.min(1.7, PAGE[0] / widest, (PAGE[1] - 8 - y) / (rows.length * HIGH)));
  for (const row of rows) {
    if (y + 15 * k > PAGE[1] - 5) { pages.push(page(out.join(""))); out = []; y = 5; title(); }
    out.push(`<g transform="translate(0 ${r2(y)}) scale(${r2(k)})">`);
    for (const n of row.notes) {
      const x = n.x + 3.6; if (n.word) out.push(text(n.x, 3, 4.3, n.word)); if (n.rest) { out.push(text(x, 10.4, 3.2, "rest", 'text-anchor="middle" fill="#6b5d80"')); continue; }
      const st = p.straws[n.straw]; if (n.beats > 1) out.push(line(x, 9.3, n.x + n.wide - 1.6, 9.3, st.color === "#ffffff" ? "#b9aacb" : st.color, 1.6, 'stroke-linecap="round"')); out.push(dot(x, 9.3, 3.5, st.color, st.number, 4.5));
    }
    out.push("</g>"); y += HIGH * k;
  }
  out.push(text(0, Math.min(y + 3, PAGE[1] - 1), 3.4, "The number is the straw. A long tail means: keep blowing. Made with strawsong.")); pages.push(page(out.join("")));
  return pages;
}
export const sheets = (p, recipe) => [cutPage(p, recipe), ...songPages(p, recipe)];
