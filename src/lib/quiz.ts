// Quiz engine shared by topic practice, the exam simulation and Leitner review.
//
// practice/review: tap an answer, get instant feedback with the explanation.
// exam:            tap to select (changeable), "Weiter" locks it in, no feedback until the end.
// Options are shuffled per question. Keyboard: 1/2/3 or A/B/C answers, Enter continues.

import type { Question } from './types';
import { TOPIC_BY_ID } from '../data/topics';
import { signSvg } from './sign-svg';
import { load, recordAnswer, setSettings, type CardMove, type Mode } from './storage';
import { esc, shuffle, formatClock, prefersReducedMotion } from './util';

export interface AnswerLog {
  id: string;
  /** original option index the learner chose */
  chosen: number;
  correct: boolean;
  /** what the answer did to the question's Leitner card */
  move: CardMove;
}

export interface QuizConfig {
  root: HTMLElement;
  questions: Question[];
  mode: Mode;
  /** show a stopwatch */
  timer?: boolean;
  /** label for the quit button */
  quitLabel?: string;
  onFinish: (log: AnswerLog[], ms: number) => void;
  onQuit?: (log: AnswerLog[]) => void;
}

const KEYS = ['A', 'B', 'C'] as const;

const ICON_CHECK =
  '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_X =
  '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const ICON_BOOK =
  '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function refLine(q: Question): string {
  const { section, heading } = q.ref;
  if (!heading || heading === section) return `<span lang="en">${esc(section)}</span>`;
  return `<span lang="en">${esc(section)}</span>, <span lang="en">${esc(heading)}</span>`;
}

/** Static review block for a question (used on result screens and study lists). */
export function reviewItemHtml(q: Question, chosen: number | null, showDe: boolean): string {
  const topic = TOPIC_BY_ID[q.topic];
  const opts = q.options
    .map((o, i) => {
      const isRight = i === q.answer;
      const isChosen = chosen === i;
      const cls = isRight ? 'rv-opt rv-opt--right' : isChosen ? 'rv-opt rv-opt--wrong' : 'rv-opt';
      const tag = isRight ? `${ICON_CHECK}<span class="sr-only">Richtige Antwort: </span>` : isChosen ? `${ICON_X}<span class="sr-only">Deine Antwort: </span>` : '<span class="rv-dot" aria-hidden="true"></span>';
      return `<li class="${cls}">${tag}<span><span lang="en">${esc(o.en)}</span>${showDe ? `<span class="rv-de">${esc(o.de)}</span>` : ''}</span></li>`;
    })
    .join('');
  return `<article class="rv">
    <p class="rv__topic">${esc(topic.de)}</p>
    ${q.sign ? `<div class="rv__sign">${signSvg(q.sign)}</div>` : ''}
    <h3 class="rv__q" lang="en">${esc(q.q.en)}</h3>
    ${showDe ? `<p class="rv__de">${esc(q.q.de)}</p>` : ''}
    <ul class="rv__opts">${opts}</ul>
    <p class="rv__explain">${esc(q.explain)}</p>
    <p class="rv__ref">${ICON_BOOK}<span>${refLine(q)}</span></p>
  </article>`;
}

export class Quiz {
  private cfg: QuizConfig;
  private idx = 0;
  private perm: number[] = [0, 1, 2];
  private selected: number | null = null;
  private answered = false;
  private log: AnswerLog[] = [];
  private started = performance.now();
  private tick: number | undefined;
  private showDe: boolean;
  private quitArmed: number | undefined;
  private els!: {
    count: HTMLElement;
    meter: HTMLElement;
    stage: HTMLElement;
    next: HTMLButtonElement;
    quit: HTMLButtonElement;
    clock: HTMLElement | null;
    score: HTMLElement | null;
    live: HTMLElement;
    de: HTMLButtonElement;
  };
  private onKey = (e: KeyboardEvent) => this.handleKey(e);
  private onBeforeUnload = (e: BeforeUnloadEvent) => {
    if (this.cfg.mode === 'exam' && this.log.length > 0 && this.idx < this.cfg.questions.length) {
      e.preventDefault();
    }
  };

