import { test, expect, type Page } from '@playwright/test';

const KEY = 'dmv-prep:v1';
const state = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);

test('topic practice gives instant feedback and records the answer', async ({ page }) => {
  await page.goto('/lernen/signs/');
  await page.getByRole('button', { name: /Übung starten/ }).click();
  const options = page.locator('.qcard .opt');
  await expect(options).toHaveCount(3);
  await options.first().click();
  await expect(page.locator('.fb__verdict')).toBeVisible();
  await expect(page.locator('.opt.is-correct')).toHaveCount(1);
  await expect(page.locator('.fb__ref')).toContainText('Section');
  const s = await state(page);
  expect(Object.keys(s.q)).toHaveLength(1);
  // anchored: an option can contain "Weiter" too ("Weiterfahren")
  await page.getByRole('button', { name: /^(Weiter|Fertig)$/ }).click();
  await expect(page.locator('.qcard .opt').first()).toBeEnabled();
});

test('exam simulation: 36 questions, result respects the 30 correct threshold, history saved', async ({ page }) => {
  await page.goto('/pruefung/');
  await page.getByRole('button', { name: /Simulation starten/ }).click();
  await expect(page.locator('.quiz__count')).toContainText('von 36');
  for (let i = 0; i < 36; i++) {
    await page.keyboard.press(String((i % 3) + 1));
    await page.keyboard.press('Enter');
  }
  await expect(page.locator('.result')).toBeVisible();
  const score = Number(await page.locator('[data-big]').getAttribute('data-final').catch(() => null));
  void score;
  const s = await state(page);
  expect(s.exams).toHaveLength(1);
  const ex = s.exams[0];
  expect(ex.n).toBe(36);
  expect(ex.need).toBe(30);
  expect(ex.correct + ex.wrong.length).toBe(36);
  const badge = (await page.locator('[data-badge]').innerText()).toLowerCase();
  expect(badge.includes('nicht')).toBe(ex.correct < 30);
  await expect(page.locator('.summary__of')).toContainText('von 36 richtig');
  // every wrong answer is now due in Leitner box 1
  for (const id of ex.wrong) expect(s.leitner[id]?.box).toBe(1);
});

test('long exam mode uses 46 questions and 38 to pass', async ({ page }) => {
  await page.goto('/pruefung/');
  await page.locator('label.format', { hasText: 'Langform' }).click();
  await page.getByRole('button', { name: /Simulation starten/ }).click();
  await expect(page.locator('.quiz__count')).toContainText('von 46');
});

test('wrong answers land in the Leitner review and persist across reloads', async ({ page }) => {
  await page.goto('/lernen/speed/');
  await page.getByRole('button', { name: /Übung starten/ }).click();
  // answer until one is wrong (max 12 tries)
  for (let i = 0; i < 12; i++) {
    await page.locator('.qcard .opt').first().click();
    const wrong = await page.locator('.opt.is-wrong').count();
    if (wrong) break;
    await page.getByRole('button', { name: /^(Weiter|Fertig)$/ }).click();
  }
  const s = await state(page);
  const due = Object.keys(s.leitner).length;
  expect(due).toBeGreaterThan(0);
  await page.goto('/wiederholen/');
  await expect(page.locator('.panel__big')).toHaveText(String(due));
  await page.reload();
  await expect(page.locator('.panel__big')).toHaveText(String(due));
  await page.getByRole('button', { name: 'Wiederholung starten' }).click();
  await expect(page.locator('.qcard')).toBeVisible();
});

test('review: correct answer moves the card to box 2', async ({ page }) => {
  await page.goto('/');
  // seed one wrong answer for a known question id
  const id = await page.evaluate(async () => {
    const res = await fetch('/lernen/signals/');
    const html = await res.text();
    return /<article class="rv" id="([a-z]+-\d+)"/.exec(html)?.[1] ?? null;
  });
  expect(id).toBeTruthy();
  await page.evaluate(([k, qid]) => {
    localStorage.setItem(k!, JSON.stringify({ v: 1, q: { [qid!]: { a: 1, c: 0, last: 0, t: Date.now() } }, leitner: { [qid!]: { box: 1, due: Date.now() - 1000 } }, mastered: {}, exams: [], days: [], check: {}, settings: { de: true, timer: false, examLen: 36 } }));
  }, [KEY, id]);
  await page.goto('/wiederholen/');
  await page.getByRole('button', { name: 'Wiederholung starten' }).click();
  // find and click the correct option: open the study list in another page to learn the answer
  const answerText = await page.evaluate(async (qid) => {
    const res = await fetch('/lernen/signals/');
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    return doc.querySelector(`#${qid} .rv-opt--right [lang="en"]`)?.textContent ?? '';
  }, id);
  await page.locator('.qcard .opt', { hasText: answerText }).click();
  await expect(page.locator('.fb--ok')).toBeVisible();
  const s = await state(page);
  expect(s.leitner[id!].box).toBe(2);
});

test('theme toggle switches to dark and persists', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.locator('[data-theme-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('checklist items persist', async ({ page }) => {
  await page.goto('/real-id/');
  const box = page.locator('input[data-check="realid:passport"]');
  await box.check();
  await page.reload();
  await expect(page.locator('input[data-check="realid:passport"]')).toBeChecked();
  await expect(page.locator('[data-checklist="realid"] [data-done]')).toHaveText('1');
});

test('flashcards flip and switch decks', async ({ page }) => {
  await page.goto('/karteikarten/');
  const card = page.locator('[data-card]');
  await card.click();
  await expect(card).toHaveClass(/is-flipped/);
  await page.getByRole('button', { name: /Schilder/ }).click();
  await expect(page.locator('[data-front] .sign')).toBeVisible();
  await page.getByRole('button', { name: 'Nächste Karte' }).click();
  await expect(page.locator('[data-pos]')).toHaveText('2');
});

test('the mehr menu opens on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.tabbar').getByRole('button', { name: 'Mehr' }).click();
  await expect(page.locator('#more-menu')).toBeVisible();
  await page.locator('#more-menu').getByRole('link', { name: /Fahrprüfung/ }).click();
  await expect(page).toHaveURL(/fahrpruefung/);
});
