import { test, expect, type Page } from '@playwright/test';

// Progress logic: Leitner scheduling and counts, the progress page, storage failures and input edge cases.

const KEY = 'dmv-prep:v1';
const DAY = 86_400_000;
const state = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);

const blank = () => ({ v: 1, q: {}, leitner: {}, mastered: {}, exams: [], days: [], check: {}, settings: { de: true, timer: false, examLen: 36 } });
/** Fields of the stored progress to set, the rest stays empty. */
type Progress = Record<string, unknown>;

/** Stores a progress state for the site's origin (via a page without scripts). */
async function seed(page: Page, s: Progress) {
  await page.goto('/robots.txt');
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify({ ...blank(), ...s })] as const);
}

const exportFile = (s: Progress) => ({
  name: 'dmv-prep-fortschritt.json',
  mimeType: 'application/json',
  buffer: Buffer.from(JSON.stringify({ ...blank(), ...s })),
});

const exam = (at: number, correct: number) => ({ at, n: 36, need: 30, correct, ms: 600_000, wrong: [], topics: {} });

/** Question text to the text of its right option, from the study list on a topic page. */
async function answerKey(page: Page, topic: string): Promise<Record<string, string>> {
  return page.evaluate(async (t) => {
    const doc = new DOMParser().parseFromString(await (await fetch(`/lernen/${t}/`)).text(), 'text/html');
    const key: Record<string, string> = {};
    doc.querySelectorAll('article.rv').forEach((a) => {
      key[a.querySelector('.rv__q')!.textContent!.trim()] = a.querySelector('.rv-opt--right [lang="en"]')!.textContent!.trim();
    });
    return key;
  }, topic);
}

/** Answers the question on screen, right or wrong, and waits for the feedback. */
async function answer(page: Page, key: Record<string, string>, correct: boolean) {
  const q = (await page.locator('.qcard__q').textContent())!.trim();
  const right = key[q];
  expect(right, `answer for "${q}"`).toBeTruthy();
  const isRight = page.getByText(right!, { exact: true });
  const options = page.locator('.qcard .opt');
  await (correct ? options.filter({ has: isRight }) : options.filter({ hasNot: isRight }).first()).click();
  await expect(page.locator('.qcard__feedback')).toBeVisible();
}

test('progress for question ids the bank does not have stays out of counts and due lists', async ({ page }) => {
  const now = Date.now();
  const q: Record<string, unknown> = { 'zzz-01': { a: 1, c: 1, last: 1, t: now } };
  for (let i = 1; i <= 9; i++) q[`row-0${i}`] = { a: 1, c: 1, last: 1, t: now };
  await seed(page, {
    q,
    leitner: { 'zzz-99': { box: 1, due: now - 1000 }, 'row-10': { box: 1, due: now - 1000 } },
    mastered: { 'zzz-98': now },
  });

  await page.goto('/');
  await expect(page.locator('[data-ready-hint]')).toHaveText(/^9 von \d+ Fragen zuletzt richtig beantwortet\.$/);
  await expect(page.locator('[data-due]')).toHaveText('1');
  await page.goto('/fortschritt/');
  await expect(page.locator('[data-k="sure"]')).toHaveText('9');

  await page.goto('/wiederholen/');
  await expect(page.locator('.panel__big')).toHaveText('1');
  await expect(page.locator('[data-box="1"] [data-box-count]')).toHaveText('1');
  await expect(page.locator('[data-mastered]')).toHaveText('');
  await expect(page.locator('.due-badge')).toHaveText('1');
  const key = await answerKey(page, 'right-of-way');
  await page.getByRole('button', { name: 'Wiederholung starten' }).click();
  await answer(page, key, true);
  await page.getByRole('button', { name: 'Fertig' }).click();
  await expect(page.locator('.summary')).toBeVisible();
  // nothing left that could be asked, so no "Weiter (n fällig)" that would start an empty round
  await expect(page.locator('.summary__actions')).toHaveText('Zur Übersicht');
  await expect(page.locator('.due-badge')).toBeHidden();

  // the unknown entries are kept in storage, only left out
  const s = await state(page);
  expect(s.leitner['zzz-99']).toBeTruthy();
  expect(s.q['zzz-01']).toBeTruthy();

  await seed(page, { leitner: { 'zzz-99': { box: 1, due: now - 1000 } } });
  await page.goto('/wiederholen/');
  await expect(page.locator('[data-panel]')).toContainText('Noch keine Fehler gesammelt.');
  await expect(page.locator('.due-badge')).toBeHidden();
});

