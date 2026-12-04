// All progress lives in localStorage under one versioned key. Nothing leaves the device.
//
// Schema (v1):
//   q        per question: attempts, correct count, last result, last timestamp
//   leitner  wrong answers in Leitner boxes 1..5 with a due timestamp (due from that local day on)
//   mastered question ids that left box 5, with the time they did
//   exams    exam simulation history (newest last, capped)
//   days     local dates (YYYY-MM-DD) with at least one answer, for the streak
//   check    checklist items ticked on the guide pages
//   settings UI preferences

import { EXAM } from '../data/exam';

export const STORAGE_KEY = 'dmv-prep:v1';
/** Dispatched on `document` after every change of the progress; `detail.saved` is false when it could not be written. */
export const PROGRESS_EVENT = 'progresschange';

export type Box = 1 | 2 | 3 | 4 | 5;
export type Mode = 'practice' | 'exam' | 'review';

export interface QStat {
  /** attempts */
  a: number;
  /** correct attempts */
  c: number;
  /** last result: 1 correct, 0 wrong */
  last: 0 | 1;
  /** last answered, epoch ms */
  t: number;
}

export interface Card {
  box: Box;
  due: number;
}

export interface ExamRecord {
  at: number;
  /** number of questions */
  n: number;
  /** correct answers needed to pass */
  need: number;
  correct: number;
  /** duration in ms */
  ms: number;
  wrong: string[];
  /** per topic: [correct, total] */
  topics: Record<string, [number, number]>;
}

export interface Settings {
  /** show the German translation under the English text */
  de: boolean;
  /** show a stopwatch during the exam simulation */
  timer: boolean;
  /** default exam length */
  examLen: 36 | 46;
}

export interface State {
  v: 1;
  q: Record<string, QStat>;
  leitner: Record<string, Card>;
  mastered: Record<string, number>;
  exams: ExamRecord[];
  days: string[];
  check: Record<string, boolean>;
  settings: Settings;
}

/** Days until a card in a box is due again, counted in local calendar days. Box 1 is due immediately. */
export const BOX_DAYS: Record<Box, number> = { 1: 0, 2: 1, 3: 2, 4: 4, 5: 7 };
const MAX_EXAMS = 50;
const MAX_DAYS = 120;
/** Largest distance from 1970 in ms that a Date can represent. */
const MAX_TIME = 8.64e15;

export const DEFAULT_SETTINGS: Settings = { de: true, timer: false, examLen: 36 };

function fresh(): State {
  return { v: 1, q: {}, leitner: {}, mastered: {}, exams: [], days: [], check: {}, settings: { ...DEFAULT_SETTINGS } };
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
/** A timestamp that `new Date()` can represent (NaN and Infinity fail the range check too). */
const isTime = (v: unknown): v is number => typeof v === 'number' && Math.abs(v) <= MAX_TIME;

/** Pass mark for exam records stored without one: the simulation's thresholds, 80 % for other lengths. */
function passMark(n: number): number {
  if (n === EXAM.adult.questions) return EXAM.adult.pass;
  if (n === EXAM.minor.questions) return EXAM.minor.pass;
  return Math.ceil((n * EXAM.passPercent) / 100);
}

/** Coerces whatever is stored into a valid State, dropping anything malformed. */
export function sanitize(raw: unknown): State {
  const s = fresh();
  if (!isObj(raw) || raw.v !== 1) return s;
  if (isObj(raw.q)) {
    for (const [id, v] of Object.entries(raw.q)) {
      if (isObj(v) && Number.isFinite(v.a) && Number.isFinite(v.c) && (v.last === 0 || v.last === 1)) {
        const t = Number(v.t);
        s.q[id] = { a: Number(v.a), c: Number(v.c), last: v.last, t: isTime(t) ? t : 0 };
      }
    }
  }
  if (isObj(raw.leitner)) {
    for (const [id, v] of Object.entries(raw.leitner)) {
      if (isObj(v) && [1, 2, 3, 4, 5].includes(Number(v.box)) && isTime(v.due)) {
        s.leitner[id] = { box: Number(v.box) as Box, due: v.due };
      }
    }
  }
  if (isObj(raw.mastered)) {
    for (const [id, v] of Object.entries(raw.mastered)) if (isTime(v)) s.mastered[id] = v;
  }
  if (Array.isArray(raw.exams)) {
    s.exams = raw.exams
      .filter((e): e is ExamRecord => isObj(e) && Number.isFinite(e.n) && Number.isFinite(e.correct) && isTime(e.at))
      .map((e) => ({
        at: e.at,
        n: e.n,
        need: Number.isFinite(e.need) ? e.need : passMark(e.n),
        correct: e.correct,
        ms: Number(e.ms) || 0,
        wrong: Array.isArray(e.wrong) ? e.wrong.filter((x) => typeof x === 'string') : [],
        topics: isObj(e.topics) ? (e.topics as ExamRecord['topics']) : {},
      }))
      .slice(-MAX_EXAMS);
  }
  if (Array.isArray(raw.days)) s.days = raw.days.filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)).slice(-MAX_DAYS);
  if (isObj(raw.check)) for (const [k, v] of Object.entries(raw.check)) if (v === true) s.check[k] = true;
  if (isObj(raw.settings)) {
    const st = raw.settings;
    s.settings = {
      de: typeof st.de === 'boolean' ? st.de : DEFAULT_SETTINGS.de,
      timer: typeof st.timer === 'boolean' ? st.timer : DEFAULT_SETTINGS.timer,
      examLen: st.examLen === 46 ? 46 : 36,
    };
  }
  return s;
}

