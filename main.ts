// CSV field counter: for each line of the input file, write how many fields it holds.
// Commas outside double-quoted sections separate fields; "" inside a quoted section is one
// literal quote; an unclosed quote runs to the end of the line.
// Reads  $MAKEFUN_INPUT_DIR/<id>.in  (default /input/<id>.in)
// Writes $MAKEFUN_OUTPUT_DIR/<id>.out (default /output/<id>.out)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR || '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function countFields(line: string): number {
  if (line.length === 0) return 1; // an empty line has one (empty) field
  let fields = 1;
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') { i++; }      // escaped "" -> literal quote
        else { inQuotes = false; }             // closing quote
      }
    } else {
      if (ch === '"') inQuotes = true;         // opening quote
      else if (ch === ',') fields++;
    }
  }
  return fields;
}

function splitLines(text: string): string[] {
  const norm = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const parts = norm.split('\n');
  if (parts.length && parts[parts.length - 1] === '') parts.pop();
  return parts;
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const inputs = existsSync(INPUT_DIR) ? readdirSync(INPUT_DIR).filter((f) => f.endsWith('.in')) : [];
for (const f of inputs) {
  const id = f.slice(0, -'.in'.length);
  const text = readFileSync(join(INPUT_DIR, f), 'utf8');
  const lines = splitLines(text);
  const out = lines.map(countFields).join('\n') + (lines.length ? '\n' : '');
  writeFileSync(join(OUTPUT_DIR, `${id}.out`), out, 'utf8');
  console.log(`${id}: ${lines.length} lines`);
}
