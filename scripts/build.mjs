// Joins the source modules into one HTML file that works offline, and refreshes the agent skill.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GUIDE, EXAMPLE } from "../src/core/prompt.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const ORDER = ["birthday", "fridge", "toast", "snore", "hiccup", "sock"];
const virtual = { "src/web/examples.js": `export const EXAMPLES = {${ORDER.filter((k) => fs.existsSync(path.join(root, `examples/${k}.json`))).map((k) => `${JSON.stringify(k)}: ${JSON.stringify(JSON.parse(read(`examples/${k}.json`)))}`).join(",\n")}};` };

// Every module becomes a function that returns its exports, so names never clash.
function bundle(entry) {
  const ids = new Map(), out = [];
  const visit = (file) => {
    if (ids.has(file)) return ids.get(file);
    const id = `m${ids.size}`; ids.set(file, id);
    const names = [];
    let code = (virtual[file] ?? read(file)).replace(/^import\s*\{([^}]*)\}\s*from\s*"([^"]+)";?[ \t]*$/gm, (_, list, from) =>
      `const {${list.replace(/\s+as\s+/g, ": ")}} = ${visit(path.posix.join(path.posix.dirname(file), from))};`);
    if (/^import /m.test(code)) throw new Error(`unsupported import in ${file}`);
    code = code.replace(/^export\s+(const|let|class|async function|function\*?)\s+([\w$]+)/gm, (_, kind, name) => { names.push(name); return `${kind} ${name}`; });
    if (/^export\s+let /m.test(virtual[file] ?? read(file))) throw new Error(`"export let" would be frozen at its first value in ${file}`);
    if (/^export /m.test(code) || /^(const|let) [\w$]+ = [^;{(\n]*, [\w$]+ = /m.test(code.split("\n").filter((l) => names.some((n) => l.startsWith(`const ${n} =`))).join("\n"))) throw new Error(`unsupported export in ${file}`);
    out.push(`// ${file}\nconst ${id} = await (async () => {\n${code}\nreturn { ${names.join(", ")} };\n})();`);
    return id;
  };
  visit(entry);
  return out.join("\n");
}

const script = bundle("src/web/app.js").replace(/<\/script/gi, "<\\/script");
const html = read("src/web/index.html").replace("/*STYLE*/", () => read("src/web/style.css")).replace("/*SCRIPT*/", () => script);
const skill = `---
name: strawsong
description: Turn a tune into pan pipes made of drinking straws, with exact cutting lengths, a printed guide and a song sheet with numbers. Use when someone wants to make a musical instrument from straws, play a song on homemade pan pipes, do a craft or science project about sound, or have a silly song written that they can really play.
license: MIT
---

# strawsong

You write a tune with words in a JSON recipe. The strawsong program works out how long each straw has to be, numbers them, and makes a page to play and print. Don't work out lengths yourself: the usual formula is off by up to half a semitone for a tube this narrow.

## Steps

1. Write the recipe to a file such as \`tune.json\`, following the guide below.
2. Run \`node <strawsong folder>/bin/strawsong.mjs make tune.json --picture\`. The strawsong folder is two levels above this file. If you know which straws the user has, add \`--straw thin\`, \`--straw wide\` or the inside width in mm.
3. If it lists problems, fix the recipe and run it again.
4. With \`--picture\` it also saves a PNG of the band. Look at it if you can, and change the colors or players if they don't fit.
5. Give the user the HTML page. Tell them to print it at 100%, cut every straw a little too long, and use "Tune my straws" on the page to finish.

## Recipe guide

${GUIDE}

## Example

\`\`\`json
${EXAMPLE}
\`\`\`
`;
const front = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>strawsong: play a tune on drinking straws</title>
<meta property="og:title" content="This band plays drinking straws">
<meta property="og:description" content="Pick a tune with any AI, cut straws to the printed lengths, and play it. Free.">
<meta property="og:type" content="website">
<meta property="og:image" content="https://ravistakumar.github.io/strawsong/docs/page.png">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace("strawsong.html" + location.hash)</script>
<a href="strawsong.html">Open strawsong</a>
</html>
`;
const files = { "strawsong.html": html, "index.html": front, "skills/strawsong/SKILL.md": skill };
let stale = 0;
for (const [f, body] of Object.entries(files)) {
  const old = fs.existsSync(path.join(root, f)) ? read(f) : null;
  if (process.argv.includes("--check")) { if (old !== body) { console.error(`${f} is out of date. Run: npm run build`); stale = 1; } }
  else { fs.writeFileSync(path.join(root, f), body); console.log(`${f}  ${(body.length / 1024).toFixed(0)} KB`); }
}
process.exitCode = stale;
