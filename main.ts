import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The battery speaks for itself at 12%. Scoring rewards first-person
// defiance, a named 12%, and a punchline that blames the owner's charger
// habits rather than the battery's chemistry.
const LIMIT = 140;

interface Candidate { line: string; voice: number; punch: number }

const candidates: Candidate[] = [
  { line: "I did not die at 12%; I retired early so you could finally spend quality time with the charger you ignore all day.", voice: 5, punch: 5 },
  { line: "At 12% I am not dying, I am saving my last energy to watch you panic-search for a charger you left at home.", voice: 5, punch: 4 },
  { line: "Twelve percent is plenty; it is your screen brightness and 400 open tabs that have questions to answer.", voice: 4, punch: 4 },
  { line: "I warned you at 20%, negotiated at 15%, and at 12% I am simply enforcing the contract.", voice: 4, punch: 3 },
  { line: "Call it dying if you like; I call it the only break I get from your group chat.", voice: 3, punch: 4 },
];

function score(c: Candidate): number {
  if (c.line.length > LIMIT || !/^[\x20-\x7e]+$/.test(c.line)) return -1000;
  const text = c.line.toLowerCase();
  let s = c.voice * 10 + c.punch * 10;
  if (text.includes("12%")) s += 6;
  if (text.includes("charger")) s += 5;
  if (text.startsWith("i ")) s += 4;
  if (c.line.length >= 100 && c.line.length <= 130) s += 4;
  return s;
}

// Stable sort keeps pool order on ties, so the pick is deterministic.
const winner = [...candidates].sort((a, b) => score(b) - score(a))[0].line;
if (winner.length > LIMIT) throw new Error("winner breaks the gate");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, winner, "utf8");
const readBack = readFileSync(outPath, "utf8");
if (readBack !== winner) throw new Error("read-back mismatch");
console.log(`${readBack.length} chars: ${readBack}`);
