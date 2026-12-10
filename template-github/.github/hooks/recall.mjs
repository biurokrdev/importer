#!/usr/bin/env node
// Knowledge recall. Notes live in .ai/65-knowledge/notes/*.md; only their one-line descriptions ever enter the context.
//
// Hook mode (postToolUse, JSON on stdin): when the touched file matches a note's `paths`,
//   the note's one-liner is injected as additional context — once per session per note. Never blocks (exit 0).
// CLI mode:
//   node .github/hooks/recall.mjs <słowo> [słowo...]   keyword search, best matches first
//   node .github/hooks/recall.mjs --path src/Api/X.cs  notes scoped to a file
//   node .github/hooks/recall.mjs --list               every note, one line each
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const NOTES_DIR = path.join(ROOT, '.ai', '65-knowledge', 'notes');
const MAX_HOOK_NOTES = 4;
const MAX_CLI_NOTES = 8;

const slash = (p) => p.replace(/\\/g, '/');

function globToRegex(glob) {
  let out = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') { i++; if (glob[i + 1] === '/') { i++; out += '(?:.*/)?'; } else out += '.*'; }
    else if (c === '*') out += '[^/]*';
    else out += c.replace(/[.+^${}()|[\]\\?]/g, '\\$&');
  }
  return new RegExp('^' + out + '$', 'i');
}

function loadNotes() {
  if (!fs.existsSync(NOTES_DIR)) return [];
  return fs.readdirSync(NOTES_DIR).filter((f) => f.endsWith('.md')).map((f) => {
    const text = fs.readFileSync(path.join(NOTES_DIR, f), 'utf8').replace(/^﻿/, '');
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
    const meta = {};
    let key = null;
    for (const line of (m ? m[1] : '').split(/\r?\n/)) {
      const item = /^\s+-\s+(.*)$/.exec(line), pair = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
      const clean = (s) => s.trim().replace(/^(["'])(.*)\1$/, '$2');
      if (item && key) (Array.isArray(meta[key]) ? meta[key] : (meta[key] = [])).push(clean(item[1]));
      else if (pair) { key = pair[1]; meta[key] = pair[2] === '' ? [] : clean(pair[2]); }
    }
    const list = (v) => (Array.isArray(v) ? v : typeof v === 'string' && v ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);
    return {
      file: `.ai/65-knowledge/notes/${f}`,
      name: typeof meta.name === 'string' ? meta.name : f.replace(/\.md$/, ''),
      description: typeof meta.description === 'string' ? meta.description : '',
      tags: list(meta.tags),
      paths: list(meta.paths).map((g) => ({ glob: g, re: globToRegex(g) })),
      body: m ? text.slice(m[0].length) : text,
    };
  });
}

const line = (n) => `- ${n.description || n.name} → ${n.file}`;

function forPath(notes, rel) {
  // A bare name such as "*.cs" should match at any depth, like in the other pattern lists of this template.
  return notes.filter((n) => n.paths.some((p) => p.re.test(rel) || (!p.glob.includes('/') && p.re.test(path.posix.basename(rel)))));
}

function search(notes, words) {
  const terms = words.map((w) => w.toLowerCase()).filter((w) => w.length > 1);
  return notes.map((n) => {
    const head = `${n.name} ${n.description} ${n.tags.join(' ')}`.toLowerCase();
    const body = n.body.toLowerCase();
    let score = 0;
    for (const t of terms) score += (head.includes(t) ? 3 : 0) + (body.includes(t) ? 1 : 0);
    return { n, score };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).map((x) => x.n);
}

function cli(args) {
  const notes = loadNotes();
  let hits;
  if (args[0] === '--list') hits = notes;
  else if (args[0] === '--path' && args[1]) hits = forPath(notes, slash(path.relative(ROOT, path.resolve(args[1]))));
  else hits = search(notes, args).slice(0, MAX_CLI_NOTES);
  console.log(hits.length ? hits.map(line).join('\n') : `Brak pasujących notatek (wszystkich: ${notes.length}).`);
}

/** The host's argument names are not a documented contract: take the first value that sits under a path-like key. */
function firstPath(args) {
  if (typeof args === 'string') { try { args = JSON.parse(args); } catch { return undefined; } }
  let found;
  (function scan(value, key) {
    if (found) return;
    if (typeof value === 'string') { if (/path|file|uri/i.test(key) && value.length < 400 && !/[\r\n]/.test(value)) found = value.replace(/^file:\/\/\/?(?=[A-Za-z]:)/i, ''); }
    else if (Array.isArray(value)) value.forEach((v) => scan(v, key));
    else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) scan(v, k);
  })(args, '');
  return found;
}

async function hook() {
  let data = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) data += chunk;
  const e = JSON.parse(data);
  const raw = firstPath(e.toolArgs ?? e.tool_input);
  if (typeof raw !== 'string') return;
  const rel = slash(path.relative(ROOT, path.resolve(e.cwd || ROOT, raw)));
  if (rel.startsWith('..') || rel.startsWith('.ai/65-knowledge/')) return;

  // Per-session memory of what was already shown, so a note costs tokens once, not on every file access.
  const stateFile = path.join(os.tmpdir(), `ai-recall-${String(e.sessionId ?? e.session_id ?? 'nosession').replace(/[^\w-]/g, '')}.json`);
  let shown = [];
  try { shown = JSON.parse(fs.readFileSync(stateFile, 'utf8')); } catch { /* first call in this session */ }
  const fresh = forPath(loadNotes(), rel).filter((n) => !shown.includes(n.file)).slice(0, MAX_HOOK_NOTES);
  if (!fresh.length) return;
  fs.writeFileSync(stateFile, JSON.stringify([...shown, ...fresh.map((n) => n.file)]));
  answered = true;
  console.log(JSON.stringify({ additionalContext: `Notatki z pamięci projektu dotyczące ${rel} (przeczytaj plik notatki, zanim zmienisz ten obszar):\n${fresh.map(line).join('\n')}` }));
}

let answered = false; // the host expects exactly one JSON object on stdout
const args = process.argv.slice(2);
if (args.length) { cli(args); process.exit(0); }
// Recall is an aid: a failure here must never stop the tool call.
hook().catch((err) => { process.stderr.write(`recall: ${err.message}\n`); }).finally(() => { if (!answered) console.log('{}'); process.exit(0); });
