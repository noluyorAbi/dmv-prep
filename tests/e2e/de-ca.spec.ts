import { test, expect } from '@playwright/test';

// Germany vs. California: comparison page, tag filter practice, scene images and explainer videos.

const VIDEO = /\/media\/[a-z-]+\.(webm|mp4)$/;

test('comparison page: every card shows both sides with sources and links to practice', async ({ page }) => {
  await page.goto('/deutschland-kalifornien/');
  const cards = page.locator('article.dc');
  const n = await cards.count();
  expect(n).toBeGreaterThanOrEqual(15);
  for (let i = 0; i < n; i++) {
    const card = cards.nth(i);
    await expect(card.locator('.dc__short--de strong')).not.toBeEmpty();
    await expect(card.locator('.dc__short--ca strong')).not.toBeEmpty();
    await expect(card.locator('.dc__body--de .dc__src a').first()).toHaveAttribute('href', /gesetze-im-internet\.de\/(stvo_2013|stvg)\//);
    await expect(card.locator('.dc__body--ca .dc__src a').first()).toHaveAttribute('href', /dmv\.ca\.gov\/portal\/handbook\/california-driver-handbook\//);
    await expect(card.locator('.dc__practice')).toHaveAttribute('href', /\/lernen\/deutschland-kalifornien\/\?karte=/);
  }
  // all scene images exist and are SVG
  const srcs = await page.locator('figure.scene img').evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')));
  expect(srcs.length).toBeGreaterThanOrEqual(10);
  for (const src of srcs) {
    const res = await page.request.get(src!);
    expect(res.status(), src!).toBe(200);
    expect(res.headers()['content-type']).toContain('image/svg+xml');
  }
});

test('tag filter: practice only the de-vs-ca questions, or the questions of one card', async ({ page }) => {
  await page.goto('/lernen/deutschland-kalifornien/');
  const total = Number(await page.locator('[data-count]').innerText());
  expect(total).toBeGreaterThanOrEqual(30);
  await expect(page.locator('details.study .rv')).toHaveCount(total);

  await page.goto('/lernen/deutschland-kalifornien/?karte=rechts-bei-rot');
  await expect(page.locator('[data-filter]')).toBeVisible();
  await expect(page.locator('[data-count]')).toHaveText('2');
  await page.getByRole('button', { name: /Übung starten/ }).click();
  await expect(page.locator('.quiz__count')).toContainText('von 2');

  // an unknown card falls back to the full set
  await page.goto('/lernen/deutschland-kalifornien/?karte=nope');
  await expect(page.locator('[data-filter]')).toBeHidden();
  await expect(page.locator('[data-count]')).toHaveText(String(total));
});

test('explainer videos load lazily, play muted in a loop and can be paused', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (r) => VIDEO.test(new URL(r.url()).pathname) && requested.push(new URL(r.url()).pathname));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/deutschland-kalifornien/');
  expect(requested).toHaveLength(0);

  const fig = page.locator('#four-way-stop figure.explainer');
  await fig.scrollIntoViewIfNeeded();
  const video = fig.locator('video');
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused && v.readyState >= 2)).toBe(true);
  expect(await video.evaluate((v: HTMLVideoElement) => v.muted && v.loop && v.playsInline)).toBe(true);
  expect(requested.some((p) => p.startsWith('/media/four-way-stop.'))).toBe(true);
  expect(requested.every((p) => p.startsWith('/media/four-way-stop.') || p.startsWith('/media/rig'))).toBe(true);

  const toggle = fig.getByRole('button', { name: 'Animation anhalten' });
  await toggle.click();
  await expect(fig.getByRole('button', { name: 'Animation abspielen' })).toBeVisible();
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
});

test('reduced motion: no video is requested, the poster stays, play on demand', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const requested: string[] = [];
  page.on('request', (r) => VIDEO.test(new URL(r.url()).pathname) && requested.push(new URL(r.url()).pathname));
  await page.goto('/deutschland-kalifornien/');
  for (const id of ['#four-way-stop', '#rechts-bei-rot', '#einfaedeln', '#schulbus']) {
    await page.locator(id).scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
  }
  expect(requested).toHaveLength(0);
  const fig = page.locator('#schulbus figure.explainer');
  await expect(fig.locator('img')).toBeVisible();
  expect(await fig.locator('video source').count()).toBe(0);

  await fig.getByRole('button', { name: 'Animation abspielen' }).click();
  await expect.poll(() => fig.locator('video').evaluate((v: HTMLVideoElement) => !v.paused)).toBe(true);
  expect(requested.some((p) => p.startsWith('/media/school-bus.'))).toBe(true);
});

test('explainer on a slow connection: the button shows the intent and a tap pauses, the next tap plays', async ({ page }) => {
  await page.route(/\/media\/[a-z-]+\.(webm|mp4)$/, async (route) => {
    await new Promise((r) => setTimeout(r, 1500));
    await route.continue();
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/deutschland-kalifornien/');
  const fig = page.locator('#four-way-stop figure.explainer');
  await fig.scrollIntoViewIfNeeded();
  // autoplay was requested, so the button already offers to pause while the file loads
  const pauseBtn = fig.getByRole('button', { name: 'Animation anhalten' });
  await expect(pauseBtn).toBeVisible();
  await pauseBtn.click();
  await expect(fig.getByRole('button', { name: 'Animation abspielen' })).toBeVisible();
  await page.waitForTimeout(2000);
  expect(await fig.locator('video').evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await fig.getByRole('button', { name: 'Animation abspielen' }).click();
  await expect.poll(() => fig.locator('video').evaluate((v: HTMLVideoElement) => !v.paused && v.readyState >= 2)).toBe(true);
  // playback starts at the poster frame, so the picture does not jump
  expect(await fig.locator('video').evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(2);
});

test('explainer when the media cannot load: poster stays and the dead button disappears', async ({ page }) => {
  await page.route(/\/media\/[a-z-]+\.(webm|mp4)$/, (route) => route.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/deutschland-kalifornien/');
  const fig = page.locator('#four-way-stop figure.explainer');
  await fig.scrollIntoViewIfNeeded();
  await expect(fig.locator('[data-toggle]')).toBeHidden();
  await expect(fig.locator('img')).toBeVisible();
});

test('card filter: singular count, notice stays during the round, summary offers all questions', async ({ page }) => {
  await page.goto('/lernen/deutschland-kalifornien/?karte=hupe');
  await expect(page.locator('.start__count')).toHaveText('1 Frage');
  await page.getByRole('button', { name: /Übung starten/ }).click();
  await expect(page.locator('[data-filter]')).toBeVisible();
  await page.locator('.qcard .opt').first().click();
  await page.getByRole('button', { name: /^(Weiter|Fertig|Auswertung)/ }).click();
  await expect(page.getByRole('link', { name: /^Alle \d+ Fragen$/ }).last()).toBeVisible();
});

test('explainer falls back to the mp4 (H.264) file when webm cannot be used', async ({ page }) => {
  await page.route(/\/media\/[a-z-]+\.webm$/, (route) => route.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/deutschland-kalifornien/');
  const fig = page.locator('#schulbus figure.explainer');
  await fig.scrollIntoViewIfNeeded();
  const video = fig.locator('video');
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused && v.readyState >= 2)).toBe(true);
  expect(await video.evaluate((v: HTMLVideoElement) => v.currentSrc)).toMatch(/\/media\/school-bus\.mp4$/);
  await expect(fig.locator('[data-toggle]')).toBeVisible();
});
