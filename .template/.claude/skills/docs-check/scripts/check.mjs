#!/usr/bin/env node
// Deterministic consistency check of the project memory (.ai/) and the agent configuration (.claude/, .github/).
// Usage: node .claude/skills/docs-check/scripts/check.mjs [--json]
// Exit code: 0 = no errors, 1 = errors found. Warnings never fail the run.
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ROOT, AI, rel, read, exists, walk, lineCount, slash, parseFrontmatter, toList } from './lib.mjs';

const errors = [], warnings = [], info = [];
const err = (check, msg) => errors.push({ check, msg });
const warn = (check, msg) => warnings.push({ check, msg });

const isMd = (f) => f.toLowerCase().endsWith('.md');
const aiFiles = walk(AI, isMd);
const configFiles = [
  ...walk(path.join(ROOT, '.claude'), (f) => /\.(md|txt)$/i.test(f)),
  ...walk(path.join(ROOT, '.github'), isMd),
  ...['CLAUDE.md', 'AGENTS.md', 'README.md'].map((f) => path.join(ROOT, f)).filter(exists),
];
const allDocs = [...aiFiles, ...configFiles];
const PREFIXES = 'NO|AI|ARCH|API|DB|CODE|BE|FE|TEST|SEC|DOC|OPS|OBS|TOK|KN|BR';

