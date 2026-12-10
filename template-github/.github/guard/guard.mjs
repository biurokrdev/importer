#!/usr/bin/env node
// Guard hook: enforces the human-maintained deny lists in this directory before a tool call runs.
// A "deny" verdict on stdout blocks the call. Any internal error also denies (fail closed): a broken guard must not mean "no guard".
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GUARD_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(GUARD_DIR, '..', '..');
const FILES = {
  paths: path.join(GUARD_DIR, 'forbidden-paths.txt'),
  commands: path.join(GUARD_DIR, 'forbidden-commands.txt'),
  content: path.join(GUARD_DIR, 'forbidden-content.txt'),
};
// ===== TOOL ADAPTER BEGIN =====
// Everything that depends on the host tool lives in this block: where the configuration sits, how a tool call
// arrives on stdin and how a verdict is returned. The rest of the file is tool-neutral.
const TOOL_DIR = '.github';
// The guard protects itself: the lists, this script and the files that wire it in.
const BUILTIN_PATHS = [
  ['readonly', '.github/guard/', 'listy zakazów i strażnika zmienia tylko człowiek'],
  ['readonly', '.github/hooks/', 'hooki zmienia tylko człowiek'],
  ['readonly', '.github/audit/', 'dziennik audytu jest tylko do odczytu'],
  ['readonly', '.github/copilot/settings.json', 'ustawienia narzędzia zmienia tylko człowiek'],
  ['readonly', '.github/copilot/settings.local.json', 'ustawienia narzędzia zmienia tylko człowiek'],
  ['readonly', '~/.copilot/', 'ustawienia i hooki użytkownika zmienia tylko człowiek'],
];

// The names of the host's tools and of their arguments are not a documented contract, so nothing here depends on
// them: a call is classified by what its arguments look like, and every path-like or command-like value is checked.
const SHELL_TOOL = /bash|shell|terminal|powershell|execute|command|run_in/i;
const WRITE_TOOL = /edit|write|create|replace|insert|delete|remove|rename|move|apply|patch|notebook/i;
const PATH_KEY = /path|file|uri|dir|folder|target|source|destination/i;
const COMMAND_KEY = /^(command|cmd|script|commandline)$/i;
const TEXT_KEY = /content|text|new|code|patch|diff|source|replacement|value/i;

function strings(value, key = '', out = []) {
  if (typeof value === 'string') out.push([key, value]);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, key, out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) strings(v, k, out);
  return out;
}

const looksLikePath = (v) => v.length < 400 && !/[\r\n]/.test(v) && !/\s{2,}/.test(v) && (/[\\/]/.test(v) || /^[^\s]+\.[A-Za-z0-9]{1,12}$/.test(v));
const cleanPath = (v) => v.replace(/^file:\/\/\/?/i, (m) => (/^file:\/\/\/[A-Za-z]:/i.test(v) ? '' : '/'));

/** Turns the hook's stdin event into the neutral call the core evaluates. */
function toCall(event) {
  const tool = String(event.toolName ?? event.tool_name ?? '');
  let args = event.toolArgs ?? event.tool_input ?? {};
  if (typeof args === 'string') { try { args = JSON.parse(args); } catch { args = { value: args }; } }
  const all = strings(args);
  const call = { tool, cwd: event.cwd || process.cwd(), session: event.sessionId ?? event.session_id, agent: event.agentName ?? event.agent_type ?? 'main', paths: [], texts: [] };
  const commands = all.filter(([k]) => COMMAND_KEY.test(k)).map(([, v]) => v);
  if (commands.length || SHELL_TOOL.test(tool)) {
    call.shellCommand = (commands.length ? commands : all.map(([, v]) => v)).join('\n');
    return call;
  }
  call.isWrite = WRITE_TOOL.test(tool);
  call.paths = all.filter(([k, v]) => (PATH_KEY.test(k) && v.length < 400 && !/[\r\n]/.test(v)) || looksLikePath(v)).map(([, v]) => cleanPath(v));
  call.contentPath = call.paths[0];
  call.texts = call.isWrite ? all.filter(([k, v]) => TEXT_KEY.test(k) || /[\r\n]/.test(v)).map(([, v]) => v) : [];
  return call;
}

