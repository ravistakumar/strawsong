// "Write a song": who it is for, which tune, your own words, who is in the band, or a tune you tap yourself. Every change is heard at once.
import { SONGS, SCALE, MOST, songOf, linesOf, check, tapped } from "../core/song.js";
import { PLAYERS } from "../core/recipe.js";
const HINT = { song: "Pick a song.", words: "Any words fit.", band: "Who plays?", tap: "Tap a tune." }, TABS = { song: ["🎤", "Song"], words: ["💬", "Words"], band: ["🐮", "Band"], tap: ["👆", "Tap it"] };
const LOOKS = { cow: "🐮", bear: "🐻", pig: "🐷", dog: "🐶", octopus: "🐙", toast: "🍞", cat: "🐱", rabbit: "🐰", frog: "🐸", chick: "🐥" };
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; }, press = (b, label, on) => { b.setAttribute("aria-label", label); b.title = label; b.setAttribute("aria-pressed", String(on)); return b; };

// "show" puts a recipe on the stage. "sing" plays it, or only one line of it. "hush" stops. "tick" starts and stops the clicking beat.
export function writingRoom({ box, show, sing, hush, tick, say, hint, time }) {
  const blank = () => ({ song: "birthday", name: "", words: {}, own: null, title: "", band: [], together: true, by: "" }); let d = blank(), tab = "song", at = 0, taps = null, later, open = false;
  const put = () => { const r = check(songOf(d)); if (!r.works) return false; show(r.recipe); return true; };
  const called = () => Math.max(0, SONGS[d.song].tune.findIndex(([t]) => t.includes("{name}"))), heading = () => hint(tab === "song" && d.name && !d.own ? songOf(d).name : HINT[tab]); // the first line with the name in it
  function change(next, line) { const was = d; d = { ...d, ...next }; let ok = false; try { ok = put(); } catch { /* it stays as it was */ } if (!ok) { d = was; put(); say("That doesn't fit the straws. Try something shorter."); return false; } heading(); if (line !== null) sing(line); return true; }
  const typed = (f) => { clearTimeout(later); if (!open || f.value.trim() === f.kept) return; f.kept = f.value.trim(); f.set(f.kept); };
  function field(label, value, most, hold, set) { const f = el("input", { type: "text", maxLength: most, value, placeholder: hold, autocomplete: "off", enterKeyHint: "done", kept: value.trim(), set }); f.setAttribute("aria-label", label); f.onkeydown = (e) => { if (e.key === "Enter") f.blur(); }; f.oninput = () => { clearTimeout(later); later = setTimeout(() => typed(f), 900); }; f.onchange = () => typed(f); return f; }
  const settle = () => { for (const f of [...box.querySelectorAll("input")]) if (f.set) typed(f); };
  const pick = (icon, name, on, act) => { const b = press(el("button", { className: "pick" }, el("span", { textContent: icon }), el("small", { textContent: name })), name, on); b.onclick = act; return b; };
  const rows = {
    song: () => [el("div", { className: "row who" }, el("label", {}, "For", field("Who is it for?", d.name, MOST.name, "Maya", (v) => change({ name: v }, d.own ? null : called()))), el("label", {}, "from", field("Who is it from?", d.by, MOST.name, "you", (v) => { d = { ...d, by: v }; }))), el("div", { className: "row pics" }, ...Object.entries(SONGS).map(([k, s]) => pick(s.icon, s.name, !d.own && d.song === k, () => { settle(); if (change({ song: k, own: null, words: {}, title: "" }, undefined)) { at = 0; draw(); } })))],
    words: () => { const all = linesOf(d); at = Math.min(at, all.length - 1); const steps = el("div", { className: "row steps" }, el("b", { textContent: "Line" }), ...all.map((l, i) => { const b = press(el("button", { textContent: String(i + 1) }), `Line ${i + 1}: ${l.text || "no words yet"}`, i === at); b.onclick = () => { settle(); at = i; draw(); sing(i); }; return b; }));
      return [...(all.length > 1 ? [steps] : []), field(`Line ${at + 1}`, all[at].text, MOST.line, "la la la", (v) => { const i = at; change({ words: { ...d.words, [i]: v || (d.own ? "" : undefined) } }, i); if (!v && !d.own) draw(); }), el("p", { className: "tip", textContent: d.own ? "Words for the tune you tapped." : "Short or long, the tune makes room." })]; },
    band: () => { const all = !d.band.length; return [el("div", { className: "row pics animals" }, ...PLAYERS.map((p) => pick(LOOKS[p], p, all || d.band.includes(p), () => { const now = all ? [p] : d.band.includes(p) ? d.band.filter((x) => x !== p) : [...d.band, p]; if (change({ band: now.length === PLAYERS.length ? [] : now }, 0)) draw(); }))), el("div", { className: "row two" }, press(el("button", { textContent: "One at a time", onclick: () => { if (change({ together: false }, 0)) draw(); } }), "One at a time", !d.together), press(el("button", { textContent: "Two together", onclick: () => { if (change({ together: true }, 0)) draw(); } }), "Two together", d.together))]; },
    tap: () => { const n = taps?.length ?? 0, dots = el("div", { className: "dots" }, ...(taps ?? []).slice(-24).map((t) => { const i = el("i"); i.style.setProperty("--up", t.straw); return i; })); dots.setAttribute("aria-hidden", "true"); return [n ? dots : el("p", { className: "tip big", textContent: `Tap the animals up there${matchMedia("(pointer: fine)").matches ? ", or press 1 to 8" : ""}. The beat starts with your first tap.` }), el("div", { className: "row two" }, el("button", { textContent: "Start over", disabled: !n, onclick: () => { tick(false); taps = []; hush(); draw(); } }), el("button", { className: "strong", textContent: "Play my tune", disabled: n < 3, onclick: keepTune }))]; },
  };
  function keepTune() { tick(false); const own = tapped(taps); if (!own) return; taps = null; at = 0; tab = "words"; if (change({ own, words: {}, title: "", band: [] }, undefined)) draw(); }
  function draw() {
    heading(); const tabs = el("div", { className: "tabs" }); tabs.setAttribute("role", "tablist");
    for (const [k, [icon, name]] of Object.entries(TABS)) { const b = el("button", {}, el("span", { textContent: icon }), name); b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(tab === k)); b.onclick = () => go(k); tabs.append(b); }
    box.replaceChildren(tabs, el("div", { className: `tray ${tab}` }, ...rows[tab]())); document.body.classList.toggle("tapping", tab === "tap");
  }
  function go(k) { settle(); if (k === tab) return; if (tab === "tap") { tick(false); taps = null; put(); } tab = k; if (k === "tap") { hush(); taps = []; show(check(SCALE).recipe); } draw(); }
  return {
    get tapping() { return open && tab === "tap"; },
    // A tap on the stage: down with the straw, up without one.
    tap(key, straw) { if (!taps) return; if (straw === undefined) { const t = taps.findLast((x) => x.key === key && !x.up); if (t) { t.up = true; t.end = time(); } return; } if (taps.length >= MOST.notes) { say("That is a long tune already. Play it."); return; } if (!taps.length) tick(true); const now = time(); taps.push({ key, straw, at: now, end: now + 0.4 }); draw(); },
    start(old) { d = old ? structuredClone(old) : blank(); tab = old ? "words" : "song"; at = 0; taps = null; open = true; box.hidden = false; put(); draw(); },
    done() { if (tab === "tap") { if (taps?.length >= 3) keepTune(); else { tick(false); taps = null; put(); } } settle(); open = false; box.hidden = true; document.body.classList.remove("tapping"); return { recipe: check(songOf(d)).recipe, song: structuredClone(d), label: d.name.trim() || SONGS[d.song].name }; },
    leave() { tick(false); clearTimeout(later); open = false; taps = null; box.hidden = true; document.body.classList.remove("tapping"); },
  };
}
