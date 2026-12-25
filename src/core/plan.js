// Turns a tune into straws: moves it to a comfortable height, cuts each straw to length, numbers them,
// and writes the tune down as numbers.
import { airLength, hertz, noteName } from "./physics.js";
import { CANDY, PLAYERS, STRAWS, readNote } from "./recipe.js";

export const TAIL = 10; // mm at the bottom of each straw for the clay, or to fold over
export const MOST = 12;
// Length divided by inside width. The pipes of a real pan flute measure 6 to 15 (Fletcher 2005), and school
// projects play ordinary straws up to about 33. Long thin ones jump to a squeak, short fat ones only hiss.
export const EASY = [6, 26];
export const CAN = [5, 30];

export const bore = (recipe) => STRAWS[recipe.straw]?.bore ?? recipe.straw;
export const stock = (recipe) => STRAWS[recipe.straw]?.long ?? (recipe.straw < 5 ? 145 : 195);
export const spare = (wide) => Math.round(wide * 0.35 + 1); // the first cut leaves this much too long, in mm

export function readTune(recipe) {
  let at = 0;
  return recipe.tune.map((l, line) => { const words = l.words ? l.words.split(" ") : []; let w = 0; return l.notes.split(" ").map((t) => { const n = { ...readNote(t), at, line }; if (n.midi !== null) n.word = words[w++] ?? ""; if (n.word === "_") n.word = ""; at += n.beats; return n; }); });
}

// Which pieces come out of which drinking straw: longest first, each into the first straw with room.
export function share(pieces, long) {
  const out = []; [...pieces.keys()].sort((a, b) => pieces[b] - pieces[a]).forEach((i) => { let s = out.find((o) => o.left >= pieces[i]); if (!s) out.push((s = { left: long, cut: [] })); s.left -= pieces[i]; s.cut.push(i); });
  return out.map((o) => o.cut);
}

// In a plan, mm is the air inside a finished straw. cut is the whole piece to cut first: air, clay end and a bit to snip off.
// own: what the tuner learned about one person's way of blowing. fixed: keep the notes where they are.
export function plan(recipe, own = 0, fixed = null) {
  const wide = bore(recipe), long = stock(recipe), lines = readTune(recipe), all = lines.flat().filter((n) => n.midi !== null), used = new Map();
  for (const n of all) used.set(n.midi, (used.get(n.midi) ?? 0) + 1);
  const pitches = [...used.keys()].sort((a, b) => a - b), extra = spare(wide), most = Math.min(CAN[1] * wide, long - TAIL - extra), least = Math.max(25, CAN[0] * wide);
  const size = (midi) => airLength(hertz(midi), wide, recipe.room, own);
  let best = null;
  for (let shift = fixed ?? -72; shift <= (fixed ?? 84); shift++) {
    const mm = pitches.map((p) => size(p + shift)); let cost = 0, out = 0;
    mm.forEach((l, i) => { const r = l / wide, often = 1 + (used.get(pitches[i]) / all.length) * pitches.length; if (l > most) out += l - most; else if (l < least) out += least - l; cost += often * (r > 22 ? ((r - 22) / 8) ** 2 : r < 8 ? ((8 - r) / 3) ** 2 : 0); });
    if (out) cost += 1000 + out * 10; else cost += share(mm.map((l) => l + TAIL + extra), long).length * 0.25;
    cost += Math.abs(mm.reduce((a, b) => a + b, 0) / mm.length / wide - 18) * 0.2 + pitches.filter((p) => noteName(p + shift).length > 2).length * 0.05; // longer sounds warmer, and plain note names are easier to check with a tuner
    if (!best || cost < best.cost - 1e-9) best = { cost, shift, mm, fits: !out };
  }
  const straws = pitches.map((p, i) => { const midi = p + best.shift, r = best.mm[i] / wide; return { number: i + 1, midi, note: noteName(midi), hz: hertz(midi), mm: Math.round(best.mm[i] * 10) / 10, cut: Math.round(best.mm[i] + TAIL + extra), uses: used.get(p), written: noteName(p), easy: r >= EASY[0] && r <= EASY[1], color: recipe.straws.length ? recipe.straws[i % recipe.straws.length] : CANDY[i % CANDY.length], player: recipe.band.length ? recipe.band[i % recipe.band.length] : PLAYERS[pitches.length > 1 ? Math.round((i / (pitches.length - 1)) * (PLAYERS.length - 1)) : 6] }; });
  const which = new Map(pitches.map((p, i) => [p, i]));
  for (const n of all) n.straw = which.get(n.midi);
  // How many half steps apart the lowest and the highest straw can be with this width.
  let room = 0; for (let m = 36; m < 120; m++) { const l = size(m); if (l <= most && l >= least) room++; }
  return { straws, lines, beats: lines.flat().reduce((a, n) => a + n.beats, 0), shift: best.shift, fits: best.fits, reach: pitches.at(-1) - pitches[0], room: room - 1, from: best.fits ? share(straws.map((s) => s.mm + TAIL + extra), long) : [], extra, wide, long };
}

// The tune as text: a line of words with a line of numbers under it. A dash means keep blowing for another beat.
export function tab(p) {
  return p.lines.map((l) => { let a = "", b = ""; for (const n of l) { const num = n.midi === null ? "." : `${n.straw + 1}${"-".repeat(Math.max(0, Math.ceil(n.beats) - 1))}`, word = n.word ?? "", w = Math.max(num.length, word.length) + 1; a += word.padEnd(w); b += num.padEnd(w); } return `${a.trim() ? `${a.trimEnd()}\n` : ""}${b.trimEnd()}`; }).join("\n\n");
}