test.describe('Leitner schedule in calendar days (America/Los_Angeles)', () => {
  test.use({ timezoneId: 'America/Los_Angeles' });

  test('a card due in 1 day is due from the start of the next learning day (04:00)', async ({ page }) => {
    const answered = new Date('2026-12-04T19:30:00-08:00');
    await page.clock.setFixedTime(answered);
    await seed(page, { leitner: { 'row-01': { box: 1, due: answered.getTime() - 1000 } } });
    await page.goto('/wiederholen/');
    const key = await answerKey(page, 'right-of-way');
    await page.getByRole('button', { name: 'Wiederholung starten' }).click();
    await answer(page, key, true);
    expect((await state(page)).leitner['row-01']).toEqual({ box: 2, due: Date.parse('2026-12-05T04:00:00-08:00') });

    // same evening and just after midnight: still the same learning day, not due yet
    await page.clock.setFixedTime(new Date('2026-12-05T00:05:00-08:00'));
    await page.goto('/wiederholen/');
    await expect(page.locator('.panel__title')).toHaveText('Gerade ist nichts fällig.');
    await expect(page.locator('.panel__text')).toContainText('Nächste Wiederholung am 05.12.2026.');
    await expect(page.locator('.due-badge')).toBeHidden();

    // next morning, earlier in the day than the answer was given: due
    await page.clock.setFixedTime(new Date('2026-12-05T08:00:00-08:00'));
    await page.goto('/wiederholen/');
    await expect(page.locator('.panel__big')).toHaveText('1');
    await expect(page.locator('.due-badge')).toHaveText('1');
    await page.goto('/');
    await expect(page.locator('[data-due]')).toHaveText('1');
  });

  test('cards stored with the old exact due time are due from the start of that day', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-05T08:00:00-08:00'));
    await seed(page, { leitner: { 'row-02': { box: 2, due: Date.parse('2026-12-05T19:30:00-08:00') } } });
    await page.goto('/wiederholen/');
    await expect(page.locator('.panel__big')).toHaveText('1');
  });

  test('a 2 day wait across the end of daylight saving time still ends at 04:00 local time', async ({ page }) => {
    // Saturday 20:00 PDT plus 2 days is Monday 04:00 PST: 33 hours, because Sunday 1 Nov 2026 has 25
    const answered = new Date('2026-10-31T20:00:00-07:00');
    await page.clock.setFixedTime(answered);
    await seed(page, { leitner: { 'row-03': { box: 2, due: answered.getTime() - 1000 } } });
    await page.goto('/wiederholen/');
    const key = await answerKey(page, 'right-of-way');
    await page.getByRole('button', { name: 'Wiederholung starten' }).click();
    await answer(page, key, true);
    expect((await state(page)).leitner['row-03']).toEqual({ box: 3, due: Date.parse('2026-11-02T04:00:00-08:00') });
  });
});

test('an early review ("vorziehen") keeps the card in its box', async ({ page }) => {
  const due = Date.now() + 3 * DAY;
  await seed(page, { leitner: { 'row-04': { box: 2, due } } });
  await page.goto('/wiederholen/');
  await expect(page.locator('.panel__title')).toHaveText('Gerade ist nichts fällig.');
  const key = await answerKey(page, 'right-of-way');
  for (let round = 0; round < 2; round++) {
    await page.getByRole('button', { name: 'Alle 1 vorziehen' }).click();
    await answer(page, key, true);
    expect((await state(page)).leitner['row-04']).toEqual({ box: 2, due });
    await page.getByRole('button', { name: 'Fertig' }).click();
    await expect(page.locator('#summary-title')).toHaveText('Alle richtig.');
    await expect(page.locator('.summary')).toContainText('1 bleibt in ihrer Box (vorgezogen).');
    await page.getByRole('link', { name: 'Zur Übersicht' }).click();
  }
});

