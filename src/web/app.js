import { parseRecipe, RecipeError } from "../core/recipe.js";
import { bore, plan } from "../core/plan.js";
import { judge } from "../core/report.js";
import { sheets } from "../core/sheets.js";
import { advise, learnBlow, pitch } from "../core/listen.js";
import { cents } from "../core/physics.js";
import { mix, on } from "../core/band.js";
import { chatPrompt, changePrompt, fixPrompt } from "../core/prompt.js";
import { FONT, Stage } from "./scene.js";
import { beat, clock, isMuted, mute, note, ready, shake, tape, wake } from "./sound.js";
import { copyNow, send, shelfOf, chatTrip } from "./trip.js";
import { partners, signed } from "../core/song.js";
import { writingRoom } from "./bench.js";
import { EXAMPLES } from "./examples.js";

const $ = (id) => document.getElementById(id), canvas = $("stage"), brush = canvas.getContext("2d"), online = location.protocol.startsWith("http"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const stage = new Stage(calm);
let current = null, made = null, notes = [], problems = [], failed = null, link = "", film = null, show = null, own = 0, chosen = {}, follow = 0, cheer = 0, making = false, gift = false, guest = false, was = null, clicks = null, played = false;
const pressed = new Map(); // what is held down: a finger or a key, and the straw it blows

function toast(message) { $("toast").textContent = message; $("toast").classList.add("on"); clearTimeout(toast.timer); toast.timer = setTimeout(() => $("toast").classList.remove("on"), 3200); }
const copy = async (value, done) => toast((await copyNow(value)) ? done : "Your browser didn't allow copying."), kept = shelfOf("strawsong");
function trouble(title, list, { fixable = true } = {}) { const again = /^That isn/.test(title); if (again) list = ["This looks like ordinary chat. If your AI asked you something, answer it there first. Then copy its whole answer and paste it here. If it only chatted, send my request again."]; $("fix").textContent = again ? "Copy my request again" : "Copy a fix request for my AI"; $("fix").dataset.again = again ? "1" : "";
  problems = list; $("fix").hidden = !fixable; $("trouble").hidden = !list.length; $("trouble").querySelector("h3").textContent = title;
  $("trouble").querySelector("ul").replaceChildren(...list.map((p) => Object.assign(document.createElement("li"), { textContent: p })));
}

// Playing the whole tune.
const spb = (recipe) => 60 / recipe.tempo;
function perform(list, pace, wait = 0.12) {
  wake(); for (const n of list) if (n.midi !== null) ready(made.straws[n.straw].hz, Math.max(0.12, n.beats * pace * 0.97));
  const t0 = clock() + wait, off = [], long = list.at(-1).at + list.at(-1).beats - list[0].at, first = list[0].at;
  for (const n of list) if (n.midi !== null) for (const [i, loud] of [[n.straw, n.pal >= 0 ? 0.33 : 0.36], [n.pal, 0.17]]) if (i >= 0) off.push(note(made.straws[i].hz, Math.max(0.12, n.beats * pace * 0.97), wait + (n.at - first) * pace, loud));
  for (let b = 0; b < long; b++) { off.push(beat(wait + b * pace, b % 4 === 0)); if (b + 0.5 < long) off.push(shake(wait + (b + 0.5) * pace)); off.push(shake(wait + b * pace, 0.05)); }
  return { t0, pace, list, long: long * pace, first, stop: () => off.forEach((f) => f()) };
}
function moment(s) { // where in the tune we are
  const b = (clock() - s.t0) / s.pace + s.first; let at = null; for (const n of s.list) if (n.midi !== null && n.at <= b + 1e-6) at = n; const sounding = at && b < at.at + Math.max(0.2, at.beats * 0.94);
  return { at: at ? notes.indexOf(at) : notes.indexOf(s.list.find((n) => n.midi !== null)), blowing: new Set(sounding ? [at.straw, ...(at.pal >= 0 ? [at.pal] : [])] : []), phase: at ? Math.min(1, (b - at.at) / Math.min(1, at.beats)) : 0, over: b > s.first + s.long / s.pace + 0.2 };
}
function halt() { if (!show) return; show.stop(); show = null; follow = 0; label(); }
function label() { $("go").textContent = gift ? "Play my song" : show ? "Stop" : played ? "Play it again" : "Play the tune"; document.body.classList.toggle("singing", !!show); }
$("go").onclick = () => { if (film || !made) return; if (show) { halt(); return; } if (gift) { gift = false; document.body.classList.remove("gift"); $("gifted").hidden = true; } sing(); };
function sing(line) { document.body.classList.remove("ended"); halt(); release(); cheer = 0; played = true; show = perform(line === undefined ? made.lines.flat() : made.lines[line], spb(current)); label(); }

// Playing by hand. If the right straws are played in order, the words follow along.
function press(key, i) {
  if (film || i < 0 || i >= (made?.straws.length ?? 0)) return; if (gift) { $("go").onclick(); return; } if (show) halt(); const old = pressed.get(key); if (old?.i === i) return; old?.stop(); cheer = 0;
  pressed.set(key, { i, stop: note(made.straws[i].hz, 4.2) });
  if (writer.tapping) { writer.tap(key, i); return; }
  if (notes[follow]?.straw === i) { follow++; if (follow === notes.length) { cheer = 2.4; follow = 0; toast("You played the whole tune!"); } }
}
function release(key) { if (key === undefined) { for (const p of pressed.values()) p.stop(); pressed.clear(); } else { if (pressed.has(key) && writer.tapping) writer.tap(key); pressed.get(key)?.stop(); pressed.delete(key); } }
const spot = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
canvas.addEventListener("pointerdown", (e) => { const i = stage.hit(...spot(e)); if (i < 0) return; if (e.pointerType !== "touch") canvas.setPointerCapture(e.pointerId); press(e.pointerId, i); });
canvas.addEventListener("pointermove", (e) => { const q = spot(e); stage.eye = q; const i = stage.hit(...q); if (pressed.has(e.pointerId)) { if (i >= 0) press(e.pointerId, i); } else canvas.style.cursor = i >= 0 ? "pointer" : ""; });
canvas.addEventListener("pointerleave", () => { stage.eye = null; });
for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) addEventListener(t, (e) => release(e.pointerId), true);
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
const KEYS = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0", "Minus", "Equal"], typingIn = (e) => /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== "radio";
addEventListener("keydown", (e) => { const i = KEYS.indexOf(e.code); if (i < 0 || e.repeat || e.metaKey || e.ctrlKey || e.altKey || typingIn(e) || $("tuner").open) return; e.preventDefault(); press(e.code, i); });
addEventListener("keyup", (e) => release(e.code)); addEventListener("blur", () => release());

