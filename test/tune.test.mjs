import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { parseRecipe, readNote, RecipeError, PLAYERS } from "../src/core/recipe.js";
import { CAN, MOST, TAIL, plan, tab } from "../src/core/plan.js";
import { judge } from "../src/core/report.js";
import { PAGE, cutPage, sheets, songRows, stripSize } from "../src/core/sheets.js";
import { face } from "../src/core/band.js";
import { chatPrompt, changePrompt, fixPrompt, EXAMPLE } from "../src/core/prompt.js";

const files = fs.readdirSync(new URL("../examples/", import.meta.url)), read = (f) => JSON.parse(fs.readFileSync(new URL(`../examples/${f}`, import.meta.url), "utf8"));
const LETTERS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = (n) => LETTERS[n[0]] + (n[1] === "#" ? 1 : n[1] === "b" ? -1 : 0) + 12 * (Number(n.match(/\d/)[0]) + 1);
for (const f of files) for (const straw of ["thin", "normal", "wide"]) test(`${f} can be built from ${straw} straws, and the numbers play the same tune`, () => {
  const raw = read(f), r = parseRecipe({ ...raw, straw }), p = plan(r), j = judge(r, p); assert.deepEqual(j.problems, []); assert.ok(p.straws.length <= MOST);
  // read the printed numbers back into notes: every step between two notes must be the same as in the recipe
  const wanted = raw.tune.flatMap((l) => l.notes.split(/\s+/)).filter((n) => n[0] !== "R").map(midi), played = tab(p).split("\n").filter((l) => /^[\d.\s-]+$/.test(l) && l.trim()).flatMap((l) => l.trim().split(/\s+/)).filter((n) => n !== ".").map((n) => midi(j.straws[parseInt(n, 10) - 1].note));
  assert.equal(played.length, wanted.length); assert.deepEqual(played.map((n) => n - played[0]), wanted.map((n) => n - wanted[0]));
  assert.equal(new Set(wanted).size, p.straws.length, "one straw for each different note");
  for (const s of p.straws) assert.ok(s.mm / p.wide >= CAN[0] - 0.01 && s.mm / p.wide <= CAN[1] + 0.01);
  for (const cut of p.from) assert.ok(cut.reduce((a, i) => a + p.straws[i].mm + TAIL + p.extra, 0) <= p.long, "the pieces fit into the straw they come from");
  assert.deepEqual(p.from.flat().sort((a, b) => a - b), p.straws.map((_, i) => i));
});
test("on paper every straw has its real length", () => {
  const r = parseRecipe(read("birthday.json")), p = plan(r), svg = cutPage(p, r), tops = [...svg.matchAll(/<path d="M([\d.]+) ([\d.]+)L([\d.]+) \2" stroke="#d8154f" stroke-width="0.5"/g)].map((m) => Number(m[2])), clay = Number(svg.match(/L[\d.]+ ([\d.]+)" stroke="#1566d6" stroke-width="0.5" fill="none"\/>/)[1]);
  assert.equal(tops.length, p.straws.length); tops.forEach((t, i) => assert.ok(Math.abs(clay - t - p.straws[i].mm) < 0.02)); p.straws.forEach((s) => { assert.ok(Math.abs(s.cut - (s.mm + TAIL + p.extra)) <= 0.56); assert.ok(svg.includes(`${s.note}, cut ${s.cut} mm<`), "the number is the whole piece, clay end included"); }); assert.match(svg, /v2\.5h50v-2\.5/); assert.match(svg, new RegExp(`viewBox="0 0 ${PAGE[0]} ${PAGE[1]}" width="${PAGE[0]}mm" height="${PAGE[1]}mm"`));
});
test("the longest straws, 12 wide ones and a long song still fit the pages", () => {
  const notes = "C4 C#4 D4 Eb4 E4 F4 F#4 G4 Ab4 A4 Bb4 B4", r = parseRecipe({ straw: "wide", tune: Array(13).fill({ notes, words: Array(12).fill("squeeze").join(" ") }) }), p = plan(r); assert.ok(judge(r, p).works);
  for (const s of sheets(p, r)) for (const [, x, y] of s.replace(/<g transform[^]*?<\/g>/g, "").matchAll(/ x="(-?[\d.]+)" y="(-?[\d.]+)"/g)) assert.ok(x >= 0 && x <= PAGE[0] && y >= -1 && y <= PAGE[1], `${x} ${y}`);
  for (const row of songRows(p)) assert.ok(row.notes.at(-1).x + row.notes.at(-1).wide <= PAGE[0]);
  const s = stripSize(p); assert.ok(Math.abs(s.around - (2 * 11 * s.w + Math.PI * s.w)) < 1e-9); assert.ok(s.around / 2 + s.glue <= PAGE[0]);
});
test("too many notes, too far apart and only one note are explained", () => {
  const say = (notes, more) => judge(parseRecipe({ tune: [{ notes }], ...more })).problems.join(" ");
  assert.match(say("C4 C#4 D4 Eb4 E4 F4 F#4 G4 Ab4 A4 Bb4 B4 C5 D5 D5 C4"), /needs 14 straws.*comes up only once/); assert.match(say("C2 C4 C6 C7"), /reaches too far.*60 half steps/); assert.match(say("C4 C4 C4"), /one note/); assert.equal(say("C4 D4 E4"), "");
});
test("notes can be written in the usual ways", () => {
  assert.deepEqual([readNote("C4"), readNote("f#4:0.5"), readNote("B♭3:2"), readNote("R"), readNote("Cb4")].map((n) => [n.midi, n.beats]), [[60, 1], [66, 0.5], [58, 2], [null, 1], [59, 1]]);
  for (const bad of ["H4", "C", "C4:0", "C4:99", "4", "", "C44", "C4:x"]) assert.equal(readNote(bad), null, bad);
});
test("finds the recipe inside a chatty answer", () => {
  assert.equal(parseRecipe(`Sure! Here it is:\n\`\`\`json\n${EXAMPLE}\n\`\`\`\nEnjoy!`).name, "The Hiccup Waltz"); assert.equal(parseRecipe(EXAMPLE.replace(/"/g, (_, i) => (i % 2 ? "\u201c" : "\u201d")) + " bye").tune.length, 4);
  assert.equal(parseRecipe({ background: "#abc", tune: ["C4 D4 E4"] }).background, "#aabbcc");
});
test("reading a recipe twice changes nothing", () => { const r = parseRecipe(EXAMPLE); assert.deepEqual(parseRecipe(JSON.parse(JSON.stringify(r))), r); });
test("a line with the wrong number of syllables says which line and how many", () => assert.throws(() => parseRecipe({ tune: [{ notes: "C4 D4 E4", words: "too few" }] }), (e) => /Line 1 has 3 notes but 2 syllables/.test(e.message)));
test("mistakes are explained, never crash", () => {
  const tune = [{ notes: "C4 D4 E4" }];
  for (const bad of ["", "hello", "{", '{"tune":', null, undefined, 7, [], {}, { tune: [] }, { tune: "x" }, { tune: [null] }, { tune: [{}] }, { tune: [{ notes: "Q9" }] }, { tune: Array(17).fill(tune[0]) }, { tune, band: ["dragon"] }, { tune, band: "cow" }, { tune, straws: ["red"] }, { tune, straw: "huge" }, { tune, straw: 99 }, { tune, tempo: "fast" }]) assert.throws(() => parseRecipe(bad), (e) => e instanceof RecipeError && e.problems.length > 0 && e.problems.every((p) => typeof p === "string" && p), JSON.stringify(bad)?.slice(0, 60));
});
test("every player can be drawn in every mood", () => { for (const k of PLAYERS) for (const m of [{}, { puff: 1, red: 1 }, { glad: true }, { blink: true, look: -1 }]) for (const d of face(k, 50, 50, 20, m)) assert.ok([d.e ?? d.p ?? d.b ?? d.l].flat(2).every((v) => v === undefined || Number.isFinite(v)) && /^#[0-9a-f]{6}$/.test(d.c), k); });
test("the prompts carry the wish, the guide and the tune", () => {
  assert.match(chatPrompt("a llama"), /a llama[^]*WHICH TUNE[^]*Hiccup/); assert.match(changePrompt("faster", parseRecipe(EXAMPLE)), /faster[^]*Hiccup/); assert.match(fixPrompt(["line 2 is short"], "{ broken"), /line 2 is short[^]*\{ broken/);
});
