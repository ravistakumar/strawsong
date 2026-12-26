// "Write a song for somebody": ready-made tunes with new words, your own words cut into syllables, and tunes you tapped yourself.
import { parseRecipe, readNote, PLAYERS } from "./recipe.js";
import { plan } from "./plan.js";
import { judge } from "./report.js";
export const MOST = { line: 60, lines: 8, name: 16, notes: 64 };

// The tunes are all older than a hundred years, so anybody may use them. {name} is who the song is for.
export const SONGS = {
  birthday: { icon: "🎂", name: "Birthday", title: "Happy birthday, {name}", from: "Tune from 1893.", tempo: 112, background: "#5a2bd0", tune: [["Happy birthday to you,", "G3:0.75 G3:0.25 A3 G3 C4 B3:2"], ["happy birthday to you,", "G3:0.75 G3:0.25 A3 G3 D4 C4:2"], ["happy birthday, dear {name},", "G3:0.75 G3:0.25 G4 E4 C4 B3 A3:2"], ["you still smell like a shoe!", "F4:0.75 F4:0.25 E4 C4 D4 C4:2"]] },
  thanks: { icon: "💐", name: "Thank you", title: "Thank you, {name}", from: "Tune by Beethoven, 1824.", tempo: 126, background: "#0b8f6a", tune: [["Thank you, thank you, thank you, {name},", "E4 E4 F4 G4 G4 F4 E4 D4"], ["you are better than a cake.", "C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2"], ["If I had a golden medal", "E4 E4 F4 G4 G4 F4 E4 D4"], ["it would have your funny face.", "C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2"]] },
  night: { icon: "🌙", name: "Good night", title: "Good night, {name}", from: "Tune from 1761.", tempo: 96, background: "#1f3a93", tune: [["Time for bed now, little {name},", "C4 C4 G4 G4 A4 A4 G4:2"], ["no more snacks and no more games.", "F4 F4 E4 E4 D4 D4 C4:2"], ["Count the sheep and count them slow,", "G4 G4 F4 F4 E4 E4 D4:2"], ["one of them has lost a toe.", "F4 F4 E4 E4 D4 D4 C4:2"]] },
  miss: { icon: "💌", name: "I miss you", title: "Come back, {name}", from: "Tune from 1881.", tempo: 150, background: "#d4145a", tune: [["Oh {name} is over the ocean,", "G3 E4:1.5 D4:0.5 C4 D4 C4 A3 G3 E3:3"], ["my sandwich is lonely and cold.", "G3 E4:1.5 D4:0.5 C4 C4 B3 C4 D4:4"], ["Oh {name}, I look at your pillow,", "G3 E4:1.5 D4:0.5 C4 D4 C4 A3 G3 E3:3"], ["it has a small puddle of drool.", "G3 A3 D4 C4 B3 A3 B3 C4:4"]] },
  sorry: { icon: "🙈", name: "Sorry", title: "Sorry, {name}", from: "Tune from the 1700s.", tempo: 132, background: "#b8480a", tune: [["I am sorry, dear {name},", "G4:1.5 A4:0.5 G4 F4 E4 F4 G4:2"], ["sat on it, sat on it.", "D4 E4 F4:2 E4 F4 G4:2"], ["I am sorry, dear {name},", "G4:1.5 A4:0.5 G4 F4 E4 F4 G4:2"], ["that was your hat.", "D4:2 G4:2 E4 C4:3"]] },
  here: { icon: "🍪", name: "Look out", title: "Here comes {name}", from: "Tune from the 1800s.", tempo: 168, background: "#0d6fb8", tune: [["Here comes {name}!", "C4 E4 F4 G4:4 R"], ["Here comes {name}!", "C4 E4 F4 G4:4 R"], ["Hide the biscuits, here comes {name}!", "C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:4"], ["I only had eleven biscuits left", "E4 E4 D4 C4:3 C4 E4:2 G4 G4 G4 F4:4"], ["and now {name} has eaten ten.", "E4 F4 G4:2 E4:2 C4:2 D4:2 C4:4"]] },
};