let cache: State | null = null;
let available: boolean | null = null;

export function storageAvailable(): boolean {
  if (available !== null) return available;
  try {
    const k = '__dmv_probe__';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    available = true;
  } catch {
    available = false;
  }
  return available;
}

export function load(): State {
  if (cache) return cache;
  let raw: unknown = null;
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    raw = text ? JSON.parse(text) : null;
  } catch {
    raw = null;
  }
  cache = sanitize(raw);
  return cache;
}

function write(state: State): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    // storage full or blocked (private mode, site data switched off)
    return false;
  }
}

function announce(saved: boolean): void {
  if (typeof document !== 'undefined') document.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: { saved } }));
}

/**
 * Keeps the state for this page and writes it to localStorage. Returns false when the write
 * failed: progress then only lives until the page is left.
 */
export function save(state: State): boolean {
  cache = state;
  const saved = write(state);
  announce(saved);
  return saved;
}

export function update(fn: (s: State) => void): State {
  const s = load();
  fn(s);
  save(s);
  return s;
}

// Another tab changed progress: drop the cache so the next read sees it.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY) return;
    cache = null;
    announce(true);
  });
}

let known: ReadonlySet<string> | null | undefined;

/**
 * Ids of the questions in this build's bank, embedded by the layout as JSON (#question-ids).
 * Progress can hold ids the bank no longer has (a removed or renamed question, an import from
 * another version). They stay stored, but no count or list includes them.
 */
function knownIds(): ReadonlySet<string> | null {
  if (known !== undefined) return known;
  known = null;
  try {
    const ids: unknown = JSON.parse(document.getElementById('question-ids')?.textContent || 'null');
    if (Array.isArray(ids)) known = new Set(ids.filter((id): id is string => typeof id === 'string'));
  } catch {
    // no list on this page: every id counts
  }
  return known;
}

/** True when the id belongs to a question of the bank (or when the page carries no id list). */
export function isKnownQuestion(id: string): boolean {
  const ids = knownIds();
  return !ids || ids.has(id);
}

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** A learning day starts at 04:00 local time, so a session that runs past midnight still counts as one day. */
export const DAY_START_HOUR = 4;

/** Start (04:00 local) of the learning day `days` days after the one containing `ts`. Built from date parts, so a DST day still counts as one day. */
export function dayStart(ts: number, days = 0): number {
  const d = new Date(ts);
  if (d.getHours() < DAY_START_HOUR) d.setDate(d.getDate() - 1);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, DAY_START_HOUR).getTime();
}

/** A card is due for the whole learning day of its due timestamp, and after it. */
export function isDue(card: Card, now = Date.now()): boolean {
  return card.due < dayStart(now, 1);
}

/** What an answer did to the question's Leitner card. */
export type CardMove = 'none' | 'box1' | 'up' | 'learned' | 'kept';

/**
 * Records one answer. Wrong answers (any mode) go to Leitner box 1, due now.
 * Correct answers in review mode move a due card up one box; out of box 5 it counts as mastered.
 * A card answered before its due day (early review) keeps its box and its due day.
 */
