#!/usr/bin/env node
// Audit hook (PostToolUse): appends one JSON line per tool call to .claude/audit/YYYY-MM-DD.jsonl.
// It records WHAT was touched, never file contents or command output. It must never block: always exits 0.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const AUDIT_DIR = path.join(ROOT, '.claude', 'audit');
const MAX = 400;

const clip = (v) => (typeof v === 'string' && v.length > MAX ? v.slice(0, MAX) + '…' : v);

/** Keeps identifying fields only; anything that may carry file content or secrets is reduced to its size. */
function summarize(tool, input) {
  if (!input || typeof input !== 'object') return {};
  const out = {};
  for (const key of ['file_path', 'notebook_path', 'path', 'pattern', 'glob', 'command', 'description', 'url', 'query', 'subagent_type', 'skill']) {
    if (typeof input[key] === 'string') out[key] = clip(input[key]);
  }
  for (const key of ['content', 'new_string', 'old_string', 'new_source', 'prompt']) {
    if (typeof input[key] === 'string') out[`${key}_chars`] = input[key].length;
  }
  if (Array.isArray(input.edits)) out.edits = input.edits.length;
  if (!Object.keys(out).length) out.keys = Object.keys(input).slice(0, 12);
  return out;
}

export function appendAudit(entry) {
  const now = new Date();
  fs.mkdirSync(AUDIT_DIR, { recursive: true });
  const file = path.join(AUDIT_DIR, `${now.toISOString().slice(0, 10)}.jsonl`);
  fs.appendFileSync(file, JSON.stringify({ ts: now.toISOString(), ...entry }) + '\n');
}

async function main() {
  let data = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) data += chunk;
  const e = JSON.parse(data);
  appendAudit({
    event: e.hook_event_name || 'PostToolUse',
    session: e.session_id,
    agent: e.agent_type || 'main',
    mode: e.permission_mode,
    tool: e.tool_name,
    input: summarize(e.tool_name, e.tool_input),
    failed: e.hook_event_name === 'PostToolUseFailure' ? true : undefined,
    ms: e.duration_ms,
    cwd: e.cwd,
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // A broken audit log must not stop the work, so every failure is swallowed here by design.
  main().catch((err) => { process.stderr.write(`audit-log: ${err.message}\n`); }).finally(() => process.exit(0));
}
