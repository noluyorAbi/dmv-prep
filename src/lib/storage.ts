// All progress lives in localStorage under one versioned key. Nothing leaves the device.
//
// Schema (v1):
//   q        per question: attempts, correct count, last result, last timestamp
//   leitner  wrong answers in Leitner boxes 1..5 with a due timestamp
//   mastered question ids that left box 5, with the time they did
//   exams    exam simulation history (newest last, capped)
//   days     local dates (YYYY-MM-DD) with at least one answer, for the streak
//   check    checklist items ticked on the guide pages
//   settings UI preferences

export const STORAGE_KEY = 'dmv-prep:v1';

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

const DAY = 24 * 60 * 60 * 1000;
/** Wait time before a card in a box is due again. Box 1 is due immediately. */
export const BOX_INTERVAL: Record<Box, number> = { 1: 0, 2: 1 * DAY, 3: 2 * DAY, 4: 4 * DAY, 5: 7 * DAY };
const MAX_EXAMS = 50;
const MAX_DAYS = 120;

export const DEFAULT_SETTINGS: Settings = { de: true, timer: false, examLen: 36 };

function fresh(): State {
  return { v: 1, q: {}, leitner: {}, mastered: {}, exams: [], days: [], check: {}, settings: { ...DEFAULT_SETTINGS } };
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Coerces whatever is stored into a valid State, dropping anything malformed. */
export function sanitize(raw: unknown): State {
  const s = fresh();
  if (!isObj(raw) || raw.v !== 1) return s;
  if (isObj(raw.q)) {
    for (const [id, v] of Object.entries(raw.q)) {
      if (isObj(v) && Number.isFinite(v.a) && Number.isFinite(v.c) && (v.last === 0 || v.last === 1)) {
        s.q[id] = { a: Number(v.a), c: Number(v.c), last: v.last, t: Number(v.t) || 0 };
      }
    }
  }
  if (isObj(raw.leitner)) {
    for (const [id, v] of Object.entries(raw.leitner)) {
      if (isObj(v) && [1, 2, 3, 4, 5].includes(Number(v.box)) && Number.isFinite(v.due)) {
        s.leitner[id] = { box: Number(v.box) as Box, due: Number(v.due) };
      }
    }
  }
  if (isObj(raw.mastered)) {
    for (const [id, v] of Object.entries(raw.mastered)) if (Number.isFinite(v)) s.mastered[id] = Number(v);
  }
  if (Array.isArray(raw.exams)) {
    s.exams = raw.exams
      .filter((e): e is ExamRecord => isObj(e) && Number.isFinite(e.n) && Number.isFinite(e.correct) && Number.isFinite(e.at))
      .map((e) => ({
        at: e.at,
        n: e.n,
        need: Number.isFinite(e.need) ? e.need : Math.ceil(e.n * 0.83),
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

export function save(state: State): void {
  cache = state;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked (private mode). Progress then lives for this page only.
  }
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
    if (e.key === STORAGE_KEY) cache = null;
  });
}

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Records one answer. Wrong answers (any mode) go to Leitner box 1, due now.
 * Correct answers in review mode move the card up one box; out of box 5 it counts as mastered.
 */
export function recordAnswer(id: string, correct: boolean, mode: Mode, now = Date.now()): State {
  return update((s) => {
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
      return;
    }
    if (mode === 'review' && s.leitner[id]) {
      const box = s.leitner[id].box;
      if (box >= 5) {
        delete s.leitner[id];
        s.mastered[id] = now;
      } else {
        const next = (box + 1) as Box;
        s.leitner[id] = { box: next, due: now + BOX_INTERVAL[next] };
      }
    }
  });
}

export function dueIds(s: State = load(), now = Date.now()): string[] {
  return Object.entries(s.leitner)
    .filter(([, c]) => c.due <= now)
    .sort((a, b) => a[1].box - b[1].box || a[1].due - b[1].due)
    .map(([id]) => id);
}

export function allLeitnerIds(s: State = load()): string[] {
  return Object.entries(s.leitner)
    .sort((a, b) => a[1].box - b[1].box || a[1].due - b[1].due)
    .map(([id]) => id);
}

export function boxCounts(s: State = load()): Record<Box, number> {
  const out: Record<Box, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const c of Object.values(s.leitner)) out[c.box] += 1;
  return out;
}

export function nextDue(s: State = load()): number | null {
  const dues = Object.values(s.leitner).map((c) => c.due);
  return dues.length ? Math.min(...dues) : null;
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

export function importJson(text: string): State {
  const parsed = JSON.parse(text) as unknown;
  if (!isObj(parsed) || parsed.v !== 1) throw new Error('Unbekanntes Dateiformat');
  const s = sanitize(parsed);
  save(s);
  return s;
}

/** Share of questions (out of `total`) whose most recent answer was correct. */
export function readiness(total: number, s: State = load()): number {
  if (!total) return 0;
  let sure = 0;
  for (const v of Object.values(s.q)) if (v.last === 1) sure += 1;
  return Math.min(1, sure / total);
}