export function recordAnswer(id: string, correct: boolean, mode: Mode, now = Date.now()): CardMove {
  let move: CardMove = 'none';
  update((s) => {
    const prev = s.q[id] ?? { a: 0, c: 0, last: 0, t: 0 };
    s.q[id] = { a: prev.a + 1, c: prev.c + (correct ? 1 : 0), last: correct ? 1 : 0, t: now };

    const day = todayKey(new Date(now));
    if (s.days[s.days.length - 1] !== day && !s.days.includes(day)) {
      s.days.push(day);
      if (s.days.length > MAX_DAYS) s.days = s.days.slice(-MAX_DAYS);
    }

    if (!correct) {
      s.leitner[id] = { box: 1, due: now };
      delete s.mastered[id];
      move = 'box1';
      return;
    }
    const card = s.leitner[id];
    if (mode !== 'review' || !card) return;
    if (!isDue(card, now)) {
      move = 'kept';
    } else if (card.box >= 5) {
      delete s.leitner[id];
      s.mastered[id] = now;
      move = 'learned';
    } else {
      const next = (card.box + 1) as Box;
      s.leitner[id] = { box: next, due: dayStart(now, BOX_DAYS[next]) };
      move = 'up';
    }
  });
  return move;
}

/** Leitner cards of known questions, by box, then by due time. */
function cards(s: State): [string, Card][] {
  return Object.entries(s.leitner)
    .filter(([id]) => isKnownQuestion(id))
    .sort((a, b) => a[1].box - b[1].box || a[1].due - b[1].due);
}

export function dueIds(s: State = load(), now = Date.now()): string[] {
  return cards(s)
    .filter(([, c]) => isDue(c, now))
    .map(([id]) => id);
}

export function allLeitnerIds(s: State = load()): string[] {
  return cards(s).map(([id]) => id);
}

export function boxCounts(s: State = load()): Record<Box, number> {
  const out: Record<Box, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const [, c] of cards(s)) out[c.box] += 1;
  return out;
}

/** Due timestamp of the card that comes up next among those not due yet, or null. */
export function nextDue(s: State = load(), now = Date.now()): number | null {
  const dues = cards(s)
    .filter(([, c]) => !isDue(c, now))
    .map(([, c]) => c.due);
  return dues.length ? Math.min(...dues) : null;
}

/** Number of known questions that left box 5. */
export function masteredCount(s: State = load()): number {
  return Object.keys(s.mastered).filter(isKnownQuestion).length;
}

/** Answer stats of known questions. */
export function questionStats(s: State = load()): QStat[] {
  return Object.entries(s.q)
    .filter(([id]) => isKnownQuestion(id))
    .map(([, v]) => v);
}

/** Consecutive days with activity, ending today or yesterday. */
export function streak(s: State = load(), now = new Date()): number {
  const set = new Set(s.days);
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!set.has(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let n = 0;
  while (set.has(todayKey(cursor))) {
    n += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return n;
}

export function addExam(rec: ExamRecord): State {
  return update((s) => {
    s.exams.push(rec);
    if (s.exams.length > MAX_EXAMS) s.exams = s.exams.slice(-MAX_EXAMS);
  });
}

export function setCheck(id: string, on: boolean): State {
  return update((s) => {
    if (on) s.check[id] = true;
    else delete s.check[id];
  });
}

export function setSettings(patch: Partial<Settings>): State {
  return update((s) => {
    s.settings = { ...s.settings, ...patch };
  });
}

/** Clears learning progress. Checklists and settings stay unless `everything` is set. */
export function resetProgress(everything = false): State {
  const s = load();
  const next = fresh();
  if (!everything) {
    next.check = s.check;
    next.settings = s.settings;
  }
  save(next);
  return next;
}

export function exportJson(): string {
  return JSON.stringify(load(), null, 2);
}

/** Thrown by importJson when the file is valid but could not be written to storage. */
export class SaveError extends Error {}

/** Replaces the progress with an exported file. Throws on an unreadable file and on a failed write. */
export function importJson(text: string): State {
  const parsed = JSON.parse(text) as unknown;
  if (!isObj(parsed) || parsed.v !== 1) throw new Error('Unbekanntes Dateiformat');
  const s = sanitize(parsed);
  // take the file over only once it is stored, so a reload shows the same state
  if (!write(s)) throw new SaveError('Speichern fehlgeschlagen');
  cache = s;
  announce(true);
  return s;
}

/** Share of questions (out of `total`) whose most recent answer was correct. */
export function readiness(total: number, s: State = load()): number {
  if (!total) return 0;
  const sure = questionStats(s).filter((v) => v.last === 1).length;
  return Math.min(1, sure / total);
}
