#!/usr/bin/env node
// Collects everything needed to write a commit message in one compact report, so the model does not have to
// run several git commands and read a full diff. Read-only: it never stages, commits or changes files.
// Usage: node .github/skills/commit-message/scripts/collect.mjs [--all] [--max-lines N]
//   default  staged changes; when nothing is staged, falls back to the working tree and says so
//   --all    working tree changes (staged + unstaged + untracked names)
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const maxIdx = args.indexOf('--max-lines');
const MAX_TOTAL = maxIdx >= 0 ? Number(args[maxIdx + 1]) || 400 : 400;
const MAX_PER_FILE = 60;
// Files whose content says nothing about intent; only their names and sizes are reported.
const NOISE = /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|packages\.lock\.json)$|\.(min\.(js|css)|map|snap|svg|png|jpg|jpeg|gif|ico|pdf|docx|xlsx|zip|dll|exe)$|(^|\/)(dist|bin|obj|node_modules)\//i;
const SENSITIVE = /(^|\/)\.env(\.|$)|\.secrets\.json$|\.(pfx|pem|key)$|service-account.*\.json$|(^|\/)\.github\/audit\/.+\.jsonl$/i;

function git(...a) {
  const r = spawnSync('git', a, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error) { console.error(`Nie można uruchomić git: ${r.error.message}`); process.exit(2); }
  return r.status === 0 ? r.stdout.replace(/\r\n/g, '\n').trimEnd() : '';
}

if (git('rev-parse', '--is-inside-work-tree') !== 'true') { console.log('To nie jest repozytorium git.'); process.exit(1); }

let scope = args.includes('--all') ? 'working' : 'staged';
let diffArgs = scope === 'staged' ? ['--cached'] : ['HEAD'];
let numstat = git('diff', ...diffArgs, '--numstat', '-M');
let note = '';
if (scope === 'staged' && !numstat) {
  scope = 'working'; diffArgs = ['HEAD']; numstat = git('diff', 'HEAD', '--numstat', '-M');
  note = 'Nic nie jest w poczekalni (staged) — pokazuję zmiany z drzewa roboczego. Commit obejmie tylko to, co zostanie dodane przez git add.';
}

// numstat prints renames as "dir/{old => new}/file" or "old => new"; the diff needs the new path.
function renamedTo(p) {
  if (!p.includes(' => ')) return p;
  const braced = p.replace(/\{[^{}]* => ([^{}]*)\}/, '$1').replace(/\/\//g, '/');
  return braced.includes(' => ') ? braced.split(' => ')[1] : braced;
}

const files = numstat ? numstat.split('\n').map((l) => {
  const [add, del, ...rest] = l.split('\t');
  return { path: renamedTo(rest.join('\t')), add: add === '-' ? null : Number(add), del: del === '-' ? null : Number(del) };
}) : [];
const status = git('diff', ...diffArgs, '--name-status', '-M').split('\n').filter(Boolean);
const untracked = scope === 'working' ? git('ls-files', '--others', '--exclude-standard').split('\n').filter(Boolean) : [];

const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
const ticket = (/([A-Z][A-Z0-9]+-\d+)/.exec(branch) || /(?:^|\/)#?(\d{3,})(?=[-_])/.exec(branch) || [])[1] || '';
const subjects = git('log', '-15', '--pretty=%s').split('\n').filter(Boolean);
const conventional = subjects.filter((s) => /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([^)]+\))?!?: /.test(s)).length;

const out = [];
out.push(`# Dane do opisu commita`);
out.push(`Zakres: ${scope === 'staged' ? 'poczekalnia (staged)' : 'drzewo robocze'} · gałąź: ${branch}${ticket ? ` · identyfikator z gałęzi: ${ticket}` : ''}`);
if (note) out.push(`UWAGA: ${note}`);
if (!files.length && !untracked.length) { out.push('Brak zmian do opisania.'); console.log(out.join('\n')); process.exit(0); }

const sensitive = [...files.map((f) => f.path), ...untracked].filter((p) => SENSITIVE.test(p));
if (sensitive.length) out.push(`OSTRZEŻENIE: w zmianach są pliki wyglądające na wrażliwe — nie commituj ich: ${sensitive.join(', ')}`);

out.push('', `## Konwencja w historii (${subjects.length} ostatnich tematów; Conventional Commits: ${conventional}/${subjects.length})`);
out.push(...subjects.slice(0, 8).map((s) => `- ${s}`));

out.push('', `## Pliki (${files.length})`);
for (const s of status) {
  const [code, ...p] = s.split('\t');
  const f = files.find((x) => x.path.endsWith(p[p.length - 1])) || {};
  const size = f.add === null ? 'binarny' : `+${f.add ?? 0} −${f.del ?? 0}`;
  out.push(`- ${code[0]} ${p.join(' → ')} (${size})`);
}
if (untracked.length) out.push('', `## Nieśledzone (nie wejdą do commita bez git add): ${untracked.length}`, ...untracked.slice(0, 20).map((u) => `- ${u}`), ...(untracked.length > 20 ? [`- … i ${untracked.length - 20} kolejnych`] : []));

// Top-level areas help to notice a commit that mixes unrelated work.
const areas = [...new Set(files.map((f) => f.path.split('/').slice(0, 2).join('/')))];
out.push('', `## Obszary: ${areas.slice(0, 12).join(', ')}${areas.length > 12 ? ', …' : ''}`);

out.push('', `## Diff (skrócony: do ${MAX_PER_FILE} linii na plik, ${MAX_TOTAL} łącznie; pliki generowane i binarne pominięte)`);
let total = 0;
for (const f of files) {
  if (NOISE.test(f.path) || f.add === null) continue;
  if (f.add === 0 && f.del === 0) continue; // pure rename or mode change: the file list already says it
  // Never echo the content of a sensitive file into the model's context.
  if (SENSITIVE.test(f.path)) { out.push(`### ${f.path}`, '(treść pominięta — plik wrażliwy)'); continue; }
  if (total >= MAX_TOTAL) { out.push(`… pominięto diff pozostałych plików (limit ${MAX_TOTAL} linii)`); break; }
  const lines = git('diff', ...diffArgs, '-M', '--unified=1', '--no-color', '--', f.path).split('\n')
    .filter((l) => !/^(diff --git|index |--- |\+\+\+ |new file mode|deleted file mode|similarity index|rename (from|to))/.test(l));
  const take = lines.slice(0, Math.min(MAX_PER_FILE, MAX_TOTAL - total));
  total += take.length;
  out.push(`### ${f.path}`, ...take);
  if (lines.length > take.length) out.push(`… (+${lines.length - take.length} linii)`);
}
console.log(out.join('\n'));