test('review summary: a box 5 card answered right counts as learned, the badge follows the round', async ({ page }) => {
  const past = Date.now() - 1000;
  await seed(page, { leitner: { 'row-05': { box: 5, due: past }, 'row-06': { box: 1, due: past - 1000 } } });
  await page.goto('/wiederholen/');
  await expect(page.locator('.due-badge')).toHaveText('2');
  const key = await answerKey(page, 'right-of-way');
  await page.getByRole('button', { name: 'Wiederholung starten' }).click();
  // box 1 comes first: answer it wrong, then the box 5 card right
  await answer(page, key, false);
  await page.getByRole('button', { name: 'Weiter', exact: true }).click();
  await answer(page, key, true);
  await page.getByRole('button', { name: 'Fertig' }).click();
  await expect(page.locator('#summary-title')).toHaveText('Runde geschafft.');
  await expect(page.locator('.summary')).toContainText('1 gelernt, 1 zurück in Box 1.');
  await expect(page.locator('.due-badge')).toHaveText('1');
  const s = await state(page);
  expect(s.leitner['row-05']).toBeUndefined();
  expect(s.mastered['row-05']).toBeGreaterThan(0);
  expect(s.leitner['row-06'].box).toBe(1);
});

test('progress page: reset clears the simulation history and the due badge', async ({ page }) => {
  const now = Date.now();
  await seed(page, { leitner: { 'row-07': { box: 1, due: now - 1000 } }, exams: [exam(now - 2 * DAY, 25), exam(now - DAY, 31), exam(now, 33)] });
  await page.goto('/fortschritt/');
  await expect(page.locator('.elist li')).toHaveCount(3);
  await expect(page.locator('.bars li')).toHaveCount(3);
  await expect(page.locator('.due-badge')).toHaveText('1');
  await page.locator('[data-reset]').click();
  await page.locator('[data-reset]').click();
  await expect(page.locator('[data-data-msg]')).toContainText('Lernstand gelöscht');
  await expect(page.locator('[data-k="exams"]')).toHaveText('0');
  await expect(page.locator('.elist li')).toHaveCount(0);
  await expect(page.locator('.bars li')).toHaveCount(0);
  await expect(page.locator('[data-exams]')).toContainText('Noch keine Simulation.');
  await expect(page.locator('.due-badge')).toBeHidden();
});

test('progress page: import replaces the history and derives a missing pass mark from the exam format', async ({ page }) => {
  const now = Date.now();
  await seed(page, { exams: [exam(now - DAY, 31), exam(now, 33)] });
  await page.goto('/fortschritt/');
  await expect(page.locator('.elist li')).toHaveCount(2);
  const msg = page.locator('[data-data-msg]');

  await page.locator('[data-import]').setInputFiles(exportFile({}));
  await expect(msg).toHaveText('Import erfolgreich. Dein Stand wurde übernommen.');
  await expect(page.locator('.elist li')).toHaveCount(0);
  await expect(page.locator('[data-exams]')).toContainText('Noch keine Simulation.');

  // older records without `need`: 38 of 46 and 30 of 36 pass, as in the simulation
  const old = (n: number, correct: number) => ({ at: now, n, correct, ms: 1000, wrong: [], topics: {} });
  await page.locator('[data-import]').setInputFiles(exportFile({ exams: [old(36, 30), old(46, 38)] }));
  await expect(msg).toHaveText('Import erfolgreich. Dein Stand wurde übernommen.');
  await expect(page.locator('.elist li')).toHaveCount(2);
  await expect(page.locator('.elist .chip')).toHaveText(['bestanden', 'bestanden']);
  expect((await state(page)).exams.map((e: { need: number }) => e.need)).toEqual([30, 38]);
});

test('timestamps outside the Date range are dropped instead of breaking pages', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const now = Date.now();
  await seed(page, {
    q: { 'row-08': { a: 1, c: 0, last: 0, t: 1e20 } },
    leitner: { 'row-08': { box: 2, due: 1e20 }, 'row-09': { box: 1, due: now - 1000 } },
    mastered: { 'row-10': -1e20 },
    exams: [exam(1e20, 30), exam(now, 31)],
  });
  await page.goto('/wiederholen/');
  await expect(page.locator('.panel__big')).toHaveText('1');
  await page.goto('/fortschritt/');
  await expect(page.locator('.elist li')).toHaveCount(1);
  await expect(page.locator('[data-set="de"]')).toBeChecked();
  await page.goto('/pruefung/');
  await page.getByRole('button', { name: /Simulation starten/ }).click();
  await expect(page.locator('.quiz__count')).toContainText('von 36');
  expect(errors).toEqual([]);
});

