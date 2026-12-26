// Reads what a chatbot wrote and turns it into a clean tune, or a list of things to fix.
import { newest } from "./find.js";
export class RecipeError extends Error { constructor(problems) { super(problems.join("\n")); this.problems = problems; } }
export const PLAYERS = ["cow", "bear", "pig", "dog", "octopus", "toast", "cat", "rabbit", "frog", "chick"];
export const STRAWS = { thin: { bore: 4, long: 145 }, normal: { bore: 5.5, long: 195 }, wide: { bore: 10, long: 195 } };
export const CANDY = ["#ff3d7f", "#ff8a1f", "#ffd21f", "#7bd83a", "#19c8b9", "#38b0ff", "#a98bff", "#ff8fdc"];
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

const FIELDS = ["name", "line", "from", "tempo", "background", "band", "straws", "tune"]; // the names on the outside of a recipe
function readJson(input) {
  if (input && typeof input === "object") return input;
  const text = String(input ?? "");
  if (text.length > 100000) throw new RecipeError(["That is far too long to be a tune."]);
  const { recipe, cut } = newest(text, FIELDS), tries = cut ? [] : [text, recipe ?? ""];
  for (const t of tries) for (const fix of [(x) => x, (x) => x.replace(/[\u201c\u201d]/g, '"').replace(/,(\s*[}\]])/g, "$1")]) {
    try { const v = JSON.parse(fix(t.trim())); if (v && typeof v === "object") return v; } catch { /* try the next one */ }
  }
  throw new RecipeError([cut || /\{\s*["\u201c\u201d]/.test(text) ? "The answer is cut off or has a typing mistake in it. Ask your AI to send the whole recipe again as one JSON code block." : "There is no tune in this text. If your AI asked you something, answer it there first. Then copy its whole answer, with the part between { and }."]);
}
const clean = (v, max) => (typeof v === "string" || typeof v === "number" ? String(v).replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");

// "F#4:1.5" is F sharp in octave 4 for one and a half beats. "R" is a rest.
export function readNote(word) {
  const m = String(word).replace(/♯/g, "#").replace(/♭/g, "b").match(/^(?:([A-Ga-g])(#|b)?(-?\d)|([Rr]))(?::(\d*\.?\d+))?$/);
  if (!m) return null;
  const beats = m[5] === undefined ? 1 : Number(m[5]);
  if (!(beats >= 0.1 && beats <= 16)) return null;
  return { midi: m[4] ? null : STEP[m[1].toUpperCase()] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (Number(m[3]) + 1), beats };
}

export function parseRecipe(input) {
  const raw = readJson(input), problems = [];
  const num = (v, what, min, max, usual) => { if (v === undefined || v === null) return usual; const n = Number(v); if (!Number.isFinite(n) || typeof v === "object") { problems.push(`${what} should be a number.`); return usual; } return Math.round(Math.min(max, Math.max(min, n)) * 100) / 100; };
  const color = (v, what, usual) => { if (v === undefined || v === null) return usual; const t = clean(v, 20).toLowerCase(); if (/^#[0-9a-f]{6}$/.test(t)) return t; if (/^#[0-9a-f]{3}$/.test(t)) return `#${[...t.slice(1)].map((c) => c + c).join("")}`; problems.push(`${what} should look like "#ff3d7f".`); return usual; };
  const many = (key, most) => { const l = raw[key] ?? []; if (!Array.isArray(l)) { problems.push(`"${key}" should be a list.`); return []; } return l.slice(0, most); };
  const recipe = { name: clean(raw.name, 40) || "A tune with no name", line: clean(raw.line, 120), from: clean(raw.from, 100), tempo: num(raw.tempo, '"tempo"', 40, 220, 100), background: color(raw.background, '"background"', "#5a2bd0") };
  const straw = raw.straw ?? "normal", size = clean(straw, 12).toLowerCase();
  if (Object.hasOwn(STRAWS, size)) recipe.straw = size;
  else if (Number(straw) >= 3 && Number(straw) <= 13) recipe.straw = Math.round(Number(straw) * 10) / 10;
  else { problems.push('"straw" should be "thin", "normal", "wide", or the inside width in mm, from 3 to 13.'); recipe.straw = "normal"; }
  recipe.room = num(raw.room, '"room"', 5, 40, 21);
  recipe.straws = many("straws", 12).map((c, i) => color(c, `Color ${i + 1} in "straws"`, CANDY[i % CANDY.length]));
  recipe.band = many("band", 12).map((p) => { const t = clean(p, 20).toLowerCase(); if (!PLAYERS.includes(t)) problems.push(`"${t || "?"}" can't join the band. Choose from: ${PLAYERS.join(", ")}.`); return t; });
  if (raw.together === true) recipe.together = true; // a second straw sings along
  recipe.tune = [];
  const lines = raw.tune ?? raw.lines; let count = 0;
  if (!Array.isArray(lines) || !lines.length) problems.push('The recipe needs a "tune", for example "tune": [{ "words": "Twin- kle star", "notes": "C4 C4 G4:2" }].');
  else {
    if (lines.length > 16) problems.push(`The tune has ${lines.length} lines. Keep it to 16 or fewer.`);
    lines.slice(0, 16).forEach((l, i) => {
      const where = `Line ${i + 1}`, given = typeof l === "string" ? l : l?.notes;
      const list = Array.isArray(given) ? given.map((n) => clean(n, 20)) : clean(given, 2000).replace(/\|/g, " ").split(/[\s,]+/).filter(Boolean);
      if (!list.length) { problems.push(`${where} has no "notes". Write them like "C4 D4:2 R E4:0.5".`); return; }
      const notes = list.map(readNote), bad = list.filter((_, k) => !notes[k]);
      if (bad.length) { problems.push(`${where}: can't read ${bad.slice(0, 4).map((b) => `"${b}"`).join(", ")}. A note looks like C4, F#4:0.5 or Bb3:2 (letter, octave, beats), and a rest like R:1.`); return; }
      const sung = notes.filter((n) => n.midi !== null).length; count += sung;
      const words = clean(Array.isArray(l?.words) ? l.words.join(" ") : l?.words, 1000).split(" ").filter(Boolean);
      if (words.length && words.length !== sung) problems.push(`${where} has ${sung} note${sung === 1 ? "" : "s"} but ${words.length} syllable${words.length === 1 ? "" : "s"}: "${words.join(" ").slice(0, 90)}". Every note needs exactly one syllable. Split words like "hap- py", and write _ for a note without a new syllable.`);
      recipe.tune.push({ words: words.join(" "), notes: notes.map((n) => `${n.midi === null ? "R" : spell(n.midi)}${n.beats === 1 ? "" : `:${n.beats}`}`).join(" ") });
    });
    if (count > 160) problems.push(`The tune has ${count} notes. Keep it to 160 or fewer, one verse is enough.`);
    if (!problems.length && count < 3) problems.push("That is hardly a tune. Write at least 3 notes.");
  }
  if (problems.length) throw new RecipeError(problems);
  return recipe;
}
const spell = (midi) => `${["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"][((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