// Cuts a word into the parts you sing. A good guess for English. Write "Ma-ya" to cut it yourself.
export function syllables(word) {
  if (/[^-]-[^-]/.test(word)) return word.split("-").filter(Boolean);
  const m = word.match(/^([^\p{L}]*)([\p{Script=Latin}']+)([^\p{L}]*)$/u); if (!m) return [word];
  const w = m[2], low = w.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), odd = { every: [2], something: [4], someone: [4], everybody: [2, 5, 6], everyone: [2, 5], sometimes: [4], birthday: [5], cupcake: [3], eleven: [1, 4], biscuits: [3], biscuit: [3], lonely: [4], lovely: [4], safely: [4], homework: [4], homemade: [4], grandma: [5], grandpa: [5], people: [3], forever: [3], dearest: [4], science: [3], quiet: [3], chloe: [4], zoe: [2], everything: [2, 5], chocolate: [4, 5] }[low];
  if (low.length !== w.length) return [word];
  let cuts = [];
  if (odd) cuts = odd;
  else {
    const vowel = (i) => /[aeiou]/.test(low[i]) || (low[i] === "y" && i > 0 && !(i + 1 < low.length && /[aeiou]/.test(low[i + 1]))), groups = [];
    for (let i = 0; i < low.length; i++) if (vowel(i)) { const two = low.slice(i - 1, i + 1); if (i && vowel(i - 1) && groups.length && (!/^(ia|io|eo|ua|iu)$/.test(two) || /[cst]i$/.test(low.slice(i - 2, i))) && groups.at(-1)[1] === i - 1) groups.at(-1)[1] = i; else groups.push([i, i]); }
    const last = groups.at(-1), end = low.length - 1, before = low[end - 1];
    // A silent e at the end: "cake", "smiles", "danced".
    if (groups.length > 1 && !/é.?$/i.test(w) && last[0] === last[1] && ((last[0] === end && low[end] === "e" && !(before === "l" && !vowel(end - 2))) || (last[0] === end - 1 && low[end - 1] === "e" && ((low[end] === "s" && !/(s|z|x|ch|sh|c|g)$/.test(low.slice(0, end - 1)) && !(low[end - 2] === "l" && !vowel(end - 3))) || (low[end] === "d" && !/[td]$/.test(low.slice(0, end - 1))))))) groups.pop();
    for (let g = 1; g < groups.length; g++) {
      const a = groups[g - 1][1] + 1, b = groups[g][0], n = b - a, pair = low.slice(b - 2, b); // the letters between two vowels
      if (n <= 1) cuts.push(n === 1 && low[a] === "x" ? b : a); else if (/^(ch|sh|th|ph|wh|ck|ng)$/.test(pair) && n === 2) cuts.push(/ck|ng/.test(pair) ? b : a); else if (n > 2 && /^([bcdfgpt]r|[bcfgps]l|ch|sh|th|st)$/.test(pair)) cuts.push(b - 2); else if (low.slice(b, b + 1) === "e" && low[b - 1] === "l" && groups[g][1] === end) cuts.push(b - 2 < a ? a : b - 2); else cuts.push(b - 1);
    }
  }
  const out = []; let from = 0; for (const c of cuts) if (c > from && c < w.length) { out.push(w.slice(from, c)); from = c; } out.push(w.slice(from));
  out[0] = m[1] + out[0]; out[out.length - 1] += m[3]; return out;
}
// "Happy birthday" as the tune wants it: "Hap- py birth- day".
export const sung = (text) => String(text).replace(/[_{}"\\]/g, "").split(/\s+/).filter(Boolean).flatMap((w) => { const s = syllables(w); return s.map((p, i) => (i < s.length - 1 ? `${p}-` : p)); });

const write = (n) => `${n.t}${n.beats === 1 ? "" : `:${Math.round(n.beats * 1000) / 1000}`}`;
// Makes a line of notes sing any number of syllables: long notes are cut in two, and spare ones slide on or grow together.
export function fit(notes, count) {
  const l = notes.split(" ").map((t) => ({ t: t.split(":")[0], beats: readNote(t).beats })), loud = () => l.filter((n) => n.t !== "R"), slid = new Set();
  while (loud().length < count) { const all = loud(), end = all.at(-1), n = all.reduce((a, b) => (b.beats * (b === end ? 0.45 : 1) > a.beats * (a === end ? 0.45 : 1) + 1e-6 ? b : a)); if (n.beats < 0.25) break; const i = l.indexOf(n); l.splice(i, 1, { ...n, beats: n.beats / 2 }, { ...n, beats: n.beats / 2 }); }
  while (loud().length - slid.size > count) {
    let best = null; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i]; if (a.t === "R" || b.t === "R" || slid.has(b)) continue; const same = a.t === b.t && !slid.has(a), cost = a.beats + b.beats + (same ? 0 : 3); if (!best || cost < best.cost) best = { cost, i, same }; }
    if (!best) break; if (best.same) { l[best.i - 1].beats += l[best.i].beats; l.splice(best.i, 1); } else slid.add(l[best.i]);
  }
  return { notes: l.map(write).join(" "), slid: loud().map((n) => slid.has(n)) };
}
export const named = (text, name) => text.replaceAll("{name}", name.trim() || "you");

// d: { song, name, words: the lines you changed, own: a tune you tapped, title, band, together }
export const linesOf = (d) => (d.own ? d.own.map((notes, i) => ({ text: d.words[i] ?? "", notes, usual: "" })) : SONGS[d.song].tune.map(([t, notes], i) => ({ text: d.words[i] ?? named(t, d.name), notes, usual: named(t, d.name) })));
export function songOf(d) {
  const s = SONGS[d.song], tune = linesOf(d).map((l) => { const w = sung(l.text); if (!w.length) return { words: "", notes: l.notes }; const f = fit(l.notes, w.length); let k = 0; const words = f.slid.map((on) => (on ? "_" : w[k++] ?? "_")); if (k < w.length) words[words.length - 1] += ` ${w.slice(k).join(" ")}`.replace(/ /g, "\u00a0"); return { words: words.join(" "), notes: f.notes }; });
  return { name: (d.title || (d.own ? (d.name.trim() ? `A song for ${d.name.trim()}` : "My own tune") : named(s.title, d.name).replace(/, you$/, "").replace(/ you$/, (t) => (d.song === "here" ? " somebody" : t)))).slice(0, 40), line: d.by?.trim() ? `From ${d.by.trim().slice(0, 16)}.` : "", from: d.own ? "Tune tapped by hand." : `${s.from} New words.`, tempo: d.own ? d.pace ?? 120 : s.tempo, background: d.own ? SCALE.background : s.background, band: d.band.length ? d.band : d.own ? tappers(d.own).map((x) => x.player) : [...PLAYERS], straws: d.own ? tappers(d.own).map((x) => x.color) : [], tune, ...(d.together ? { together: true } : {}) };
}
// The straws you tapped, with the same animals and colors.
const tappers = (own) => { const all = check(SCALE).plan.straws; return [...new Set(own.join(" ").split(" ").map((t) => t.split(":")[0]).filter((t) => t !== "R"))].map((t) => SCALE.tune[0].notes.split(" ").indexOf(t)).sort((a, b) => a - b).map((i) => all[i]); };
// Who a song is from, "" when nobody signed it.
export const signed = (line) => /^From (.{1,16})\.$/.exec(line ?? "")?.[1] ?? "";
export const check = (recipe) => { const r = parseRecipe(recipe), p = plan(r); return { recipe: r, plan: p, ...judge(r, p) }; };

// The straws to tap a tune on: one octave.
export const SCALE = { name: "Tap a tune", tempo: 120, background: "#0b8f6a", tune: [{ words: "", notes: "C4 D4 E4 F4 G4 A4 B4 C5" }] };
// taps: [{ straw, at, end }] in seconds. Every tap lands on the nearest half of it.
export function tapped(taps, beat = 0.5) {
  const l = taps.slice(0, MOST.notes); if (l.length < 3) return null; const names = SCALE.tune[0].notes.split(" "), at = l.map((t) => Math.round(((t.at - l[0].at) / beat) * 2) / 2); for (let i = 1; i < at.length; i++) at[i] = Math.max(at[i], at[i - 1] + 0.5);
  const lines = [[]]; l.forEach((t, i) => {
    const room = i + 1 < l.length ? at[i + 1] - at[i] : 2, held = Math.max(0.5, Math.round(((t.end - t.at) / beat) * 2) / 2), long = i + 1 < l.length ? (room <= 2 ? room : Math.min(room, Math.max(2, held), 4)) : Math.min(4, Math.max(2, held)), rest = Math.min(2, i + 1 < l.length ? room - long : 0);
    lines.at(-1).push({ t: names[t.straw], beats: long }); if (rest >= 0.5) lines.at(-1).push({ t: "R", beats: rest });
    if (i + 1 < l.length && lines.length < MOST.lines && ((long >= 2 && lines.at(-1).length >= 4) || lines.at(-1).filter((n) => n.t !== "R").length >= 9)) lines.push([]);
  });
  return lines.filter((x) => x.length).map((x) => x.map(write).join(" "));
}

// Who sings along: for every note a second straw from the same set that sounds good with it, or none.
export function partners(p) {
  const good = [4, 3, 9, 8, 7, 5, 12, 15, 16]; return p.lines.flat().map((n) => { if (n.midi === null || n.beats < 0.5) return -1; const me = p.straws[n.straw].midi; for (const g of good) for (const way of [-1, 1]) { const i = p.straws.findIndex((s) => s.midi === me + g * way); if (i >= 0) return i; } return -1; });
}
