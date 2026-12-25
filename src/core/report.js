// Says whether people can build and play this, and what to change if not.
import { MOST, plan, tab } from "./plan.js";

export function judge(recipe, p = plan(recipe)) {
  const problems = [], tips = [], n = p.straws.length;
  if (n > MOST) {
    const rare = [...p.straws].sort((a, b) => a.uses - b.uses).slice(0, n - MOST + 1), near = (s) => p.straws.filter((o) => o !== s && Math.abs(o.midi - s.midi) <= 2 && !rare.includes(o)).map((o) => o.written);
    problems.push(`The tune needs ${n} straws, and more than ${MOST} can't be held or played. Use fewer different notes. ${rare.map((s) => `${s.written} comes up only ${s.uses === 1 ? "once" : `${s.uses} times`}${near(s).length ? `, could it be ${near(s).join(" or ")}?` : "."}`).join(" ")}`);
  }
  if (!p.fits) problems.push(`The tune reaches too far: its lowest and highest notes are ${p.reach} half steps apart, and straws this wide can only play ${p.room}. Move the highest or lowest notes by an octave (12 half steps), or choose a tune that stays closer together.`);
  if (n < 2) problems.push("The whole tune is one note. Use at least 2 different notes.");
  if (!problems.length && n > 9) tips.push(`${n} straws is a lot for a first try. 5 to 8 is easier.`);
  const hard = p.straws.filter((s) => !s.easy);
  if (!problems.length && hard.length) tips.push(`Straw ${hard.map((s) => s.number).join(", ")} ${hard.length > 1 ? "are" : "is"} harder to blow than the others. ${hard[0].mm / p.wide > 20 ? "Blow very softly." : "Aim carefully."}`);
  return { name: recipe.name, works: !problems.length, problems, tips, straws: p.straws.map(({ number, note, hz, mm, cut, color, uses }) => ({ number, note, hz: Math.round(hz * 10) / 10, cut_mm: cut, air_mm: mm, color, uses })), drinking_straws: p.from.length, seconds: Math.round((p.beats * 60) / recipe.tempo), tab: problems.length ? "" : tab(p) };
}
