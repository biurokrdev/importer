#!/usr/bin/env node
// Generates GitHub Copilot instruction files from the single sources of truth:
//   .claude/rules/*.md              -> .github/instructions/<name>.instructions.md   (path-scoped rules)
//   .claude/guard/forbidden-*.txt   -> .github/instructions/forbidden.instructions.md (prohibitions, as text)
// Usage: node .claude/skills/docs-check/scripts/sync-instructions.mjs [--check]
// --check writes nothing and exits 1 when a generated file is missing or stale.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, rel, read, exists, walk, parseFrontmatter, toList } from './lib.mjs';

const OUT_DIR = path.join(ROOT, '.github', 'instructions');
const HEADER = '<!-- PLIK GENEROWANY — nie edytuj. Źródło: {source}. Odśwież: node .claude/skills/docs-check/scripts/sync-instructions.mjs -->';
const check = process.argv.includes('--check');
const outputs = new Map();

// ---- path-scoped rules ----
for (const file of walk(path.join(ROOT, '.claude', 'rules'), (f) => f.endsWith('.md'))) {
  const { meta, body } = parseFrontmatter(read(file));
  const globs = toList(meta.paths);
  // Copilot resolves Markdown links in instruction files, so repository paths become links.
  const converted = body.replace(/`(\.ai\/[\w./-]+\.md)`/g, '[$1](../../$1)').trim();
  const name = path.basename(file, '.md');
  outputs.set(path.join(OUT_DIR, `${name}.instructions.md`), [
    '---',
    `applyTo: "${globs.length ? globs.join(',') : '**'}"`,
    '---',
    HEADER.replace('{source}', rel(file)),
    '',
    converted,
    '',
  ].join('\n'));
}

// ---- prohibitions (Copilot has no blocking hook, so the lists are passed as instructions) ----
function entries(fileName) {
  const file = path.join(ROOT, '.claude', 'guard', fileName);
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
  HEADER.replace('{source}', '.claude/guard/forbidden-*.txt'),
  '',
  '# Zakazy ustawione przez człowieka',
  '',
  'Poniższych zakazów nie wolno złamać ani obejść innym narzędziem, inną ścieżką lub innym zapisem polecenia.',
  'Jeżeli zadanie wymaga zakazanej czynności — zatrzymaj się i poproś użytkownika. Plików w `.claude/guard/`,',
  '`.claude/hooks/` oraz `.claude/settings*.json` nie edytuj. Zakazy niesprawdzalne automatem: `NO-*` w',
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
  if (stale.length) { console.log(`Instrukcje Copilota nieaktualne: ${stale.join(', ')} — uruchom sync-instructions.mjs`); process.exit(1); }
  console.log(`Instrukcje Copilota aktualne (${outputs.size} plików).`);
} else {
  console.log(stale.length ? `Zaktualizowano: ${stale.join(', ')}` : `Bez zmian (${outputs.size} plików aktualnych).`);
}