// ---- 1. size budgets (source of truth: the table in DOCS_GOVERNANCE.md) ----
function checkBudgets() {
  const gov = path.join(AI, '30-standards', 'DOCS_GOVERNANCE.md');
  if (!exists(gov)) return err('budżety', 'brak .ai/30-standards/DOCS_GOVERNANCE.md');
  const rows = [];
  for (const line of read(gov).split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length < 4) continue;
    const limit = /(\d+)\s+linii/.exec(cells[2]);
    if (!limit) continue;
    const target = /`([^`]+)`/.exec(cells[1]);
    let files = [];
    if (/^ADR\b/.test(cells[1])) files = walk(path.join(AI, '60-decisions'), (f) => /ADR-\d{4}.*\.md$/i.test(f));
    else if (target && target[1].endsWith('/')) files = walk(path.join(AI, target[1]), isMd);
    else if (target) files = [exists(path.join(ROOT, target[1])) ? path.join(ROOT, target[1]) : path.join(AI, target[1])].filter(exists);
    for (const f of files) rows.push({ file: rel(f), lines: lineCount(read(f)), limit: Number(limit[1]) });
  }
  if (!rows.length) return err('budżety', 'nie udało się odczytać tabeli budżetów z DOCS_GOVERNANCE.md');
  for (const r of rows) if (r.lines > r.limit) err('budżety', `${r.file}: ${r.lines} linii, limit ${r.limit} (DOC-03)`);
  info.push({ check: 'budżety', rows: rows.sort((a, b) => b.lines / b.limit - a.lines / a.limit).slice(0, 8) });
}

// ---- 2. rule identifiers: every cited ID must be defined exactly once ----
function checkRuleIds() {
  const defined = new Map();
  const defRe = new RegExp(`^\\|\\s*((?:${PREFIXES})-\\d{2,3})\\s*\\|`);
  for (const f of aiFiles) {
    for (const line of read(f).split('\n')) {
      const m = defRe.exec(line);
      if (!m) continue;
      if (defined.has(m[1])) err('reguły', `${m[1]} zdefiniowana dwa razy: ${defined.get(m[1])} i ${rel(f)}`);
      else defined.set(m[1], rel(f));
    }
  }
  const refRe = new RegExp(`\\b(?:${PREFIXES})-\\d{2,3}\\b`, 'g');
  for (const f of allDocs) {
    const missing = new Set((read(f).match(refRe) || []).filter((id) => !defined.has(id) && !/^BR-/.test(id)));
    for (const id of missing) err('reguły', `${rel(f)} cytuje ${id}, której nie definiuje żaden plik w .ai/`);
  }
  info.push({ check: 'reguły', defined: defined.size });
}

// ---- 3. INDEX.md <-> files ----
function checkIndex() {
  const indexFile = path.join(AI, 'INDEX.md');
  if (!exists(indexFile)) return err('indeks', 'brak .ai/INDEX.md');
  const index = read(indexFile);
  const exempt = (r) => r === 'INDEX.md' || r.startsWith('templates/') || r.startsWith('50-state/archive/') || /^60-decisions\/ADR-/.test(r) || r.startsWith('65-knowledge/notes/');
  for (const f of aiFiles) {
    const r = slash(path.relative(AI, f));
    if (!exempt(r) && !index.includes(r)) err('indeks', `.ai/${r} nie ma wpisu w INDEX.md (DOC-06)`);
  }
}

// ---- 4. ADR register ----
function checkAdrs() {
  const dir = path.join(AI, '60-decisions');
  const readme = path.join(dir, 'README.md');
  if (!exists(readme)) return err('adr', 'brak .ai/60-decisions/README.md');
  const text = read(readme);
  const seen = new Map();
  for (const f of walk(dir, (x) => /ADR-\d{4}.*\.md$/i.test(x))) {
    const name = path.basename(f);
    const num = /ADR-(\d{4})/.exec(name)[1];
    if (seen.has(num)) err('adr', `numer ${num} użyty dwa razy: ${seen.get(num)} i ${name} (DOC-04)`);
    seen.set(num, name);
    if (!text.includes(name)) err('adr', `${name} nie ma wpisu w indeksie 60-decisions/README.md (DOC-04)`);
  }
  info.push({ check: 'adr', count: seen.size });
}

// ---- 5. references to files, agents and skills ----
function checkReferences() {
  const pathRe = /(?:\.ai\/|\.claude\/)?(?:00-start|10-product|20-architecture|30-standards|40-operations|50-state|60-decisions|70-reference|templates|agents|skills|rules|guard|hooks)\/[\w./-]+\.(?:md|mjs|txt|json)/g;
  const agents = new Set(walk(path.join(ROOT, '.claude', 'agents'), isMd).map((f) => path.basename(f, '.md')));
  const skills = new Set(walk(path.join(ROOT, '.claude', 'skills'), (f) => path.basename(f) === 'SKILL.md').map((f) => path.basename(path.dirname(f))));
  for (const f of allDocs) {
    const text = read(f);
    for (const ref of new Set(text.match(pathRe) || [])) {
      if (/NNNN|RRRR|MMMM|\{\{/.test(ref)) continue; // placeholder patterns, not real files
      const bare = ref.replace(/^\.ai\/|^\.claude\//, '');
      const candidates = [path.join(ROOT, ref), path.join(AI, bare), path.join(ROOT, '.claude', bare), path.join(path.dirname(f), ref)];
      if (!candidates.some(exists)) err('odnośniki', `${rel(f)} → ${ref} nie istnieje`);
    }
    for (const m of text.matchAll(/`((?:[a-z]+-)+(?:guardian|reviewer|keeper)|test-engineer-[a-z]+)`/g)) {
      if (!agents.has(m[1])) err('odnośniki', `${rel(f)} → agent ${m[1]} nie istnieje`);
    }
    for (const m of text.matchAll(/`\/([a-z]+(?:-[a-z]+)+)`/g)) {
      if (!skills.has(m[1])) err('odnośniki', `${rel(f)} → skill /${m[1]} nie istnieje`);
    }
  }
  info.push({ check: 'odnośniki', agents: agents.size, skills: skills.size });
}

// ---- 6. unfilled placeholders and unresolved markers ----
function checkPlaceholders() {
  let total = 0;
  const perFile = [];
  for (const f of aiFiles.concat(['CLAUDE.md', 'AGENTS.md'].map((x) => path.join(ROOT, x)).filter(exists))) {
    if (slash(f).includes('/templates/')) continue;
    const n = (read(f).match(/\{\{[^}]+\}\}/g) || []).length;
    if (n) { total += n; perFile.push({ file: rel(f), count: n }); }
  }
  if (total) warn('znaczniki', `${total} niewypełnionych znaczników {{...}} w ${perFile.length} plikach (uruchom /bootstrap-ai)`);
  info.push({ check: 'znaczniki', total, top: perFile.sort((a, b) => b.count - a.count).slice(0, 5) });
}

// ---- 7. generated Copilot instructions are in sync with their sources ----
function checkGenerated() {
  const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'sync-instructions.mjs');
  const r = spawnSync(process.execPath, [script, '--check'], { encoding: 'utf8' });
  if (r.status !== 0) err('copilot', (r.stdout + r.stderr).trim() || 'instrukcje w .github/ są nieaktualne — uruchom sync-instructions.mjs');
}

// ---- 8. knowledge notes: recallable only when well-formed ----
function checkNotes() {
  const notes = walk(path.join(AI, '65-knowledge', 'notes'), isMd);
  const names = new Map();
  for (const f of notes) {
    const { meta } = parseFrontmatter(read(f));
    const r = rel(f);
    if (typeof meta.description !== 'string' || !meta.description.trim()) err('notatki', `${r}: brak pola description — notatka jest nieprzywoływalna (KN-02)`);
    else if (meta.description.length > 160) err('notatki', `${r}: description ma ${meta.description.length} znaków, limit 160 (KN-02)`);
    const globs = toList(meta.paths);
    if (!globs.length) warn('notatki', `${r}: brak paths — notatka pojawi się tylko przy wyszukiwaniu po słowach`);
    if (globs.some((g) => /^\*\*\/\*(\.\*)?$/.test(g) || g === '**')) err('notatki', `${r}: wzorzec obejmujący wszystkie pliki jest zabroniony (KN-03)`);
    const name = typeof meta.name === 'string' ? meta.name : path.basename(f, '.md');
    if (names.has(name)) err('notatki', `nazwa „${name}” użyta w ${names.get(name)} i ${r}`);
    names.set(name, r);
  }
  info.push({ check: 'notatki', count: notes.length });
}

// ---- 9. estimated cost of the context loaded in every session ----
function checkStartCost() {
  const always = ['AGENTS.md', 'CLAUDE.md'].map((f) => path.join(ROOT, f)).filter(exists);
  for (const f of walk(path.join(ROOT, '.claude', 'rules'), isMd)) {
    if (!toList(parseFrontmatter(read(f)).meta.paths).length) always.push(f); // rules without paths load at launch
  }
  const startReads = ['00-start/PROJECT_CONTEXT.md', '50-state/CURRENT_STATE.md', '50-state/TASK_HANDOFF.md'].map((f) => path.join(AI, f)).filter(exists);
  // Rough estimate: Polish prose and Markdown average about three characters per token.
  const tokens = (files) => Math.ceil(files.reduce((n, f) => n + read(f).length, 0) / 3);
  const loaded = tokens(always), read1 = tokens(startReads);
  info.push({ check: 'start', loaded, read: read1, total: loaded + read1 });
  if (loaded + read1 > 8000) warn('start', `szacowany koszt startu sesji ${loaded + read1} tokenów przekracza 8000 — odchudź półkę gorącą (TOK-07)`);
}

for (const check of [checkBudgets, checkRuleIds, checkIndex, checkAdrs, checkReferences, checkPlaceholders, checkGenerated, checkNotes, checkStartCost]) {
  try { check(); } catch (e) { err(check.name, `kontrola przerwana: ${e.message}`); }
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ ok: errors.length === 0, errors, warnings, info }, null, 2));
} else {
  for (const e of errors) console.log(`BŁĄD   [${e.check}] ${e.msg}`);
  for (const w of warnings) console.log(`UWAGA  [${w.check}] ${w.msg}`);
  const budgets = info.find((i) => i.check === 'budżety');
  if (budgets) {
    console.log('\nNajbliżej limitu:');
    for (const r of budgets.rows) console.log(`  ${String(r.lines).padStart(4)} / ${String(r.limit).padEnd(4)} ${r.file}`);
  }
  const start = info.find((i) => i.check === 'start');
  const notesInfo = info.find((i) => i.check === 'notatki');
  if (start) console.log(`\nKoszt startu sesji (szacunek): ~${start.total} tokenów = instrukcje zawsze ładowane ~${start.loaded} + pliki startowe ~${start.read}`);
  if (notesInfo) console.log(`Notatki w pamięci tematycznej: ${notesInfo.count} (czytane na żądanie, koszt startu 0)`);
  const ids = info.find((i) => i.check === 'reguły');
  console.log(`\nReguły zdefiniowane: ${ids ? ids.defined : '?'} · pliki .ai: ${aiFiles.length} · błędy: ${errors.length} · uwagi: ${warnings.length}`);
  console.log(errors.length ? 'WYNIK: FAIL' : 'WYNIK: PASS');
}
process.exit(errors.length ? 1 : 0);
