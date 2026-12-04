#!/usr/bin/env node
// Validates the question bank before every build.
// Fails (exit 1) on schema errors, duplicate ids, unknown topics or signs,
// wrong section names, forbidden dash characters, or too few questions.

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'src/data/questions');

const read = (p) => readFileSync(join(root, p), 'utf8');
const idsFrom = (src, re) => [...src.matchAll(re)].map((m) => m[1]);

// Parse ids out of the TypeScript sources so this script stays dependency free.
const topicSrc = read('src/data/topics.ts');
const topics = new Map(
  [...topicSrc.matchAll(/\{ id: '([a-z-]+)', prefix: '([a-z]+)'/g)].map((m) => [m[1], m[2]]),
);
const signIds = new Set(idsFrom(read('src/data/signs.ts'), /^\s+id: '([a-z0-9-]+)', en:/gm));

const SECTIONS = new Set([
  "Section 1: The California Driver's License",
  "Section 2: Getting an Instruction Permit and Driver's License",
  'Section 3: The Testing Process',
  "Section 4: Changing, Replacing, and Renewing Your Driver's License",
  'Section 5: An Introduction to Driving',
  'Section 6: Navigating the Roads',
  'Section 7: Laws and Rules of the Road',
  'Section 8: Safe Driving',
  'Section 9: Alcohol and Drugs',
  'Section 10: Financial Responsibility, Insurance Requirements, and Collisions',
  'Section 11: Vehicle Registration Requirements',
  'Section 12: Driver Safety',
  'Section 13: Seniors and Driving',
  'Section 14: Glossary',
]);

const MIN_TOTAL = 150;
const MIN_PER_TOPIC = 5;
const FORBIDDEN = /[–—]/; // en dash, em dash

const errors = [];
const warn = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);

const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;
const bilingual = (v) => v && nonEmpty(v.en) && nonEmpty(v.de);

function walkStrings(value, fn, path = '') {
  if (typeof value === 'string') fn(value, path);
  else if (Array.isArray(value)) value.forEach((v, i) => walkStrings(v, fn, `${path}[${i}]`));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) walkStrings(v, fn, path ? `${path}.${k}` : k);
  }
}

const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
const seen = new Map();
// Known question tags (see QuestionTag in src/lib/types.ts).
const TAGS = new Set(['de-vs-ca']);
const perTag = new Map();
const seenText = new Map();
const perTopic = new Map([...topics.keys()].map((t) => [t, 0]));
const answerSpread = [0, 0, 0];

for (const file of files) {
  let data;
  try {
    data = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  } catch (e) {
    err(file, `invalid JSON (${e.message})`);
    continue;
  }
  if (!Array.isArray(data)) {
    err(file, 'top level must be an array');
    continue;
  }
  data.forEach((q, i) => {
    const where = `${file}#${i} ${q?.id ?? '(no id)'}`;
    if (!q || typeof q !== 'object') return err(where, 'not an object');
    const allowed = new Set(['id', 'topic', 'q', 'options', 'answer', 'explain', 'ref', 'sign', 'tags']);
    for (const k of Object.keys(q)) if (!allowed.has(k)) err(where, `unknown field "${k}"`);

    if (!nonEmpty(q.id) || !/^[a-z]+-\d{2,3}$/.test(q.id)) err(where, 'id must look like "abc-01"');
    if (seen.has(q.id)) err(where, `duplicate id (also in ${seen.get(q.id)})`);
    seen.set(q.id, file);

    if (!topics.has(q.topic)) err(where, `unknown topic "${q.topic}"`);
    else {
      perTopic.set(q.topic, perTopic.get(q.topic) + 1);
      const prefix = topics.get(q.topic);
      if (nonEmpty(q.id) && !q.id.startsWith(`${prefix}-`)) err(where, `id should start with "${prefix}-"`);
    }

    if (!bilingual(q.q)) err(where, 'q needs non-empty en and de');
    else {
      if (q.q.en.length > 240) err(where, `q.en too long (${q.q.en.length} > 240)`);
      const key = q.q.en.trim().toLowerCase();
      if (seenText.has(key)) err(where, `duplicate question text (also ${seenText.get(key)})`);
      seenText.set(key, q.id);
    }

    if (!Array.isArray(q.options) || q.options.length !== 3) err(where, 'options must have exactly 3 entries');
    else {
      q.options.forEach((o, j) => {
        if (!bilingual(o)) err(where, `option ${j} needs en and de`);
        else if (o.en.length > 160) err(where, `option ${j} too long (${o.en.length} > 160)`);
      });
      const ens = q.options.map((o) => (o?.en ?? '').trim().toLowerCase());
      if (new Set(ens).size !== 3) err(where, 'options must be distinct');
      for (const o of q.options) {
        if (/\b(all|none) of the above\b/i.test(o?.en ?? '')) err(where, 'no "all/none of the above": options are shuffled');
      }
    }

    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 2) err(where, 'answer must be 0, 1 or 2');
    else answerSpread[q.answer] += 1;

    if (!nonEmpty(q.explain)) err(where, 'explain must be a non-empty German explanation');
    else if (q.explain.length > 600) err(where, `explain too long (${q.explain.length} > 600)`);

    if (!q.ref || !SECTIONS.has(q.ref.section)) err(where, `ref.section must be one of the 14 handbook section names (got "${q.ref?.section}")`);
    if (!q.ref || !nonEmpty(q.ref.heading)) err(where, 'ref.heading is required');

    if (q.sign !== undefined && !signIds.has(q.sign)) err(where, `unknown sign "${q.sign}"`);

    if (q.tags !== undefined) {
      if (!Array.isArray(q.tags) || q.tags.length === 0) err(where, 'tags must be a non-empty array');
      else {
        for (const t of q.tags) if (!TAGS.has(t)) err(where, `unknown tag "${t}"`);
        if (new Set(q.tags).size !== q.tags.length) err(where, 'duplicate tag');
        for (const t of q.tags) perTag.set(t, (perTag.get(t) ?? 0) + 1);
      }
    }

    walkStrings(q, (s, path) => {
      if (FORBIDDEN.test(s)) err(where, `forbidden dash character in ${path}`);
      if (/\s{2,}/.test(s.trim())) warn.push(`${where}: double space in ${path}`);
    });
  });
}

const total = seen.size;
for (const [t, n] of perTopic) {
  if (n < MIN_PER_TOPIC) err('bank', `topic "${t}" has ${n} questions (minimum ${MIN_PER_TOPIC})`);
}
if (total < MIN_TOTAL) err('bank', `only ${total} questions (minimum ${MIN_TOTAL})`);

const summary = [...perTopic].map(([t, n]) => `${t}=${n}`).join(' ');
console.log(`question bank: ${total} questions in ${files.length} files`);
console.log(`per topic: ${summary}`);
console.log(`tags: ${[...perTag].map(([t, n]) => `${t}=${n}`).join(' ') || 'none'}`);
console.log(`answer index spread: A=${answerSpread[0]} B=${answerSpread[1]} C=${answerSpread[2]}`);
for (const w of warn.slice(0, 20)) console.warn(`warn ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`error ${e}`);
  console.error(`\n${errors.length} error(s). Fix the bank before building.`);
  process.exit(1);
}
console.log('bank ok');
