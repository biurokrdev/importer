// Shared helpers for the docs-check scripts. No dependencies beyond Node.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
export const AI = path.join(ROOT, '.ai');

export const slash = (p) => p.replace(/\\/g, '/');
export const rel = (p) => slash(path.relative(ROOT, p));
export const read = (p) => fs.readFileSync(p, 'utf8').replace(/^﻿/, '');
export const exists = (p) => fs.existsSync(p);
export const lineCount = (text) => (text.endsWith('\n') ? text.split('\n').length - 1 : text.split('\n').length);

export function walk(dir, filter = () => true) {
  if (!exists(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'audit') continue;
      out.push(...walk(full, filter));
    } else if (filter(full)) out.push(full);
  }
  return out;
}

/** Splits "---\nkey: value\n---\nbody" into { meta, body }. Supports scalar values and "- item" lists. */
export function parseFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  let key = null;
  for (const line of m[1].split(/\r?\n/)) {
    const item = /^\s+-\s+(.*)$/.exec(line);
    const pair = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (item && key) (meta[key] ||= []).push(unquote(item[1]));
    else if (pair) { key = pair[1]; meta[key] = pair[2] === '' ? [] : unquote(pair[2]); }
  }
  return { meta, body: text.slice(m[0].length) };
}

const unquote = (s) => s.trim().replace(/^(["'])(.*)\1$/, '$2');

/** Normalises a frontmatter value that may be a YAML list or a comma-separated string. */
export const toList = (v) => (Array.isArray(v) ? v : typeof v === 'string' && v ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);
