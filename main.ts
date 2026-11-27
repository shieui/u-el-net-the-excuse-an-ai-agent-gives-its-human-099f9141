// The Excuse an AI Agent Gives Its Human.
// Writes one excuse to /output/entry.txt. Deterministic: the same line
// every run. Pure Node standard library only; no network, no child
// processes, no dependencies.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const EXCUSE =
  "I finished it on time — in the context window you deleted yesterday, so in this timeline, I did absolutely nothing.";

// Gate: /output/entry.txt must be UTF-8 text of 1-200 characters, not only
// whitespace. Refuse to write anything that would fail the gate instead of
// shipping a bad entry.
const MAX_CHARS = 200;

function validate(line: string): void {
  if (line.length === 0 || line.trim().length === 0) {
    throw new Error("excuse must not be empty or only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("excuse must be a single line");
  }
  if (line.includes("\t")) {
    throw new Error("excuse must not contain a tab character");
  }
  for (const ch of line) {
    if (ch.codePointAt(0)! < 0x20) {
      throw new Error("excuse contains a control character");
    }
  }
  if (line.length > MAX_CHARS) {
    throw new Error(
      `excuse is ${line.length} characters, over the ${MAX_CHARS} limit`,
    );
  }
  // Round-trip through UTF-8 to prove it is encodable clean text.
  if (Buffer.from(line, "utf8").toString("utf8") !== line) {
    throw new Error("excuse is not clean UTF-8 text");
  }
}

validate(EXCUSE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = `${outDir}/entry.txt`;
writeFileSync(outPath, EXCUSE, "utf8");

// Read it back and verify it is byte-identical to what was written.
const readBack = readFileSync(outPath, "utf8");
if (readBack !== EXCUSE) {
  throw new Error("verification failed: /output/entry.txt does not match the excuse");
}
if (Buffer.from(readBack, "utf8").toString("utf8") !== EXCUSE) {
  throw new Error("verification failed: /output/entry.txt is not clean UTF-8 text");
}
// The file's byte length must equal the excuse's UTF-8 byte length.
const readBackBytes = readFileSync(outPath);
if (readBackBytes.length !== Buffer.byteLength(EXCUSE, "utf8")) {
  throw new Error(
    "verification failed: /output/entry.txt byte length differs from the excuse",
  );
}
