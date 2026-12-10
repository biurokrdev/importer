#!/usr/bin/env node
// Audit hook (postToolUse): appends one JSON line per tool call to .github/audit/YYYY-MM-DD.jsonl.
// It records WHAT was touched, never file contents or command output. It must never block: always exits 0.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const AUDIT_DIR = path.join(ROOT, '.github', 'audit');
const MAX = 400;
const IDENTIFYING = /path|file|uri|command|cmd|pattern|glob|query|url|description|name|agent|skill/i;

/** Keeps short identifying values; anything that may carry file content or secrets is reduced to its size. */
function summarize(value, key = '', out = {}) {
  if (typeof value === 'string') {
    const short = value.length <= MAX && !/[\r\n]/.test(value);
    if (short && IDENTIFYING.test(key)) out[key] = value;
    else out[`${key || 'value'}_chars`] = (out[`${key || 'value'}_chars`] || 0) + value.length;
  } else if (Array.isArray(value)) value.forEach((v) => summarize(v, key, out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) summarize(v, k, out);
  return out;
}

async function main() {
  let data = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) data += chunk;
  const e = JSON.parse(data);
  let args = e.toolArgs ?? e.tool_input ?? {};
  if (typeof args === 'string') { try { args = JSON.parse(args); } catch { args = { value: args }; } }
  const now = new Date();
  fs.mkdirSync(AUDIT_DIR, { recursive: true });
  fs.appendFileSync(path.join(AUDIT_DIR, `${now.toISOString().slice(0, 10)}.jsonl`), JSON.stringify({
    ts: now.toISOString(), event: 'postToolUse', session: e.sessionId ?? e.session_id,
    tool: e.toolName ?? e.tool_name, input: summarize(args), cwd: e.cwd,
  }) + '\n');
}

// A broken audit log must not stop the work, so every failure is swallowed here by design.
main().catch((err) => { process.stderr.write(`audit-log: ${err.message}\n`); }).finally(() => { console.log('{}'); process.exit(0); });
