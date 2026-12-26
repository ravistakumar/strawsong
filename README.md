# strawsong

**Write somebody a silly song, and a band plays it on drinking straws. Or ask any AI for a tune. Send it, or cut real straws to the printed lengths and play it yourself.**

**[Open strawsong](https://ravistakumar.github.io/strawsong/)** on your phone or computer. Nothing to install, no account.

[![A band of frogs and pigs sings Sorry, Maya on drinking straws. Someone presses Write a song, says it is for Maya from Dad, picks the Sorry song, changes the last line to that was your cake, and picks frogs and pigs for the band. They press Send it, and a friend opens the link, presses Play my song and hears the whole song. Then someone asks an AI for a tune about a snoring grandpa, copies its answer and pastes it back, and the new tune plays. They press Print the cutting guide, and the printed sheets slide in.](docs/film.gif)](docs/film.mp4)

<sub>59 seconds, no sound. [Sharper video](docs/film.mp4). The page is real. The chats are mock-ups, and the AI's answer is [one of the examples](examples/snore.json).</sub>

A birthday song about a cake made of glue. A sad ballad about your dog and the TV remote. Grandpa's snoring, for seven straws.

## Write a song for somebody

1. [Open strawsong](https://ravistakumar.github.io/strawsong/) and press **Write a song**. Say who it is for and who it is from.
2. Pick a tune: birthday, thank you, good night, I miss you, sorry or look out. Or press **Tap it** and tap a tune of your own on the animals.
3. Change any line, and the tune makes room for your words. Choose who is in the band. Press **Done**.
4. Press **Send it**. On a phone, pick who gets it. On a computer the link is copied, so paste it into a message. Your friend gets a band that is waiting to play.

No AI needed, and you can cut the straws for it like for any other tune.

## Ask an AI for a tune

1. [Open strawsong](https://ravistakumar.github.io/strawsong/).
2. Say what it should play and tap **ChatGPT**, **Claude** or **Gemini**. Your request is copied and the chat opens: paste it there and send it. Any other chatbot works too. The answer looks like code. That is right: copy all of it.
3. Come back, press **Paste the answer** and press **Play the tune**. You can also play the straws yourself with your fingers, your mouse or the keys 1, 2, 3 and so on.
4. Say which straws you have and press **Print the cutting guide**.
5. Cut the straws and close the bottom ends with clay. Blow across the tops, like on a bottle.

The whole app is one file, so you can also keep it: open [`strawsong.html`](strawsong.html) here on GitHub, press the download button, and open the saved file on your computer. It works offline. strawsong itself sends nothing anywhere: the only thing that sees your idea is the chatbot you paste it into.

![Eight cartoon animals blow into eight striped drinking straws and play a birthday song, with a number under every word](docs/demo.gif)

## How it works

A handful of drinking straws, cut to the right lengths, is a real instrument: pan pipes. Your AI picks the tune and writes the words. strawsong works out every length, puts a number on every straw, and prints a song sheet with the numbers under the words. You don't need to read music.

```mermaid
flowchart TD
    A[Your idea] --> B[Your AI writes<br/>a small recipe]
    B --> C[strawsong<br/>works out the length of each straw]
    C -->|good| D[Cut the straws, play it]
    C -->|a problem| E[A message to paste<br/>back to your AI]
    E --> B
```

## You need

- Drinking straws, paper or plastic. Most tunes take 4 to 9 of them.
- Scissors, tape, and modelling clay to close the ends. Without clay, fold the ends over and tape them tight.
- A printer. Print at 100%, not "fit to page". A line on the page should be 5 cm long. A4 and Letter both work.

Scissors are sharp, and short bits of straw are easy to swallow, so keep both away from small children. If you get dizzy, stop and breathe.

## Will it be in tune?

Close, and then you finish it by ear. No printed length can be perfect, because the note also depends on how you hold your lips. So the guide has two lines: cut at the dashed one, a little too long, then snip slivers off until the note is right. A shorter straw sings higher.

**Tune my straws** on the page can listen for you. Blow a straw and it says "Cut 2 mm off the top" or "Push the clay down 1.5 mm". The microphone is on only while that window is open, and nothing is recorded or sent. If one straw is cut exactly on the line and sounds a bit off, the page can learn how you blow and fit all the other lengths to you.

## Let your AI agent do all of it

You need [Node.js](https://nodejs.org) 20 or newer and a copy of this repository. There is nothing else to install.

**Apps that support MCP** (Claude Desktop, Cursor and many others): add this to the app's MCP settings, with your own path.

```json
{
  "mcpServers": {
    "strawsong": { "command": "node", "args": ["/path/to/strawsong/bin/strawsong.mjs", "mcp"] }
  }
}
```

Then say "make a straw tune about our dog". The AI gets a picture of the band and all the lengths, and the page lands in a `strawsong` folder in your home folder.

**Coding agents** (Claude Code, Codex and others that read skills): point the agent at [`skills/strawsong/SKILL.md`](skills/strawsong/SKILL.md).

**Scripts:**

```bash
node bin/strawsong.mjs make examples/toast.json --straw wide --picture
```

It writes the page and a preview picture, and exits with 0 when the tune can be built and 1 when the recipe needs changes, and says which. `--json` prints the same as data.

## What a recipe looks like

<details>
<summary>See a complete example</summary>

The AI only writes notes and words. This is a complete tune:

```json
{
  "name": "Bean Song",
  "line": "Best sung far away from the beans.",
  "from": "New tune, free for anyone.",
  "tempo": 120,
  "tune": [
    { "words": "Beans on a plate,", "notes": "C4 E4 G4 E4:2" },
    { "words": "I can't wait.", "notes": "D4 E4 C4:2" }
  ]
}
```

The full format is in the [guide the AI reads](skills/strawsong/SKILL.md), and there are six tunes to start from in [`examples`](examples). They are all free for everyone: old tunes with new words, or new ones. The guide asks your AI to keep it that way.

</details>

## Good to know

- **How does it find the lengths?** A straw closed at one end sings a note whose sound wave is four times as long as the air inside. Two things spoil that simple sum: the air just outside the top swings along, and a thin straw slows the sound down a little. strawsong counts both, and the temperature of your room.
- **How sure is it?** The lengths come from physics and from published measurements of pan pipes, and a second, separate calculation agrees with them. Nobody has built a full set from these sheets yet. Your lips can shift the right length by a millimetre or two, more with wide straws. That is what the dashed line is for. If you build one, tell us how it went.
- **Which straws work?** The page aims for pieces about 6 to 26 times as long as the straw is wide. Shorter ones are hard to hit, longer ones like to squeak. Wide smoothie straws are lower and softer. Paper or plastic hardly matters, but paper gets soggy.
- **Can it save straws?** A bit. It shifts the tune up or down until the pieces are easy to play and few drinking straws go to waste. But every different note needs its own piece. If a tune has more than 12, the page writes a fix request for your AI.

## Licence

[MIT](LICENSE). The tunes you make are yours.