// Writing a song by hand. A friend's visit shows the band, one name and one button.
const songs = () => { const n = $("shelf").querySelector("[aria-current=true]")?.dataset.mine?.slice(4); return n === undefined ? null : kept.list()[n]?.song ?? null; };
function visit(on) { guest = on; document.body.classList.toggle("guest", on); $("yours").textContent = on ? "Write one back" : songs() ? "Edit" : "Write a song"; }
const WHAT = $("what").textContent; function make(on) { making = on; document.body.classList.toggle("making", on); if (on) $("send").hidden = true; else $("what").textContent = WHAT; }
const writer = writingRoom({
  box: $("bench"), say: toast, hint: (t) => { $("what").textContent = t; }, time: () => clock(), sing, hush() { halt(); release(); }, show(r) { open(r); },
  tick(on) { clearInterval(clicks?.timer); clicks?.off.forEach((f) => f()); clicks = null; if (!on) return; wake(); const t0 = clock(); let n = 1; clicks = { off: [], timer: setInterval(() => { while (n * 0.5 < clock() - t0 + 0.6) { const w = t0 + n * 0.5 - clock(); if (w > 0) clicks.off = [...clicks.off.slice(-8), beat(w, n % 4 === 0)]; n++; } }, 120) }; },
});
$("yours").onclick = $("yours2").onclick = () => { if (film || making) return; wake(); if (innerWidth <= 820) scrollTo({ top: 0 }); const old = guest ? null : songs(); was = { recipe: current, key: $("shelf").querySelector("[aria-current=true]")?.dataset.key ?? null }; halt(); release(); visit(false); make(true); writer.start(old); };
$("done").onclick = () => { const r = writer.done(); make(false); open(r.recipe); kept.keep({ name: r.label, text: JSON.stringify(r.recipe), song: r.song }); history.replaceState(null, "", location.pathname + location.search); showMine("mine0"); $("yours").textContent = "Edit"; $("send").hidden = false; sing(); };
$("send").onclick = () => $("share").onclick();