/** Returns the verdict to the host tool: one JSON object on stdout; "deny" blocks the call. */
function finish(blockMessage) {
  console.log(JSON.stringify(blockMessage ? { permissionDecision: 'deny', permissionDecisionReason: blockMessage } : {}));
  process.exit(0);
}
// ===== TOOL ADAPTER END =====
// First word of a shell command that only reads; anything else touching a readonly path is blocked.
const READ_VERBS = new Set(['cat', 'type', 'head', 'tail', 'less', 'more', 'ls', 'dir', 'wc', 'grep', 'rg', 'findstr',
  'file', 'stat', 'diff', 'get-content', 'gc', 'get-childitem', 'gci', 'get-item', 'select-string', 'test-path',
  'measure-object', 'resolve-path']);
const GIT_READ = new Set(['status', 'diff', 'log', 'show', 'blame', 'ls-files', 'grep', 'rev-parse', 'describe']);

class Blocked extends Error {}

// ---------- normalisation ----------

const slash = (p) => p.replace(/\\/g, '/');
/** Git Bash style /c/Users/... -> c:/Users/... */
const fromMsys = (p) => p.replace(/^\/([a-zA-Z])\//, '$1:/');
const isAbsolute = (p) => /^[a-zA-Z]:\//.test(p) || p.startsWith('/');

function normalizeTarget(raw, cwd) {
  let p = fromMsys(slash(String(raw).trim()));
  if (p === '~' || p.startsWith('~/')) p = slash(os.homedir()) + p.slice(1);
  let abs = path.resolve(cwd || ROOT, p);
  try { abs = fs.realpathSync.native(abs); } catch { /* target does not exist yet */ }
  abs = slash(abs);
  const relRaw = slash(path.relative(ROOT, abs));
  const inside = relRaw !== '' && !relRaw.startsWith('..') && !isAbsolute(relRaw);
  return { abs: abs.toLowerCase(), rel: inside ? relRaw.toLowerCase() : relRaw === '' ? '.' : null };
}

function globToRegexSource(glob) {
  let out = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*') {
      if (glob[i + 1] === '*') {
        i++;
        if (glob[i + 1] === '/') { i++; out += '(?:.*/)?'; } else out += '.*';
      } else out += '[^/]*';
    } else if (c === '?') out += '[^/]';
    else out += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return out;
}

/** Compiles a gitignore-like pattern into a predicate over a normalised target. */
function compilePathPattern(pattern) {
  let p = fromMsys(slash(pattern.trim())).toLowerCase();
  let absolute = false;
  if (p === '~' || p.startsWith('~/')) { p = slash(os.homedir()).toLowerCase() + p.slice(1); absolute = true; }
  else if (isAbsolute(p)) absolute = true;
  p = p.replace(/^\.\//, '').replace(/\/+$/, '');
  if (!p) throw new Error('pusty wzorzec ścieżki');
  const tail = '(?:/.*)?$'; // a matching name also covers everything beneath it
  if (absolute) {
    const re = new RegExp('^' + globToRegexSource(p) + tail);
    return (t) => re.test(t.abs);
  }
  if (!p.includes('/')) { // bare name: matches at any depth, inside or outside the repository
    const re = new RegExp('^(?:.*/)?' + globToRegexSource(p) + tail);
    return (t) => re.test(t.abs);
  }
  const re = new RegExp('^' + globToRegexSource(p) + tail);
  return (t) => t.rel !== null && re.test(t.rel);
}

// ---------- list loading ----------

function readLines(file) {
  if (!fs.existsSync(file)) throw new Error(`brak pliku listy: ${file}`);
  return fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)
    .map((text, i) => ({ text: text.trim(), line: i + 1, file: path.basename(file) }))
    .filter((l) => l.text && !l.text.startsWith('#'));
}

function splitReason(text) {
  const i = text.indexOf('##');
  return i < 0 ? [text.trim(), ''] : [text.slice(0, i).trim(), text.slice(i + 2).trim()];
}

function fail(l, msg) { throw new Error(`${l.file}:${l.line}: ${msg} — „${l.text}”`); }

function loadPathRules() {
  const rules = BUILTIN_PATHS.map(([mode, pattern, reason]) => ({ mode, pattern, reason, match: compilePathPattern(pattern), where: 'reguła wbudowana' }));
  for (const l of readLines(FILES.paths)) {
    const [body, reason] = splitReason(l.text);
    const m = /^(deny|readonly)\s+(.+)$/i.exec(body);
    if (!m) fail(l, 'oczekiwano „deny <wzorzec>” albo „readonly <wzorzec>”');
    try { rules.push({ mode: m[1].toLowerCase(), pattern: m[2].trim(), reason, match: compilePathPattern(m[2]), where: `${l.file}:${l.line}` }); }
    catch (e) { fail(l, e.message); }
  }
  return rules;
}