  constructor(cfg: QuizConfig) {
    this.cfg = cfg;
    this.showDe = load().settings.de;
  }

  start(): void {
    const { root, mode, questions } = this.cfg;
    const isExam = mode === 'exam';
    // tabindex -1: a click on text or on an answered (disabled) option focuses the quiz instead
    // of the page, so Enter still continues and the shortcuts stay scoped to the quiz
    root.innerHTML = `
      <div class="quiz" data-mode="${mode}" tabindex="-1">
        <div class="quiz__bar">
          <p class="quiz__count num" aria-live="off"></p>
          <div class="quiz__meta">
            ${this.cfg.timer ? '<span class="chip num"><span class="sr-only">Verstrichene Zeit: </span><span class="quiz__clock">0:00</span></span>' : ''}
            ${!isExam ? '<span class="quiz__score num"></span>' : ''}
            <button type="button" class="chip chip--btn quiz__de" aria-pressed="${this.showDe}" aria-label="Deutsche Übersetzung anzeigen" title="Deutsche Übersetzung ein- oder ausblenden">DE</button>
          </div>
        </div>
        <div class="meter quiz__meter" role="progressbar" aria-label="Fortschritt" aria-valuemin="0" aria-valuemax="${questions.length}" aria-valuenow="0"><span></span></div>
        <div class="quiz__stage"></div>
        <div class="quiz__actions">
          <button type="button" class="btn btn--ghost quiz__quit">${esc(this.cfg.quitLabel ?? 'Beenden')}</button>
          <button type="button" class="btn btn--primary quiz__next" disabled>Weiter</button>
        </div>
        <p class="sr-only" aria-live="polite" data-live></p>
      </div>`;
    const $ = <T extends Element>(sel: string) => root.querySelector<T>(sel);
    this.els = {
      count: $('.quiz__count')!,
      meter: $('.quiz__meter')!,
      stage: $('.quiz__stage')!,
      next: $('.quiz__next')!,
      quit: $('.quiz__quit')!,
      clock: $('.quiz__clock'),
      score: $('.quiz__score'),
      live: $('[data-live]')!,
      de: $('.quiz__de')!,
    };
    this.els.next.addEventListener('click', () => this.next());
    this.els.quit.addEventListener('click', () => this.quit());
    this.els.de.addEventListener('click', () => this.toggleDe());
    document.addEventListener('keydown', this.onKey);
    window.addEventListener('beforeunload', this.onBeforeUnload);
    if (this.els.clock) {
      this.tick = window.setInterval(() => {
        this.els.clock!.textContent = formatClock(performance.now() - this.started);
      }, 1000);
    }
    this.started = performance.now();
    this.render(false);
    this.focusQuestion();
  }

  private focusQuestion(): void {
    const heading = this.els.stage.querySelector<HTMLElement>('.qcard__q');
    if (!heading) return;
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }

  destroy(): void {
    document.removeEventListener('keydown', this.onKey);
    window.removeEventListener('beforeunload', this.onBeforeUnload);
    if (this.tick) window.clearInterval(this.tick);
    if (this.quitArmed) window.clearTimeout(this.quitArmed);
  }

  private get q(): Question {
    return this.cfg.questions[this.idx]!;
  }

