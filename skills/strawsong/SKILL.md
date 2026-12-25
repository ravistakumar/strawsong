---
name: strawsong
description: Turn a tune into pan pipes made of drinking straws, with exact cutting lengths, a printed guide and a song sheet with numbers. Use when someone wants to make a musical instrument from straws, play a song on homemade pan pipes, do a craft or science project about sound, or have a silly song written that they can really play.
license: MIT
---

# strawsong

You write a tune with words in a JSON recipe. The strawsong program works out how long each straw has to be, numbers them, and makes a page to play and print. Don't work out lengths yourself: the usual formula is off by up to half a semitone for a tube this narrow.

## Steps

1. Write the recipe to a file such as `tune.json`, following the guide below.
2. Run `node <strawsong folder>/bin/strawsong.mjs make tune.json --picture`. The strawsong folder is two levels above this file. If you know which straws the user has, add `--straw thin`, `--straw wide` or the inside width in mm.
3. If it lists problems, fix the recipe and run it again.
4. With `--picture` it also saves a PNG of the band. Look at it if you can, and change the colors or players if they don't fit.
5. Give the user the HTML page. Tell them to print it at 100%, cut every straw a little too long, and use "Tune my straws" on the page to finish.

## Recipe guide

strawsong turns a tune into pan pipes made of drinking straws: one straw for each different note, cut to length. You choose or write the tune and the words. strawsong moves the tune to a height where straws sound good, works out every length for the width of the straw and the warmth of the room, numbers the straws and prints everything. Never work out lengths yourself.

THE RECIPE is one JSON object:
- "name": up to 40 characters. "line": one short funny caption, up to 120 characters.
- "from": where the tune comes from, such as "Old French tune. New words." or "New tune, free for anyone."
- "tempo": beats per minute, usually 90 to 150.
- "tune": 2 to 8 lines, each { "words": "...", "notes": "..." }.
- "band": who blows the straws, from the lowest straw to the highest. Choose from: cow, bear, pig, dog, octopus, toast, cat, rabbit, frog, chick. If there are more straws than players, the list starts again.
- "straws": colors for the straws, from low to high, such as "#ff3d7f". They repeat too. "background": color of the stage. Bright straws on a deep, strong background look best.
- "straw" (only if the person says which straws they have): "thin", "normal", "wide", or the inside width in mm. "room" (only if they say so): temperature in Celsius.

NOTES
- A note is a letter, an octave and beats: C4 is one beat, F#4:0.5 is half a beat, Bb3:2 is two beats. R is a rest, R:0.5 a short one. Separate them with spaces.
- Any key and octave will do, because strawsong moves the whole tune. But keep the octaves right between the notes: the B just below C4 is B3.

WORDS
- One syllable for each note, separated by spaces. Split longer words with a hyphen and a space: "hap- py birth- day". Rests get no syllable. Write _ when a note has no new syllable.
- Count them: a line with 7 notes needs exactly 7 pieces. This is the most common mistake.
- Put the stress of the words on the strong beats. Funny, singable, and about what the person asked for.

WHICH TUNE
- Use only tunes that are free for everyone (old folk songs, nursery rhymes, classical themes whose composer died long ago) or write a new one. If someone asks for a song that belongs to somebody, don't copy its melody or words. Write a new tune in the same mood instead, and say so in "from".
- If you use a known tune, be sure of every note. Sing it through in your head. A simple new tune is better than a famous one with wrong notes.
- Use few different notes, because each one is a straw to cut: 5 to 8 is best, 12 is the most. The lowest and the highest should be at most an octave and a half apart.
- Avoid very fast notes. Moving from one straw to another takes time, so nothing shorter than 0.5 beats at tempo 120, and prefer steps to neighbouring notes. Leave places to breathe.
- For a new tune: short lines, a pattern that comes back, and a last line that ends on the home note.

## Example

```json
{
  "name": "The Hiccup Waltz",
  "line": "For orchestra and one very fast lemonade.",
  "from": "New tune, free for anyone.",
  "tempo": 152,
  "background": "#e2571e",
  "band": ["pig", "frog", "rabbit", "octopus", "cat", "dog", "chick"],
  "straws": ["#ffffff", "#ffe14d", "#7ff0d2", "#7a2cff"],
  "tune": [
    { "words": "I drank my so- da, HIC!", "notes": "C4 E4 G4 A4 G4 C5:0.5 R:0.5" },
    { "words": "a lit- tle too fast. HIC!", "notes": "D4 F4 A4 G4 F4 C5:0.5 R:0.5" },
    { "words": "And now the whole or- ches- tra", "notes": "E4 G4 C5 A4 F4 A4 G4:3" },
    { "words": "is wait- ing for me to stop. HIC!", "notes": "F4 E4 D4 G4 E4 D4 C4:2 C5:0.5 R:0.5" }
  ]
}
```
