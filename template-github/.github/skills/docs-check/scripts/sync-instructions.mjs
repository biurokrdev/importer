#!/usr/bin/env node
// Writes the human-maintained prohibition lists as an instruction file, so the same rules also reach the model as text:
//   .github/guard/forbidden-*.txt   -> .github/instructions/forbidden.instructions.md
// Usage: node .github/skills/docs-check/scripts/sync-instructions.mjs [--check]
// --check writes nothing and exits 1 when a generated file is missing or stale.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, rel, read, exists, walk } from './lib.mjs';

const OUT_DIR = path.join(ROOT, '.github', 'instructions');
const HEADER = '<!-- PLIK GENEROWANY — nie edytuj. Źródło: {source}. Odśwież: node .github/skills/docs-check/scripts/sync-instructions.mjs -->';
const check = process.argv.includes('--check');
const outputs = new Map();

// ---- prohibitions ----
function entries(fileName) {
  const file = path.join(ROOT, '.github', 'guard', fileName);
  if (!exists(file)) return [];
  return read(file).split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => {
    const i = l.indexOf('##');
    return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + 2).trim()];
  });
}
const row = (a, b) => `| \`${a.replace(/\|/g, '\\|').replace(/`/g, "'")}\` | ${b || '—'} |`;
const paths = entries('forbidden-paths.txt');
const commands = entries('forbidden-commands.txt');
const content = entries('forbidden-content.txt').filter(([body]) => !/^allow\s/i.test(body));
outputs.set(path.join(OUT_DIR, 'forbidden.instructions.md'), [
  '---',
  'applyTo: "**"',
  '---',
  HEADER.replace('{source}', '.github/guard/forbidden-*.txt'),
  '',
  '# Zakazy ustawione przez człowieka',
  '',
  'Poniższych zakazów nie wolno złamać ani obejść innym narzędziem, inną ścieżką lub innym zapisem polecenia.',
  'Jeżeli zadanie wymaga zakazanej czynności — zatrzymaj się i poproś użytkownika. Plików w `.github/guard/`,',
  '`.github/hooks/` oraz `.github/settings*.json` nie edytuj. Zakazy niesprawdzalne automatem: `NO-*` w',
  '[.ai/30-standards/FORBIDDEN.md](../../.ai/30-standards/FORBIDDEN.md).',
  '',
  '## Lokalizacje',
  '',
  '`deny` — nie czytaj, nie zmieniaj, nie przeszukuj. `readonly` — wolno czytać, nie wolno zmieniać.',
  '',
  '| Tryb i wzorzec | Powód |',
  '|---|---|',
  ...paths.map(([a, b]) => row(a.replace(/\s+/, ' '), b)),
  '',
  '## Polecenia terminala, których nie uruchamiasz',
  '',
  '| Polecenie lub wzorzec | Powód |',
  '|---|---|',
  ...commands.map(([a, b]) => row(a, b)),
  '',
  '## Treść, której nie zapisujesz w plikach',
  '',
  '| Pliki :: wzorzec | Powód |',
  '|---|---|',
  ...content.map(([a, b]) => row(a.replace(/\s+::\s+/, ' :: '), b)),
  '',
].join('\n'));

// ---- write or compare ----
const stale = [];
for (const [file, text] of outputs) {
  const current = exists(file) ? read(file).replace(/\r\n/g, '\n') : null;
  if (current === text) continue;
  stale.push(rel(file));
  if (!check) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); }
}
// Generated files whose source disappeared.
for (const file of walk(OUT_DIR, (f) => f.endsWith('.instructions.md'))) {
  if (outputs.has(file) || !read(file).includes('PLIK GENEROWANY')) continue;
  stale.push(`${rel(file)} (źródło usunięte)`);
  if (!check) fs.rmSync(file);
}

if (check) {
  if (stale.length) { console.log(`Instrukcja z listą zakazów nieaktualna: ${stale.join(', ')} — uruchom sync-instructions.mjs`); process.exit(1); }
  console.log(`Instrukcja z listą zakazów aktualna (${outputs.size} plików).`);
} else {
  console.log(stale.length ? `Zaktualizowano: ${stale.join(', ')}` : `Bez zmian (${outputs.size} plików aktualnych).`);
}