  private render(animate = true): void {
    const q = this.q;
    const total = this.cfg.questions.length;
    this.perm = shuffle([0, 1, 2]);
    this.selected = null;
    this.answered = false;
    this.els.live.textContent = '';
    const isExam = this.cfg.mode === 'exam';
    const topic = TOPIC_BY_ID[q.topic];

    this.els.count.innerHTML = `Frage <strong>${this.idx + 1}</strong> von ${total}`;
    this.updateMeter(this.idx);
    this.updateScore();
    this.els.next.disabled = true;
    this.els.next.textContent = this.idx === total - 1 ? (isExam ? 'Abgeben' : 'Fertig') : 'Weiter';

    const options = this.perm
      .map((orig, d) => {
        const o = q.options[orig]!;
        return `<button type="button" class="opt" data-d="${d}">
          <span class="opt__key"><span class="sr-only">Antwort </span>${KEYS[d]}<span class="sr-only">: </span></span>
          <span class="opt__text"><span class="opt__en" lang="en">${esc(o.en)}</span><span class="opt__de"${this.showDe ? '' : ' hidden'}>${esc(o.de)}</span></span>
          <span class="opt__mark"></span>
        </button>`;
      })
      .join('');

    this.els.stage.innerHTML = `
      <article class="qcard${animate && !prefersReducedMotion() ? ' qcard--enter' : ''}" aria-labelledby="q-text">
        <p class="qcard__topic">${esc(topic.de)}<span class="dot" aria-hidden="true"></span><span class="muted" lang="en">${esc(topic.en)}</span></p>
        ${q.sign ? `<div class="qcard__sign">${signSvg(q.sign)}</div>` : ''}
        <h2 class="qcard__q" id="q-text" lang="en">${esc(q.q.en)}</h2>
        <p class="qcard__de"${this.showDe ? '' : ' hidden'}>${esc(q.q.de)}</p>
        <div class="qcard__options" role="group" aria-label="Antwortmöglichkeiten">${options}</div>
        <div class="qcard__feedback" hidden></div>
      </article>`;

    this.els.stage.querySelectorAll<HTMLButtonElement>('.opt').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const viaKeyboard = (e as PointerEvent).detail === 0;
        this.choose(Number(btn.dataset.d), viaKeyboard);
      });
    });

    if (animate) {
      // keep the question in view when moving on (long explanations push it up)
      const top = this.els.stage.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) {
        this.cfg.root.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    }
  }

  private optionButtons(): HTMLButtonElement[] {
    return [...this.els.stage.querySelectorAll<HTMLButtonElement>('.opt')];
  }

  private choose(display: number, viaKeyboard = false): void {
    if (this.answered) return;
    const q = this.q;
    if (this.cfg.mode === 'exam') {
      this.selected = display;
      this.optionButtons().forEach((b, d) => {
        b.classList.toggle('is-selected', d === display);
        b.setAttribute('aria-pressed', String(d === display));
      });
      this.els.next.disabled = false;
      return;
    }

    this.answered = true;
    const original = this.perm[display]!;
    const correct = original === q.answer;
    const move = recordAnswer(q.id, correct, this.cfg.mode);
    this.log.push({ id: q.id, chosen: original, correct, move });

    const rightDisplay = this.perm.indexOf(q.answer);
    this.optionButtons().forEach((b, d) => {
      b.disabled = true;
      b.classList.add('is-locked');
      if (d === rightDisplay) {
        b.classList.add('is-correct');
        b.querySelector('.opt__mark')!.innerHTML = `${ICON_CHECK}<span class="sr-only">${d === display ? 'Deine Antwort, richtig' : 'Richtige Antwort'}</span>`;
      } else if (d === display) {
        b.classList.add('is-wrong');
        b.querySelector('.opt__mark')!.innerHTML = `${ICON_X}<span class="sr-only">Deine Antwort, falsch</span>`;
      }
    });

    const right = q.options[q.answer]!;
    const fb = this.els.stage.querySelector<HTMLElement>('.qcard__feedback')!;
    fb.className = `qcard__feedback fb ${correct ? 'fb--ok' : 'fb--bad'}${viaKeyboard || prefersReducedMotion() ? '' : ' fb--enter'}`;
    fb.innerHTML = `
      <p class="fb__verdict" id="fb-verdict">${correct ? `${ICON_CHECK} Richtig` : `${ICON_X} Nicht ganz`}</p>
      ${correct ? '' : `<p class="fb__right">Richtig ist <strong>${KEYS[rightDisplay]}</strong>: <span lang="en">${esc(right.en)}</span></p>`}
      <p class="fb__explain">${esc(q.explain)}</p>
      <p class="fb__ref">${ICON_BOOK}<span>Handbuch: ${refLine(q)}</span></p>`;
    fb.hidden = false;

    this.els.live.innerHTML = correct
      ? 'Richtig.'
      : `Falsch. Richtig ist ${KEYS[rightDisplay]}: <span lang="en">${esc(right.en)}</span>`;
    this.updateScore();
    this.updateMeter(this.idx + 1);
    this.els.next.disabled = false;
    this.els.next.focus({ preventScroll: true });

    const rect = fb.getBoundingClientRect();
    const bottomLimit = window.innerHeight - 140;
    if (rect.bottom > bottomLimit) {
      fb.scrollIntoView({ block: 'nearest', behavior: viaKeyboard || prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  }

  private next(): void {
    const isExam = this.cfg.mode === 'exam';
    if (isExam) {
      if (this.selected === null) return;
      const q = this.q;
      const original = this.perm[this.selected]!;
      const correct = original === q.answer;
      const move = recordAnswer(q.id, correct, 'exam');
      this.log.push({ id: q.id, chosen: original, correct, move });
      this.updateMeter(this.idx + 1);
    } else if (!this.answered) {
      return;
    }
    if (this.idx >= this.cfg.questions.length - 1) {
      this.finish();
      return;
    }
    this.idx += 1;
    const hadFocus = this.cfg.root.contains(document.activeElement) || document.activeElement === document.body;
    this.render(true);
    // move focus to the new question for keyboard and screen reader users
    if (hadFocus) this.focusQuestion();
  }

  private finish(): void {
    const ms = performance.now() - this.started;
    this.destroy();
    this.cfg.onFinish(this.log, ms);
  }

  private quit(): void {
    if (this.cfg.mode === 'exam' && this.log.length > 0 && !this.quitArmed) {
      this.els.quit.textContent = 'Wirklich abbrechen?';
      this.els.quit.classList.add('is-armed');
      this.quitArmed = window.setTimeout(() => {
        this.quitArmed = undefined;
        this.els.quit.textContent = this.cfg.quitLabel ?? 'Beenden';
        this.els.quit.classList.remove('is-armed');
      }, 3000);
      return;
    }
    this.destroy();
    if (this.cfg.onQuit) this.cfg.onQuit(this.log);
    else this.cfg.onFinish(this.log, performance.now() - this.started);
  }

  private toggleDe(): void {
    this.showDe = !this.showDe;
    setSettings({ de: this.showDe });
    this.els.de.setAttribute('aria-pressed', String(this.showDe));
    this.els.stage.querySelectorAll<HTMLElement>('.qcard__de, .opt__de').forEach((el) => {
      el.hidden = !this.showDe;
    });
  }

  private updateMeter(done: number): void {
    const total = this.cfg.questions.length;
    const bar = this.els.meter.querySelector<HTMLElement>('span')!;
    bar.style.setProperty('--p', String(total ? done / total : 0));
    this.els.meter.setAttribute('aria-valuenow', String(done));
  }

  private updateScore(): void {
    if (!this.els.score) return;
    const right = this.log.filter((l) => l.correct).length;
    const wrong = this.log.length - right;
    this.els.score.innerHTML = `<span class="chip chip--ok">${ICON_CHECK}<span class="sr-only">Richtig: </span>${right}</span><span class="chip chip--bad">${ICON_X}<span class="sr-only">Falsch: </span>${wrong}</span>`;
  }

  private handleKey(e: KeyboardEvent): void {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    // WCAG 2.1.4: character shortcuts only while the quiz itself has focus
    if (!this.cfg.root.contains(document.activeElement)) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
    const k = e.key.toUpperCase();
    const map: Record<string, number> = { '1': 0, '2': 1, '3': 2, A: 0, B: 1, C: 2 };
    if (k in map) {
      e.preventDefault();
      this.choose(map[k]!, true);
      if (this.cfg.mode === 'exam') this.optionButtons()[map[k]!]?.focus({ preventScroll: true });
      return;
    }
    if (e.key === 'Enter' && !this.els.next.disabled) {
      const onControl = target?.tagName === 'BUTTON' || target?.tagName === 'A';
      const onOption = !!target?.classList.contains('opt');
      if (onControl && !onOption && target !== this.els.next) return;
      e.preventDefault();
      this.next();
    }
  }
}