function loadCommandRules() {
  return readLines(FILES.commands).map((l) => {
    const [body, reason] = splitReason(l.text);
    const where = `${l.file}:${l.line}`;
    if (/^re:/i.test(body)) {
      try { return { whole: true, re: new RegExp(body.slice(3).trim(), 'i'), text: body, reason, where }; }
      catch (e) { fail(l, `błędny regex: ${e.message}`); }
    }
    const tokens = body.split(/\s+/).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    // Tokens in order within one command; other arguments may sit between them.
    const re = new RegExp('(?:^|[\\s"\'(])' + tokens.join('(?:\\s+\\S+)*?\\s+') + '(?=[\\s"\')=]|$)', 'i');
    return { whole: false, re, text: body, reason, where };
  });
}

function loadContentRules() {
  const deny = [], allow = [];
  for (const l of readLines(FILES.content)) {
    const [body, reason] = splitReason(l.text);
    const m = /^(allow\s+)?(\S+)\s+::\s+(.+)$/i.exec(body);
    if (!m) fail(l, 'oczekiwano „<wzorzec plików> :: <regex>”');
    let rule;
    try { rule = { match: compilePathPattern(m[2]), re: new RegExp(m[3].trim(), 'im'), reason, where: `${l.file}:${l.line}` }; }
    catch (e) { fail(l, e.message); }
    (m[1] ? allow : deny).push(rule);
  }
  return { deny, allow };
}

// ---------- checks ----------

function block(what, rule) {
  throw new Blocked(
    `ZABLOKOWANE przez strażnika (.github/guard): ${what}.\n` +
    `Powód: ${rule.reason || 'pozycja na liście zakazów'}. Reguła: ${rule.where}.\n` +
    'To zakaz ustawiony przez człowieka. Nie obchodź go innym narzędziem, inną ścieżką ani innym zapisem polecenia (AI-15). ' +
    'Jeżeli zadanie tego wymaga, zatrzymaj się i poproś użytkownika, żeby wykonał tę czynność sam albo zmienił listę.');
}

function checkPath(raw, cwd, isWrite, pathRules, label) {
  if (typeof raw !== 'string' || !raw.trim()) return;
  const t = normalizeTarget(raw, cwd);
  for (const r of pathRules) {
    if (!r.match(t)) continue;
    if (r.mode === 'deny') block(`${label} „${raw}” — lokalizacja zakazana`, r);
    if (isWrite) block(`${label} „${raw}” — lokalizacja tylko do odczytu`, r);
  }
}

const splitSegments = (cmd) => cmd.split(/\r?\n|;|&&|\|\||\|/).map((s) => s.trim()).filter(Boolean);

function isReadOnlySegment(segment) {
  const words = segment.split(/\s+/);
  const verb = words[0].toLowerCase().replace(/\.exe$/, '');
  if (verb === 'git') return GIT_READ.has((words.find((w, i) => i > 0 && !w.startsWith('-')) || '').toLowerCase());
  return READ_VERBS.has(verb);
}

