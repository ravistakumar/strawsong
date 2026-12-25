# Contributing

New example tunes and new members of the band are the most welcome contributions. So are recordings of real straws, and the lengths that were right for you.

- No dependencies. You need Node.js 20 or newer and nothing else.
- Example tunes must be free for everyone: old enough, or your own. Say where the tune comes from in `from`.
- `src/core/physics.js` turns a note into a length. `src/core/plan.js` moves the tune, numbers the straws and packs the pieces into drinking straws.
- `src/core/listen.js` finds the pitch of a sound and says how much to cut. `src/core/voice.js` makes the sound of a straw.
- `src/core/band.js` draws the band, `src/core/sheets.js` draws the printed pages.
- `src/core/recipe.js` reads what an AI wrote and explains mistakes. `src/core/prompt.js` is what every AI reads.
- `src/web` is the page. `npm run build` joins everything into `strawsong.html` and refreshes `skills/strawsong/SKILL.md`. Commit both.
- `npm test` runs all the checks. The lengths are checked with a second calculation that shares no code with the first.

If your straws are always too high or too low, please open an issue with the inside width, the length and the note you got.
