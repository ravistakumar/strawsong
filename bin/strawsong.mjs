#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { parseRecipe, RecipeError } from "../src/core/recipe.js";
import { chatPrompt } from "../src/core/prompt.js";
import { saveTune, version } from "../src/node.js";

const HELP = `strawsong ${version}: pick a tune with any AI, and play it on drinking straws

  strawsong make tune.json              check the tune, and write a page to play and print
  strawsong prompt "a song for our dog"  print the text to paste into any chatbot
  strawsong mcp                          run as an MCP server, for apps that support it

Options for make
  --out FOLDER   where to write the page (default: this folder)
  --picture      also save a PNG of the band and its straws
  --straw WIDTH  thin, normal, wide, or the inside width in mm
  --json         print the result as JSON, for scripts and agents

Use "-" instead of a file name to read the recipe from standard input.
Exit codes: 0 ready to play, 1 the recipe needs changes, 2 wrong command.`;

function wrong(message) { console.error(`${message}\nRun "strawsong help" to see what it can do.`); process.exit(2); }

const [command, ...rest] = process.argv.slice(2);
if (!command || ["help", "--help", "-h"].includes(command) || rest.includes("--help")) console.log(HELP);
else if (["--version", "-v", "version"].includes(command)) console.log(version);
else if (command === "prompt") console.log(chatPrompt(rest.join(" ")));
else if (command === "mcp") (await import("../src/mcp.js")).serve();
else if (command === "make") make(rest);
else wrong(`strawsong has no command called "${command}".`);

function make(args) {
  const files = [];
  let json = false, withPicture = false, folder = process.cwd(), straw;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--json") json = true;
    else if (a === "--picture") withPicture = true;
    else if (a === "--out") { if (!args[i + 1]) wrong("--out needs a folder."); folder = path.resolve(args[++i]); }
    else if (a === "--straw") { straw = args[++i]; if (!(["thin", "normal", "wide"].includes(straw) || (Number(straw) >= 3 && Number(straw) <= 13))) wrong("--straw needs thin, normal, wide, or an inside width in mm from 3 to 13."); }
    else if (a.startsWith("--")) wrong(`make has no option called "${a}".`);
    else files.push(a);
  }
  if (files.length !== 1) wrong("make needs one recipe file, for example: strawsong make tune.json");
  let text, result;
  try { text = fs.readFileSync(files[0] === "-" ? 0 : files[0], "utf8"); } catch (e) { wrong(e.code === "ENOENT" ? `There is no file called ${files[0]}.` : `Can't read ${files[0]}: ${e.message}`); }
  try { result = saveTune(straw ? { ...parseRecipe(text), straw } : text, folder, { withPicture }); } catch (e) {
    if (!(e instanceof RecipeError)) { if (["EACCES", "EPERM", "EEXIST", "ENOTDIR", "ENOSPC", "EROFS"].includes(e.code)) wrong(`Can't write to ${folder}: ${e.message}`); throw e; }
    result = { works: false, problems: e.problems };
  }
  if (json) console.log(JSON.stringify(result, null, 2));
  else if (!result.works) console.log(`The tune isn't ready yet. Change the recipe and run this again:\n${result.problems.map((p) => `  - ${p}`).join("\n")}`);
  else {
    console.log(`${result.name}: ${result.straws.length} notes, cut from ${result.drinking_straws} drinking straws.\n`);
    for (const x of result.straws) console.log(`  ${String(x.number).padStart(2)}  ${x.note.padEnd(3)}  cut at ${String(x.cut_mm).padStart(3)} mm`);
    console.log(`\n${result.tab}\n${result.tips.map((t) => `\n${t}`).join("")}`);
    console.log(`  Play and print: ${result.html}`);
    if (result.picture) console.log(`  The band:  ${result.picture}`);
  }
  process.exitCode = result.works ? 0 : 1;
}
