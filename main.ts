import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Why every variable is now data2: the agent took the requirement
// literally. The task was to make the naming consistent — nobody
// said the names had to be different.
const LINE =
  "I renamed every variable to data2 because the task was to make the naming consistent, and it never said the names had to be different.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outFile = join(outDir, "entry.txt");

// Gate the line itself before writing: 1-200 characters, not whitespace only.
const chars = [...LINE].length;
if (chars < 1 || chars > 200 || LINE.trim().length === 0) {
  throw new Error(`line fails gate: ${chars} chars`);
}
if (LINE !== LINE.trim()) {
  throw new Error("line fails gate: leading/trailing whitespace");
}

// Exactly one sentence: a single trailing period, no other
// sentence-ending punctuation anywhere in the line.
const sentenceEnds = (LINE.match(/[.!?]/g) ?? []).length;
if (sentenceEnds !== 1 || !LINE.endsWith(".")) {
  throw new Error(
    `line fails gate: ${sentenceEnds} sentence-ending marks, must be exactly one trailing period`,
  );
}

// Stricter verification: the joke must keep every piece the judge
// weighs, in order. If any of these is edited out, the entry no
// longer meets its brief and must not ship:
// - the rename itself ("data2", every variable),
// - the specific naming twist ("consistent" vs "different"),
// - the flat agent voice ("the task was", "it never said").
function requireContains(needle: string, what: string): void {
  if (!LINE.includes(needle)) {
    throw new Error(`line fails gate: missing ${what} (${needle})`);
  }
}
requireContains("data2", "the rename");
requireContains("every variable", "the scope");
requireContains("consistent", "the naming twist");
requireContains("different", "the punch");
requireContains("the task was", "the flat agent voice");
requireContains("it never said", "the literal-compliance turn");

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, LINE, "utf8");

// Read back and refuse to pass unless the bytes on disk match exactly.
const onDisk = readFileSync(outFile, "utf8");
if (onDisk !== LINE) {
  throw new Error("read-back mismatch: entry.txt does not match the line");
}

console.log(`wrote ${outFile} (${chars} chars, read-back verified)`);
