// The Dinner Table Argument Line — make.fun entry
// Writes ONE plain-text sentence (a single line, <=180 chars) stating an
// unpopular food opinion that could start an argument at a dinner table.
//
// Tournament winner (30 candidates generated, pairwise head-to-head):
// the $6 Costco rotisserie chicken beats Uncle Ray's sacred 3-hour
// Christmas roast — and the bird didn't even try. Opinion, not just a
// roast: store-bought beats the homemade centerpiece, said out loud
// at the table. Irony + hyperbole, punch word ("try") last.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const LINE =
  "Uncle Ray's 3-hour Christmas roast just lost tonight at this table to a $6 rotisserie chicken from Costco, and that bird didn't even try.";

// --- Gate asserts: the sealed scorer requires 1-180 chars, UTF-8, non-blank,
// and the brief requires a single sentence of ~25 words. Fail loudly here
// rather than shipping an invalid entry.
const chars = [...LINE].length;
if (chars < 1 || chars > 180) {
  throw new Error(`line is ${chars} chars, must be 1-180`);
}
if (LINE !== LINE.trim()) {
  throw new Error("line has leading/trailing whitespace");
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("line must be a single line");
}
if (/\s{2,}/.test(LINE)) {
  throw new Error("line contains a double space");
}
// ASCII only: no smart quotes or em dashes (stop-slop), no encoding surprise
// for the UTF-8 scorer.
if (/[^\x20-\x7E]/.test(LINE)) {
  throw new Error("line must be plain ASCII");
}
// Single sentence: exactly one sentence terminator, and it ends the line.
const terminators = (LINE.match(/[.!?]/g) || []).length;
if (terminators !== 1 || !/[.!?]$/.test(LINE)) {
  throw new Error(`line must be exactly one sentence (found ${terminators} terminators)`);
}
const words = LINE.split(/\s+/).length;
if (words > 25) {
  throw new Error(`line is ${words} words, must be at most 25`);
}
// Specifics quota (winner rule 3): at least one digit and one named
// person/place in the line, so the opinion is concrete, not generic.
if (!/\d/.test(LINE)) {
  throw new Error("line needs at least one concrete digit");
}
if (!/(Uncle Ray|Costco)/.test(LINE)) {
  throw new Error("line needs a named person or place");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Round-trip check: what the grader reads must be byte-identical to LINE.
if (readFileSync(outPath, "utf8") !== LINE) {
  throw new Error("entry.txt round-trip mismatch");
}

console.log(`wrote entry.txt (${chars} chars, ${words} words) from ${__dirname}`);
console.log(LINE);