test('blocked storage: a notice says progress is not saved, once per page', async ({ page }) => {
  await page.goto('/lernen/signs/');
  const note = page.locator('[data-storage-note]');
  await expect(note).toBeHidden();

  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Access is denied for this document.', 'SecurityError');
      },
    });
  });
  await page.reload();
  await expect(note).toBeVisible();
  await expect(note).toContainText('Dein Fortschritt wird nicht gespeichert.');
  await note.getByRole('button', { name: 'Hinweis schließen' }).click();
  await expect(note).toBeHidden();
  // answering fails to save again, the dismissed notice stays away
  await page.getByRole('button', { name: /Übung starten/ }).click();
  await page.locator('.qcard .opt').first().click();
  await expect(page.locator('.qcard__feedback')).toBeVisible();
  await expect(note).toBeHidden();
});

test('an import that cannot be written is reported as failed and not applied', async ({ page }) => {
  // simulate a full storage: the progress key takes nothing larger than 100 kB
  await page.addInitScript((k) => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, value: string) {
      if (key === k && value.length > 100_000) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
      return setItem.call(this, key, value);
    };
  }, KEY);
  const now = Date.now();
  await seed(page, { q: { 'row-01': { a: 1, c: 1, last: 1, t: now } } });
  await page.goto('/fortschritt/');
  await expect(page.locator('[data-k="sure"]')).toHaveText('1');

  const q: Record<string, unknown> = {};
  for (let i = 2; i <= 9; i++) q[`row-0${i}`] = { a: 1, c: 1, last: 1, t: now };
  for (let i = 0; i < 4000; i++) q[`old-${i}`] = { a: 1, c: 1, last: 1, t: now };
  await page.locator('[data-import]').setInputFiles(exportFile({ q }));
  await expect(page.locator('[data-data-msg]')).toContainText('Import nicht gespeichert');
  await expect(page.locator('[data-k="sure"]')).toHaveText('1');
  await page.reload();
  await expect(page.locator('[data-k="sure"]')).toHaveText('1');
});

test('quiz: Enter continues after a double click or a click on the explanation', async ({ page }) => {
  await page.goto('/lernen/speed/');
  await page.getByRole('button', { name: /Übung starten/ }).click();
  await page.locator('.qcard .opt').first().dblclick();
  await page.keyboard.press('Enter');
  await expect(page.locator('.quiz__count')).toContainText('Frage 2 von');

  await page.locator('.qcard .opt').first().click();
  await page.locator('.fb__explain').click();
  await page.keyboard.press('Enter');
  await expect(page.locator('.quiz__count')).toContainText('Frage 3 von');

  // character shortcuts still need focus inside the quiz (WCAG 2.1.4)
  await page.locator('.site-footer').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('1');
  await expect(page.locator('.qcard__feedback')).toBeHidden();
});

test.describe('flashcards on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 412, height: 839 } });

  test('the first tap after a swipe flips the new card', async ({ page, context }) => {
    await page.goto('/karteikarten/');
    const card = page.locator('[data-card]');
    await card.scrollIntoViewIfNeeded();
    const box = (await card.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;

    // a real touch swipe to the left (it ends without a click)
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 8; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - (150 * i) / 8, y }] });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(page.locator('[data-pos]')).toHaveText('2');
    await expect(card).not.toHaveClass(/is-flipped/);

    await page.touchscreen.tap(x, y);
    await expect(card).toHaveClass(/is-flipped/);
    await page.touchscreen.tap(x, y);
    await expect(card).not.toHaveClass(/is-flipped/);
  });
});

test('the nav badge does not change during a simulation, only after it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/pruefung/');
  await page.getByRole('button', { name: /Simulation starten/ }).click();
  const badge = page.locator('.due-badge').first();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press(String((i % 3) + 1));
    await page.keyboard.press('Enter');
    await expect(badge).toBeHidden();
  }
});

test('the home page returns to its empty state when progress is reset in another tab', async ({ page, context }) => {
  await page.goto('/lernen/signs/');
  await page.getByRole('button', { name: /Übung starten/ }).click();
  await page.locator('.qcard .opt').first().click();
  await page.goto('/');
  await expect(page.locator('[data-cta-label]')).toHaveText('Weiterlernen');
  const other = await context.newPage();
  await other.goto('/fortschritt/');
  other.on('dialog', (d) => d.accept());
  await other.evaluate(() => localStorage.removeItem('dmv-prep:v1'));
  await other.close();
  await expect(page.locator('[data-cta-label]')).toHaveText('Jetzt lernen');
  await expect(page.locator('[data-ready-hint]')).toContainText('Noch keine Fragen beantwortet');
});
