// Practice and review sessions: run a quiz, then show a summary with next steps.

import type { Question } from './types';
import { Quiz, reviewItemHtml, type AnswerLog } from './quiz';
import { load, type Mode } from './storage';
import { esc, countUp, formatDuration, prefersReducedMotion } from './util';

export interface SessionAction {
  label: string;
  href?: string;
  primary?: boolean;
  /** restart with these questions */
  run?: () => Question[];
}

export interface SessionOptions {
  root: HTMLElement;
  questions: Question[];
  mode: Mode;
  /** heading above the summary */
  doneTitle?: (right: number, total: number, log: AnswerLog[]) => string;
  /** extra text under the score */
  doneText?: (log: AnswerLog[]) => string;
  actions?: (log: AnswerLog[]) => SessionAction[];
  /** called when the learner quits early or finishes, before the summary renders */
  onEnd?: (log: AnswerLog[]) => void;
}

export function runSession(opts: SessionOptions): void {
  const { root, questions, mode } = opts;
  if (!questions.length) return;
  const quiz = new Quiz({
    root,
    questions,
    mode,
    quitLabel: 'Beenden',
    onFinish: (log, ms) => {
      opts.onEnd?.(log);
      renderSummary(opts, log, ms);
    },
  });
  quiz.start();
  root.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

function defaultTitle(right: number, total: number): string {
  if (total === 0) return 'Sitzung beendet';
  const p = right / total;
  if (p === 1) return 'Alles richtig. Stark!';
  if (p >= 0.83) return 'Sehr gut, das sitzt.';
  if (p >= 0.6) return 'Gut, aber da geht noch was.';
  return 'Weiter üben, das wird.';
}

function renderSummary(opts: SessionOptions, log: AnswerLog[], ms: number): void {
  const { root } = opts;
  const total = log.length;
  const right = log.filter((l) => l.correct).length;
  const wrong = log.filter((l) => !l.correct);
  const showDe = load().settings.de;
  const byId = new Map(opts.questions.map((q) => [q.id, q]));
  const actions = opts.actions?.(log) ?? [];
  const title = (opts.doneTitle ?? defaultTitle)(right, total, log);

  root.innerHTML = `
    <section class="summary card card--pad-lg" aria-labelledby="summary-title" tabindex="-1">
      <p class="eyebrow">Ergebnis</p>
      <h2 id="summary-title">${esc(title)}</h2>
      <div class="summary__score"><span class="summary__big" data-big>${right}</span><span class="summary__of">von ${total} richtig</span></div>
      ${total ? `<div class="meter meter--ok" aria-hidden="true"><span style="--p:${right / total}"></span></div>` : ''}
      <p class="muted small">${total ? `Dauer: ${formatDuration(ms)} ` : ''}${opts.doneText ? esc(opts.doneText(log)) : wrong.length ? 'Falsche Antworten liegen jetzt in Box 1 unter Fehler wiederholen.' : ''}</p>
      <div class="cluster summary__actions">
        ${actions
          .map((a, i) =>
            a.href
              ? `<a class="btn${a.primary ? ' btn--primary' : ''}" href="${esc(a.href)}">${esc(a.label)}</a>`
              : `<button type="button" class="btn${a.primary ? ' btn--primary' : ''}" data-action="${i}">${esc(a.label)}</button>`,
          )
          .join('')}
      </div>
    </section>
    ${
      wrong.length
        ? `<section class="section" aria-labelledby="wrong-title"><h2 id="wrong-title">Deine Fehler (${wrong.length})</h2><div class="stack" style="--gap:8px">${wrong
            .map((l) => {
              const q = byId.get(l.id);
              return q ? reviewItemHtml(q, l.chosen, showDe) : '';
            })
            .join('')}</div></section>`
        : ''
    }`;

  const big = root.querySelector<HTMLElement>('[data-big]');
  if (big) countUp(big, right, 600);
  root.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const a = actions[Number(btn.dataset.action)];
      const next = a?.run?.();
      if (next?.length) runSession({ ...opts, questions: next });
    });
  });
  const section = root.querySelector<HTMLElement>('.summary');
  section?.focus({ preventScroll: true });
  root.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}
