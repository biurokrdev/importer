#!/usr/bin/env node
// Guard hook: enforces the human-maintained deny lists in this directory before a tool call runs.
// Exit 2 blocks the call. Any internal error also blocks (fail closed): a broken guard must not mean "no guard".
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
const TOOL_DIR = '.claude';
// The guard protects itself: the lists, this script and the settings that wire it in.
const BUILTIN_PATHS = [
  ['readonly', '.claude/guard/', 'listy zakazów i strażnika zmienia tylko człowiek'],
  ['readonly', '.claude/hooks/', 'hooki zmienia tylko człowiek'],
  ['readonly', '.claude/audit/', 'dziennik audytu jest tylko do odczytu'],
  ['readonly', '.claude/settings.json', 'konfigurację hooków i uprawnień zmienia tylko człowiek'],
  ['readonly', '.claude/settings.local.json', 'konfigurację hooków i uprawnień zmienia tylko człowiek'],
  ['readonly', '~/.claude/settings.json', 'ustawienia użytkownika (w tym wyłącznik hooków) zmienia tylko człowiek'],
];
const WRITE_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);
const SYNC_SUPPORTED = true; // the path list can be mirrored into the tool's own permission rules

/** Turns the hook's stdin event into the neutral call the core evaluates. */
function toCall(event) {
  const tool = event.tool_name || '';
  const input = event.tool_input || {};
  const call = { tool, cwd: event.cwd || process.cwd(), session: event.session_id, agent: event.agent_type || 'main', paths: [], texts: [] };
  if (SHELL_TOOLS.has(tool)) { call.shellCommand = typeof input.command === 'string' ? input.command : ''; return call; }
  call.isWrite = WRITE_TOOLS.has(tool);
  call.paths = [input.file_path, input.notebook_path, input.path].filter((p) => typeof p === 'string');
  call.contentPath = input.file_path || input.notebook_path;
  call.texts = [input.content, input.new_string, input.new_source, ...(Array.isArray(input.edits) ? input.edits.map((e) => e && e.new_string) : [])];
  return call;
}

/** Returns the verdict to the host tool. Exit code 2 with the reason on stderr blocks the call. */
function finish(blockMessage) {
  if (blockMessage) { console.error(blockMessage); process.exit(2); }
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
    `ZABLOKOWANE przez strażnika (.claude/guard): ${what}.\n` +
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

// ---------- settings.json sync (second layer: built-in permission rules) ----------

function toPermissionPath(pattern) {
  let p = fromMsys(slash(pattern.trim())).replace(/^\.\//, '');
  const dir = p.endsWith('/');
  p = p.replace(/\/+$/, '');
  let out;
  if (p.startsWith('~/')) out = p;
  else if (/^[a-zA-Z]:\//.test(p)) out = '//' + p[0].toLowerCase() + p.slice(2);
  else if (p.startsWith('/')) out = '/' + p;
  else if (!p.includes('/')) out = '**/' + p;
  else out = '/' + p; // in project settings a single leading slash anchors at the project root
  return dir ? [out + '/**'] : [out, out + '/**'];
}

function sync() {
  if (!SYNC_SUPPORTED) { console.log('To narzędzie nie ma własnych reguł uprawnień do zsynchronizowania — listy egzekwuje sam strażnik.'); return; }
  const settingsFile = path.join(ROOT, TOOL_DIR, 'settings.json');
  const stateFile = path.join(GUARD_DIR, '.synced.json');
  const settings = JSON.parse(fs.readFileSync(settingsFile, 'utf8'));
  const previous = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : [];
  const generated = [];
  for (const r of loadPathRules()) {
    for (const p of toPermissionPath(r.pattern)) {
      if (r.mode === 'deny') generated.push(`Read(${p})`);
      generated.push(`Edit(${p})`);
    }
  }
  settings.permissions ??= {};
  const kept = (settings.permissions.deny ?? []).filter((x) => !previous.includes(x) && !generated.includes(x));
  settings.permissions.deny = [...kept, ...generated];
  fs.writeFileSync(settingsFile, JSON.stringify(settings, null, 2) + '\n');
  fs.writeFileSync(stateFile, JSON.stringify(generated, null, 2) + '\n');
  console.log(`settings.json: ${generated.length} reguł deny wygenerowanych z forbidden-paths.txt (${kept.length} ręcznych zachowanych).`);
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
  if (args[0] === '--sync') return sync();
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
    console.error('Użycie: guard.mjs --check <read|edit|shell> <ścieżka|polecenie> | --check-content <plik> <tekst> | --list | --sync');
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