function checkShell(command, cwd, pathRules, commandRules) {
  if (typeof command !== 'string') return;
  const segments = splitSegments(command);
  for (const r of commandRules) {
    const hit = r.whole ? r.re.test(command) : segments.some((s) => r.re.test(s));
    if (hit) block(`polecenie pasuje do zakazu „${r.text}”`, r);
  }
  const redirects = /(^|[^0-9&])>{1,2}(?!&)/.test(command) || /\b(tee|out-file|set-content|add-content)\b/i.test(command);
  for (const segment of segments) {
    const readOnly = !redirects && isReadOnlySegment(segment);
    // Every path-looking token is tested, so a forbidden location cannot be reached through the shell instead.
    for (const token of segment.split(/[\s"'`=,;()<>]+/).filter(Boolean)) {
      if (/^-{1,2}[\w-]+$/.test(token)) continue;
      const t = normalizeTarget(token.replace(/^@/, ''), cwd);
      for (const r of pathRules) {
        if (!r.match(t)) continue;
        if (r.mode === 'deny') block(`polecenie odwołuje się do zakazanej lokalizacji „${token}”`, r);
        if (!readOnly) block(`polecenie może zmienić lokalizację tylko do odczytu „${token}”`, r);
      }
    }
  }
}

function checkContent(filePath, cwd, texts, contentRules) {
  if (typeof filePath !== 'string') return;
  const t = normalizeTarget(filePath, cwd);
  for (const text of texts) {
    if (typeof text !== 'string' || !text) continue;
    for (const r of contentRules.deny) {
      if (!r.match(t)) continue;
      const m = r.re.exec(text);
      if (!m) continue;
      if (contentRules.allow.some((a) => a.match(t) && a.re.test(m[0]))) continue;
      block(`zapis do „${filePath}” zawiera zakazaną treść „${m[0].slice(0, 80)}”`, r);
    }
  }
}

/** call: { tool, cwd, shellCommand?, paths[], isWrite, contentPath, texts[] } — see toCall() in the adapter. */
function evaluate(call) {
  const pathRules = loadPathRules();
  if (call.shellCommand !== undefined) return checkShell(call.shellCommand, call.cwd, pathRules, loadCommandRules());
  for (const p of call.paths) checkPath(p, call.cwd, call.isWrite, pathRules, call.tool);
  if (call.isWrite) checkContent(call.contentPath, call.cwd, call.texts, loadContentRules());
}

// ---------- audit trail of blocked calls ----------

let currentCall = null;
function logBlock(error) {
  if (!currentCall) return; // CLI checks are not agent activity
  try {
    const dir = path.join(ROOT, TOOL_DIR, 'audit');
    fs.mkdirSync(dir, { recursive: true });
    const now = new Date();
    const target = currentCall.shellCommand !== undefined ? currentCall.shellCommand.slice(0, 400) : currentCall.paths[0];
    fs.appendFileSync(path.join(dir, `${now.toISOString().slice(0, 10)}.jsonl`), JSON.stringify({
      ts: now.toISOString(), event: 'Blocked', session: currentCall.session, agent: currentCall.agent,
      tool: currentCall.tool, target, reason: error.message.split('\n').slice(0, 2).join(' '),
    }) + '\n');
  } catch { /* the audit trail must never change the guard's verdict */ }
}

// ---------- entry points ----------

function runCli(args) {
  if (args[0] === '--list') {
    for (const r of loadPathRules()) console.log(`${r.mode.padEnd(8)} ${r.pattern}  (${r.where})`);
    for (const r of loadCommandRules()) console.log(`command  ${r.text}  (${r.where})`);
    const c = loadContentRules();
    console.log(`content  ${c.deny.length} zakazów, ${c.allow.length} wyjątków`);
    return;
  }
  // The CLI speaks in neutral kinds (read / edit / shell) and also accepts the host tool's own names.
  const base = { cwd: process.cwd(), paths: [], texts: [] };
  let call;
  if (args[0] === '--check' && args.length >= 3) {
    const kind = args[1].toLowerCase(), value = args.slice(2).join(' ');
    if (/shell|bash|powershell|terminal/.test(kind)) call = { ...base, tool: args[1], shellCommand: value };
    else call = { ...base, tool: args[1], paths: [value], contentPath: value, isWrite: /edit|write/.test(kind) };
  } else if (args[0] === '--check-content' && args.length >= 3) {
    call = { ...base, tool: 'edit', paths: [args[1]], contentPath: args[1], isWrite: true, texts: [args.slice(2).join(' ')] };
  } else {
    console.error('Użycie: guard.mjs --check <read|edit|shell> <ścieżka|polecenie> | --check-content <plik> <tekst> | --list');
    process.exit(64);
  }
  evaluate(call);
  console.log('DOZWOLONE');
}

function readStdin() {
  return new Promise((resolve, reject) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => { data += c; });
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', reject);
  });
}

const cliArgs = process.argv.slice(2);
try {
  if (cliArgs.length) { runCli(cliArgs); process.exit(0); }
  currentCall = toCall(JSON.parse(await readStdin()));
  evaluate(currentCall);
} catch (e) {
  logBlock(e);
  const message = e instanceof Blocked ? e.message
    : `ZABLOKOWANE: strażnik ${TOOL_DIR}/guard nie mógł ocenić wywołania (${e.message}). ` +
      'Listy zakazów naprawia człowiek; do tego czasu wywołania są blokowane.';
  // From the command line the verdict is always text on stderr and exit code 2; from a hook the adapter decides.
  if (cliArgs.length) { console.error(message); process.exit(2); }
  finish(message);
}
finish(null);