let last = 0;
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  if (film) film.tick(dt);
  else if (made) {
    const dpr = Math.min(2, devicePixelRatio || 1), W = canvas.clientWidth, H = canvas.clientHeight; if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    let m = { at: follow, blowing: new Set([...pressed.values()].map((p) => p.i)), phase: calm ? 0 : (stage.time * 0.9) % 1 };
    if (show) { m = moment(show); if (m.over) { halt(); cheer = guest ? 1e9 : 2.4; document.body.classList.toggle("ended", guest); } } cheer = Math.max(0, cheer - dt);
    stage.step(dt, m.blowing, cheer > 0); brush.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wide = innerWidth > 820, left = wide && !guest && !making ? 386 : 0, size = wide ? Math.min(28, Math.max(20, (W - left) / 38)) : 18, top = $("words").offsetTop + $("words").offsetHeight + (wide ? 18 : 12), foot = $("controls").offsetTop - 14 + (making && !wide && H < 640 ? (made.straws.length > 5 ? 100 : 60) : 0), pad = wide ? 40 : 8, most = Math.min(W - left - pad * 2, made.straws.length * 128);
    const mid = left + (W - left) / 2; stage.draw(brush, W, H, [mid - most / 2, gift ? $("gifted").offsetTop + $("gifted").offsetHeight + 16 : making && writer.tapping ? top : top + size * 3.4, mid + most / 2, foot], gift || cheer > 100 || (making && writer.tapping) ? null : { box: [left + 14, top, W - 14], size, at: m.at, phase: m.phase }, { plain: guest || making });
  }
  requestAnimationFrame(tick);
}

