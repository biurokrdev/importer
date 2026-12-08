#!/usr/bin/env node
// Formatter hook (PostToolUse on file edits): formats ONLY the file the agent just changed, with the project's own
// formatter and configuration. It never touches other files and never blocks: always exits 0.
// Configuration: .claude/hooks/format.config.json (human-maintained).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { appendAudit } from './audit-log.mjs';

const HOOK_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HOOK_DIR, '..', '..');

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

/** Walks up from the file's directory (never above the repository root) until `probe` returns a value. */
function findUp(startDir, probe) {
  let dir = startDir;
  for (;;) {
    const hit = probe(dir);
    if (hit) return hit;
    const parent = path.dirname(dir);
    if (dir === ROOT || parent === dir || !slash(dir).toLowerCase().startsWith(slash(ROOT).toLowerCase())) return null;
    dir = parent;
  }
}

function runPrettier(file) {
  const pkgFile = findUp(path.dirname(file), (d) => {
    const p = path.join(d, 'node_modules', 'prettier', 'package.json');
    return fs.existsSync(p) ? p : null;
  });
  if (!pkgFile) return { skipped: 'prettier nie jest zainstalowany w projekcie' };
  const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
  const binRel = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin && (pkg.bin.prettier || Object.values(pkg.bin)[0]);
  if (!binRel) return { skipped: 'pakiet prettier bez pola bin' };
  const bin = path.join(path.dirname(pkgFile), binRel);
  // Spawned through node directly: no shell, so the file name cannot be interpreted as a command.
  const cwd = path.dirname(path.dirname(path.dirname(pkgFile)));
  return exec(process.execPath, [bin, '--write', '--log-level', 'warn', file], cwd, 30_000);
}

function runDotnetFormat(file) {
  const project = findUp(path.dirname(file), (d) => {
    const name = fs.readdirSync(d).find((f) => f.toLowerCase().endsWith('.csproj'));
    return name ? path.join(d, name) : null;
  });
  if (!project) return { skipped: 'nie znaleziono pliku .csproj' };
  const rel = slash(path.relative(path.dirname(project), file));
  return exec('dotnet', ['format', project, '--include', rel, '--no-restore'], path.dirname(project), 120_000);
}

function exec(command, args, cwd, timeout) {
  const r = spawnSync(command, args, { cwd, timeout, encoding: 'utf8', windowsHide: true });
  if (r.error) return { error: r.error.message };
  if (r.status !== 0) return { error: (r.stderr || r.stdout || `kod ${r.status}`).trim().slice(0, 300) };
  return { ok: true };
}

async function main() {
  let data = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) data += chunk;
  const e = JSON.parse(data);
  const raw = e.tool_input && (e.tool_input.file_path || e.tool_input.notebook_path);
  if (typeof raw !== 'string') return;

  const config = JSON.parse(fs.readFileSync(path.join(HOOK_DIR, 'format.config.json'), 'utf8'));
  if (!config.enabled) return;
  const file = path.resolve(e.cwd || ROOT, raw);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return;
  const rel = slash(path.relative(ROOT, file));
  if (rel.startsWith('..') || path.isAbsolute(rel)) return; // never format outside the repository
  if ((config.skip || []).some((g) => globToRegex(g).test(rel))) return;

  const ext = path.extname(file).toLowerCase();
  const before = fs.readFileSync(file);
  let tool, result;
  if (config.prettier?.enabled && config.prettier.extensions.includes(ext)) { tool = 'prettier'; result = runPrettier(file); }
  else if (config.dotnetFormat?.enabled && config.dotnetFormat.extensions.includes(ext)) { tool = 'dotnet format'; result = runDotnetFormat(file); }
  else return;

  const changed = result.ok && !before.equals(fs.readFileSync(file));
  appendAudit({ event: 'Format', session: e.session_id, agent: e.agent_type || 'main', tool, input: { file_path: rel }, changed, ...result });
  if (changed) {
    // Shown to the agent so it knows the on-disk content differs from what it wrote.
    console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: `Plik ${rel} został sformatowany przez ${tool} po zapisie. Przed kolejną edycją odczytaj go ponownie.` } }));
  }
}

// Formatting is a convenience: any failure is reported on stderr and the tool call stands.
main().catch((err) => { process.stderr.write(`format-changed: ${err.message}\n`); }).finally(() => process.exit(0));
