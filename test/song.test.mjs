import test from "node:test"; import assert from "node:assert/strict";
import { SONGS, SCALE, sung, fit, songOf, check, tapped, partners, linesOf } from "../src/core/song.js";
import { parseRecipe } from "../src/core/recipe.js"; import { plan } from "../src/core/plan.js";
const d = (o) => ({ song: "birthday", name: "", words: {}, own: null, title: "", band: [], together: false, ...o });
test("common words are cut the way people sing them", () => {
  for (const [w, n] of Object.entries({ happy: 2, birthday: 2, sorry: 2, cake: 1, better: 2, sandwich: 2, pillow: 2, puddle: 2, eleven: 3, biscuits: 2, eaten: 2, "you!": 1, smiles: 1, danced: 1, wanted: 2, little: 2, golden: 2, medal: 2, funny: 2, over: 2, ocean: 2, lonely: 2, Maya: 2, Grandpa: 2, Olivia: 4, table: 2, tomorrow: 3, beautiful: 3, banana: 3, "don't": 1, the: 1, "Ma-ri-a": 3, José: 2, "妈妈": 1, "🎂": 1 })) assert.equal(sung(w).length, n, `${w}: ${sung(w).join(" ")}`);
  assert.deepEqual(sung("Happy birthday, dear Maya,"), ["Hap-", "py", "birth-", "day,", "dear", "Ma-", "ya,"]);
});
test("a line of notes sings any number of syllables and stays exactly as long", () => { const long = (s) => s.split(" ").reduce((a, t) => a + Number(t.split(":")[1] ?? 1), 0); for (const s of Object.values(SONGS)) for (const [, notes] of s.tune) for (let n = 1; n <= 16; n++) { const f = fit(notes, n); assert.ok(Math.abs(long(f.notes) - long(notes)) < 0.05, `${notes} for ${n}: ${f.notes}`); assert.equal(f.slid.filter((x) => !x).length, n); } });
test("every song works for every kind of name", () => { for (const song of Object.keys(SONGS)) for (const name of ["", "Bo", "Maya", "Bartholomew", "Grandma Rosie", "妈妈", 'Q"_}{', "José María", "x".repeat(16)]) { const r = check(songOf(d({ song, name }))); assert.ok(r.works, `${song} for ${name}: ${JSON.stringify(r.problems)}`); assert.ok(!/undefined|\{/.test(JSON.stringify(r.recipe.tune.map((l) => l.words)))); } });
test("the ready-made words fit their tunes note for note with a name of two syllables", () => { for (const [k, s] of Object.entries(SONGS)) s.tune.forEach(([, notes], i) => { const w = sung(linesOf(d({ song: k, name: "Maya" }))[i].text).length, n = notes.split(" ").filter((t) => t[0] !== "R").length; assert.ok(Math.abs(w - n) <= 1, `${k} ${i}: ${w} syllables, ${n} notes`); }); });
test("your own words work, long or short", () => { for (const t of ["no", "", "this is a very long line about nothing at all but cheese ok", "a b c d e f g h i j k l m n o p q r s t u v w x y z a b c d"]) for (const song of Object.keys(SONGS)) assert.ok(check(songOf(d({ song, words: { 0: t, 2: t } }))).works, t); });
test("a tapped tune keeps its order and its rhythm", () => {
  const l = tapped([0, 0, 4, 4, 5, 5, 4].map((straw, i) => ({ straw, at: 3 + i * 0.52, end: 3.4 + i * 0.52 }))); assert.deepEqual(l, ["C4 C4 G4 G4 A4 A4 G4:2"]); assert.equal(tapped([]), null);
  const many = tapped(Array.from({ length: 200 }, (_, i) => ({ straw: (i * 5) % 8, at: i * 0.21, end: i * 0.21 + 0.1 }))); assert.ok(many.length <= 8); assert.ok(check(songOf(d({ own: many, name: "Bo", words: { 0: "La la la" } }))).works);
});
test("the second singer is always in tune with the first", () => { for (const song of Object.keys(SONGS)) { const p = plan(parseRecipe(songOf(d({ song })))), all = p.lines.flat(), w = partners(p); assert.ok(w.filter((i) => i >= 0).length > all.length * 0.4, song); w.forEach((i, k) => { if (i >= 0) assert.ok([3, 4, 5, 7, 8, 9, 12, 15, 16].includes(Math.abs(p.straws[i].midi - p.straws[all[k].straw].midi))); }); } });
test("singing together survives a trip through the reader, and only when it is on", () => { assert.equal(parseRecipe(songOf(d({ together: true }))).together, true); assert.ok(!("together" in parseRecipe(songOf(d())))); assert.equal(plan(parseRecipe(SCALE)).straws.length, 8); });

test("a song remembers who it is from, and a tapped tune keeps the animals that were tapped", async () => {
  const { signed, songOf, check } = await import("../src/core/song.js"); const base = { song: "birthday", name: "Maya", words: {}, own: null, title: "", band: [], together: true };
  assert.equal(signed(check(songOf({ ...base, by: " Dad " })).recipe.line), "Dad"); assert.equal(signed(check(songOf(base)).recipe.line), ""); assert.equal(signed("Nobody asked who baked it."), "");
  assert.deepEqual(songOf({ ...base, own: ["C4 E4:2 R C5 E4"] }).band, ["cow", "dog", "chick"]); assert.ok(check(songOf({ ...base, own: ["C4 E4:2 R C5 E4"] })).works);
});