function refresh(keep = false) { // after the straws, the room or the way of blowing changed
  halt(); release(); made = plan(current, own, keep && made ? made.shift : null); notes = made.lines.flat().filter((n) => n.midi !== null); follow = 0; { const pals = current.together ? partners(made) : null; made.lines.flat().forEach((n, i) => { n.pal = pals ? pals[i] : -1; }); } stage.load(current, made); const r = judge(current, made); if (!r.works) trouble("Almost. Send your AI this:", r.problems); else if (!failed) trouble("", []);
  document.body.style.setProperty("--back", current.background); document.body.style.setProperty("--on", on(current.background)); document.body.style.setProperty("--soft", mix(current.background, on(current.background), 0.16));
  const mm = made.straws.map((s) => s.cut / 10); $("facts").textContent = r.works ? `${made.straws.length} notes, cut from ${made.from.length} drinking straw${made.from.length === 1 ? "" : "s"}. Cut them ${mm.at(-1).toFixed(1)} to ${mm[0].toFixed(1)} cm long.${r.tips.length ? ` ${r.tips.join(" ")}` : ""}` : ""; $("print").disabled = $("tune").disabled = $("film").disabled = !r.works;
  const named = typeof current.straw === "string"; document.querySelectorAll("[name=straw]").forEach((q) => { q.checked = q.value === (named ? current.straw : "own"); }); $("flat").hidden = named; if (!named && document.activeElement !== $("across")) $("across").value = Math.round(((current.straw + 0.4) * Math.PI) / 2 * 2) / 2; if (document.activeElement !== $("room")) $("room").value = current.room;
  makeLink(); return r;
}
function open(input, { key = null, shared = false, own: agent = false } = {}) {
  let recipe;
  try { recipe = parseRecipe(input); } catch (e) {
    if (!(e instanceof RecipeError)) console.error(e); failed = shared ? null : input;
    trouble(typeof input === "string" && !/\{\s*["\u201c\u201d]/.test(input) ? "That isn't a tune yet" : "Your AI slipped up. Send it this:", e instanceof RecipeError ? e.problems : ["strawsong couldn't read this. Ask your AI for a simpler tune."], { fixable: !shared }); return false;
  }
  failed = null; current = { ...recipe, ...chosen }; for (const b of $("shelf").children) b.setAttribute("aria-current", String(b.dataset.key === key)); played = false; document.body.classList.toggle("example", Object.hasOwn(EXAMPLES, key ?? "")); document.body.classList.remove("ended"); const fine = refresh().works; cheer = 0; gift = shared && fine && !agent; visit(gift); document.body.classList.toggle("gift", gift); $("gifted").hidden = !gift; $("gifted").lastChild.textContent = recipe.name; { const by = signed(recipe.line); $("gifted").firstChild.textContent = by ? `${by} wrote you a song` : "Someone wrote you a song"; } $("send").hidden = true; label();
  $("title").textContent = recipe.name; $("line").textContent = recipe.line; document.title = `${recipe.name}, a strawsong`; canvas.setAttribute("aria-label", `${made.straws.length} animals blowing drinking straws. The tune is ${recipe.name}. Press the keys 1 to ${Math.min(9, made.straws.length)} to play.`); return true;
}

document.querySelectorAll("[name=straw]").forEach((r) => (r.onchange = () => { own = 0; const v = r.value === "own" ? bore(current) : r.value; chosen.straw = current.straw = v; refresh(); if (r.value === "own") { $("across").focus(); $("across").select(); } }));
$("across").oninput = () => { const v = Number($("across").value); if (!(v >= 5.5 && v <= 20)) return; own = 0; chosen.straw = current.straw = Math.max(3, Math.min(13, Math.round(((v * 2) / Math.PI - 0.4) * 10) / 10)); refresh(); }; // a flat straw is half its way around wide, and the wall takes 0.2 mm on each side
$("room").oninput = () => { const v = Number($("room").value); if (!$("room").value || !(v >= 5 && v <= 40)) return; chosen.room = current.room = v; refresh(); };

const mode = () => document.querySelector("[name=mode]:checked").value, hints = { new: "A sad song about our dog Biscuit, who ate the TV remote", change: "Make it about my sister Ella, and a bit faster" };
document.querySelectorAll("[name=mode]").forEach((r) => (r.onchange = () => { $("wish").placeholder = hints[mode()]; })); $("wish").placeholder = hints.new;
const travel = chatTrip({ shelf: kept, say: toast, request: () => mode() === "change" && current ? changePrompt($("wish").value, current) : chatPrompt($("wish").value), answer: async (t) => { $("answer").value = t; await readAnswer(); if (!$("trouble").hidden) $("trouble").scrollIntoView({ block: "center" }); } });
$("fix").onclick = () => travel.leave($("fix").dataset.again ? chatPrompt($("wish").value) : fixPrompt(problems, failed ?? current));
let typing;
function readAnswer() {
  if (film) return; if (!$("answer").value.trim()) { failed = null; trouble("", []); return; }
  if (travel.own($("answer").value)) return;
  if (open($("answer").value)) { travel.home(!problems.length); if (!problems.length) { kept.keep({ name: String(current?.name ?? current?.recipe?.name ?? document.title), text: $("answer").value }); showMine("mine0"); } history.replaceState(null, "", location.pathname + location.search); if (innerWidth <= 820) scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); toast(problems.length ? "Almost. Copy the fix request for your AI." : "The band is ready. Play the tune."); }
}
$("answer").addEventListener("paste", () => setTimeout(readAnswer));
$("answer").addEventListener("input", (e) => { clearTimeout(typing); if (e.inputType !== "insertFromPaste") typing = setTimeout(readAnswer, 700); });
const SVG = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="${d}"/></svg>`, ON = SVG("M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"), OFF = SVG("m17 9 5 6m0-6-5 6");
$("sound").innerHTML = ON;
$("sound").onclick = () => { const m = !isMuted(); mute(m); $("sound").innerHTML = m ? OFF : ON; $("sound").setAttribute("aria-label", m ? "Turn the sound on" : "Turn the sound off"); };

$("print").onclick = () => { if (film || !made) return; halt(); $("paper").innerHTML = sheets(made, current).map((s) => `<div class="sheet">${s}</div>`).join(""); print(); };

// The tuner. It listens only while it is open.
let ear = null, straw = 0, heard = [], reading = null, deaf = 0; const good = new Set();
function askFor(i) {
  straw = i; heard = []; reading = null; const s = made.straws[i]; $("ask").textContent = `Blow straw ${s.number}`; $("gauge").classList.remove("on"); $("say").textContent = ear ? "Listening..." : $("say").textContent; $("say").dataset.kind = ""; $("more").textContent = `It should sing ${s.note}.`; $("learn").hidden = true;
  [...$("pick").children].forEach((b, k) => { b.setAttribute("aria-pressed", String(k === i)); b.classList.toggle("good", good.has(k)); }); $("next").textContent = i === made.straws.length - 1 ? "Back to straw 1" : "Next straw";
}
$("tune").onclick = async () => {
  if (film || !made) return; halt(); release(); good.clear(); $("pick").replaceChildren(...made.straws.map((s, i) => { const b = document.createElement("button"); b.textContent = s.number; b.style.setProperty("--c", s.color); b.style.setProperty("--i", on(s.color)); b.setAttribute("aria-label", `Straw ${s.number}, ${s.note}`); b.onclick = () => askFor(i); return b; }));
  $("say").textContent = "Say yes when your browser asks to use the microphone."; askFor(0); $("tuner").showModal();
  const no = (why) => { $("say").textContent = "No microphone here"; $("more").textContent = `${why} You can still press "Play me the note" and match it by ear.`; };
  if (!navigator.mediaDevices?.getUserMedia) { no("This browser doesn't let a saved page listen. Chrome, Edge and Firefox do."); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (!$("tuner").open) { stream.getTracks().forEach((t) => t.stop()); return; }
    const ctx = wake(), from = ctx.createMediaStreamSource(stream), look = ctx.createAnalyser(); look.fftSize = 4096; from.connect(look); const data = new Float32Array(4096);
    ear = { stop() { clearInterval(timer); from.disconnect(); stream.getTracks().forEach((t) => t.stop()); } }; askFor(straw);
    const timer = setInterval(() => { if (clock() < deaf) return; look.getFloatTimeDomainData(data); listen(pitch(data, ctx.sampleRate)); }, 60);
  } catch (e) { if ($("tuner").open) no(e.name === "NotAllowedError" ? "The browser said no to the microphone. You can allow it in the address bar." : "I can't find a microphone."); }
};
function listen(p) { // waits until several looks in a row agree
  const now = performance.now(); if (p) heard.push({ hz: p.hz, now }); heard = heard.filter((h) => now - h.now < 600); if (heard.length < 5) return;
  const all = heard.map((h) => h.hz).sort((a, b) => a - b), mid = all[all.length >> 1]; if (cents(all[all.length - 2], all[1]) > 45) return;
  const s = made.straws[straw], a = advise(mid, s.hz, made.wide, current.room); reading = { hz: mid, a };
  $("gauge").classList.add("on"); $("gauge").style.setProperty("--at", `${50 + Math.max(-46, Math.min(46, a.off * 0.46))}%`); $("gauge").dataset.kind = a.kind; $("say").dataset.kind = a.kind; if ($("say").textContent !== a.big) $("say").textContent = a.big; $("more").textContent = a.small;
  if (a.kind === "good") { good.add(straw); $("pick").children[straw].classList.add("good"); } $("learn").hidden = !["low", "high"].includes(a.kind) || Math.abs(a.mm) < 1;
}
$("learn").onclick = () => {
  if (!reading) return; const s = made.straws[straw], mine = learnBlow(reading.hz, s.mm, made.wide, current.room); if (Math.abs(mine) > made.wide * 1.3) { toast("That is too far off. Is the straw cut on the line?"); return; }
  own = mine; refresh(true); askFor(straw); $("say").textContent = "Learned"; $("more").textContent = "Every line now fits the way you blow. Print the guide again before you cut the others.";
};
$("next").onclick = () => askFor((straw + 1) % made.straws.length);
$("hear").onclick = () => { wake(); deaf = clock() + 1.7; heard = []; note(made.straws[straw].hz, 1.3); };
$("shut").onclick = () => $("tuner").close();
$("tuner").addEventListener("close", () => { ear?.stop(); ear = null; });

// Films the band in a square, with sound, right here in the browser.
const kind = typeof MediaRecorder === "undefined" ? null : ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t));
if (!kind || !canvas.captureStream) $("film").hidden = true;
const slug = (n) => n.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tune";
function save(url, name) { const a = document.createElement("a"); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); }
function caption(x, text, y, size, color, weight = 800) { x.textAlign = "center"; x.textBaseline = "alphabetic"; let s = size; do x.font = `${weight} ${s}px ${FONT}`; while (x.measureText(text).width > 1000 && --s > 20); x.fillStyle = color; x.fillText(text, 540, y); }
$("film").onclick = () => {
  if (film) { film.cancel(); return; } if (!made || $("film").disabled) return; halt(); release(); wake();
  // as many whole lines as fit into about 11 seconds, a little faster if that saves the last one
  const pace = spb(current), long = (k) => made.lines.slice(0, k).flat().reduce((a, n) => a + n.beats, 0) * pace; let k = made.lines.length; while (k > 1 && long(k) / 1.25 > 11) k--; let part = made.lines.slice(0, k).flat(); const quick = Math.max(1, Math.min(1.25, long(k) / 10.4)); while (part.length > 4 && (part.at(-1).at + part.at(-1).beats) * pace / quick > 11.2) part = part.slice(0, -1);
  const c = document.createElement("canvas"); c.width = c.height = 1080; const x = c.getContext("2d"), sound = tape(), chunks = [], recipe = current, ink = on(recipe.background);
  const rec = new MediaRecorder(new MediaStream([...c.captureStream(30).getVideoTracks(), ...sound.stream.getAudioTracks()]), { mimeType: kind, videoBitsPerSecond: 8e6 }); let dropped = false, t = 0, act = null, chord = null, closing = 0;
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.onstop = () => { act?.stop(); film = null; sound.stop(); $("film").textContent = "Save a video"; document.body.classList.remove("filming"); stage.load(current, made); if (dropped) return; save(URL.createObjectURL(new Blob(chunks, { type: kind.split(";")[0] })), `${slug(recipe.name)}.${kind.includes("mp4") ? "mp4" : "webm"}`); toast("Your video is saved."); };
  film = {
    cancel() { dropped = true; rec.stop(); toast("Filming stopped."); },
    tick(dt) {
      if (!act) { act = perform(part, pace / quick, 0.12); rec.start(500); } t = clock() - act.t0; const m = moment(act), rest = act.long - t;
      if (rest <= 0 && !chord) { // everybody whose note fits the last one joins in
        const end = [...part].reverse().find((n) => n.midi !== null), root = made.straws[end.straw].midi; chord = new Set(made.straws.map((s, i) => i).filter((i) => [0, 4, 7].includes((((made.straws[i].midi - root) % 12) + 12) % 12))); if (chord.size < 2) chord = new Set([end.straw]);
        for (const i of chord) note(made.straws[i].hz, 2.3, 0.02, 0.4 / Math.sqrt(chord.size)); beat(0.02, true); [0.5, 1, 1.5].forEach((b, i) => { beat(0.02 + b * 0.6, i === 1); shake(0.02 + (b + 0.25) * 0.6); });
      }
      if (chord) closing += dt; stage.step(dt, chord ? (closing < 1.5 ? chord : new Set()) : m.blowing, closing >= 1.5);
      const lift = chord ? Math.min(1, closing * 4) : 0;
      stage.draw(x, 1080, 1080, [50, chord ? 190 : 310, 1030, 1050 - 140 * lift], chord ? null : { box: [30, 190, 1050], size: 38, at: m.at, phase: m.phase }, { after() {
        caption(x, recipe.name, 92, 66, ink); caption(x, `Real pan pipes from ${made.from.length} drinking straws`, 148, 36, ink, 600);
        if (chord) { x.fillStyle = "#1d0f33"; x.fillRect(0, 1080 - 130 * lift, 1080, 130); caption(x, "Write yours, then play it on straws: strawsong", 1080 - 130 * lift + 80, 42, "#ffe14d"); }
      } });
      $("film").textContent = `Stop filming (${Math.ceil(Math.max(0, act.long + 2.6 - t))} s)`; if (closing > 2.5 && rec.state === "recording") rec.stop();
      brush.setTransform(1, 0, 0, 1, 0, 0); canvas.width = Math.round(canvas.clientWidth); canvas.height = Math.round(canvas.clientHeight); brush.fillStyle = recipe.background; brush.fillRect(0, 0, canvas.width, canvas.height); const wide = innerWidth > 820, left = wide ? 386 : 0, s = Math.min(canvas.width - left - 20, canvas.height - 40); brush.drawImage(c, left + (canvas.width - left - s) / 2, (canvas.height - s) / 2, s, s);
    },
  };
  document.body.classList.add("filming"); if (innerWidth <= 820) scrollTo({ top: 0 }); toast("Filming. Keep this page open.");
};

// A link holds the whole recipe after the #, which browsers never send to a server.
const squeeze = async (stream, bytes) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
async function pack(data) { const z = await squeeze(new CompressionStream("deflate-raw"), new TextEncoder().encode(JSON.stringify(data))); return btoa(String.fromCharCode(...z)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
async function unpack(s) {
  const bytes = Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(), decoder = new TextDecoder(); let out = "";
  for (let part; !(part = await reader.read()).done;) { out += decoder.decode(part.value, { stream: true }); if (out.length > 60000) { reader.cancel(); throw new Error("too long"); } }
  return out + decoder.decode();
}
// The link is made as soon as a tune opens, because Safari only allows copying right at the click.
function makeLink() { const r = current; link = ""; if (online) pack(r).then((z) => { if (r === current) link = `${location.origin}${location.pathname}#tune=${z}`; }, () => {}); }
if (!online) $("share").textContent = "Copy to share";
$("share").onclick = () => { if (link) send({ title: document.title, url: link, copied: "Link copied. Now send it.", say: toast }); else if (current) send({ title: document.title, text: JSON.stringify(current, null, 2), copied: "Copied. Your friend can paste it into step 2.", say: toast }); };
const brokenLink = () => trouble("This link is broken", ["Part of the link is missing. Ask for it again, or start a new tune."], { fixable: false });
async function fromLink() {
  if (!location.hash.startsWith("#tune=")) return false; const m = location.hash.match(/^#tune=([\w-]+)$/) ?? [];
  try { if (!m[1] || m[1].length > 20000) throw new Error("too long"); return open(JSON.parse(await unpack(m[1])), { shared: true }); } catch { brokenLink(); return false; }
}
addEventListener("hashchange", fromLink);

const FACES = { birthday: "🎂", fridge: "🧀", toast: "🍞", snore: "😴", hiccup: "🥤", sock: "🧦" };
// Your own come first. They are kept in this browser only.
function showMine(now = "") {
  $("shelf").querySelectorAll("[data-mine]").forEach((b) => b.remove()); $("forget").hidden = !kept.list().length && !kept.wish;
  const at = $("shelf").querySelector("button:not(#begin)"); if (now) for (const b of $("shelf").querySelectorAll("button")) b.setAttribute("aria-current", "false");
  kept.list().filter((o) => typeof o.text === "string" && typeof o.name === "string").forEach((o, i) => {
    const b = document.createElement("button"); b.dataset.key = b.dataset.mine = `mine${i}`; b.title = o.name; b.setAttribute("aria-label", o.name); b.append(Object.assign(document.createElement("span"), { textContent: "⭐" })); b.append(false ? o.name : Object.assign(document.createElement("small"), { textContent: o.name }));
    b.setAttribute("aria-current", String(b.dataset.key === now)); b.onclick = () => { if (film) return; history.replaceState(null, "", location.pathname + location.search); $("answer").value = ""; open(o.text, { key: b.dataset.key }); scrollTo({ top: 0 }); }; $("shelf").insertBefore(b, at);
  });
}
$("forget").onclick = () => { const mid = making; if (mid) { writer.leave(); make(false); } kept.clear(); $("wish").value = ""; travel.home(); showMine(); travel.clean(mid); toast("Forgotten. Nothing of yours is kept here now."); };
for (const [key, r] of Object.entries(EXAMPLES)) {
  const b = document.createElement("button"); b.dataset.key = key; b.setAttribute("aria-label", r.name); b.title = r.name; b.textContent = FACES[key];
  b.onclick = () => { if (film) return; history.replaceState(null, "", location.pathname + location.search); $("answer").value = ""; open(r, { key }); if (innerWidth <= 820) scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); }; $("shelf").append(b);
}
label();
// On a phone the first screen starts with a way to make your own.
{ const b = document.createElement("button"); b.id = "begin"; b.setAttribute("aria-label", "Make your own"); b.append(Object.assign(document.createElement("span"), { textContent: "+" }), Object.assign(document.createElement("small"), { textContent: "Make your own" })); b.onclick = () => { $("wish").scrollIntoView({ block: "center" }); $("wish").focus({ preventScroll: true }); }; $("shelf").prepend(b); }
showMine();
const given = $("tune-recipe"); // set when an AI agent saved this page with a tune inside
if (!(await fromLink())) { const [key, r] = Object.entries(EXAMPLES)[0]; if (!(given && open(given.textContent, { shared: true, own: true }))) open(r, { key }); if (location.hash.startsWith("#tune=")) brokenLink(); }
addEventListener("click", () => $("toast").classList.remove("on"), true); // a message never covers what comes next
requestAnimationFrame(tick);
window.strawsong = { stage, get made() { return made; }, get show() { return show; }, get follow() { return follow; }, get own() { return own; } };
