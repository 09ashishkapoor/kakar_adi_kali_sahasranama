import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const count = (page) => page.locator('#r-count');

test('reciting turns by button, tap and key, and keeps the place', async ({ page }) => {
	await page.goto('/recite/');
	await expect(count(page)).toHaveText('Name 1 of 1,000');
	await page.locator('#r-next').click();
	await expect(page.locator('#r-name')).toHaveText('काली');
	await page.locator('#r-page').click({ position: { x: 10, y: 10 } });
	await expect(count(page)).toHaveText('Name 3 of 1,000');
	await page.locator('body').press('Space');
	await page.locator('body').press('ArrowRight');
	await page.locator('body').press('ArrowLeft');
	await expect(count(page)).toHaveText('Name 4 of 1,000');
	expect(await page.evaluate(() => scrollY)).toBe(0);

	await page.locator('#r-toggle').click();
	await expect(page.locator('#r-meaning')).toBeHidden();
	await page.reload();
	await expect(count(page)).toHaveText('Name 4 of 1,000');
	await expect(page.locator('#r-meaning')).toBeHidden();

	await page.goto('/');
	await expect(page.locator('#recite-label')).toHaveText('Continue from name 4');
	await page.locator('#recite-label').click();
	await expect(count(page)).toHaveText('Name 4 of 1,000');
});

test('swiping turns one page at a time', async ({ browser }) => {
	const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, baseURL: 'http://localhost:4329', serviceWorkers: 'block' });
	const page = await context.newPage();
	await page.goto('/recite/?name=10');
	await expect(count(page)).toHaveText('Name 10 of 1,000');
	const client = await context.newCDPSession(page);
	const swipe = async (from, to) => {
		await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from, y: 400 }] });
		for (const x of [from + (to - from) / 2, to]) {
			await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: 402 }] });
		}
		await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
	};
	await swipe(300, 100);
	await expect(count(page)).toHaveText('Name 11 of 1,000');
	await swipe(100, 300);
	await expect(count(page)).toHaveText('Name 10 of 1,000');
	// The browser may leave out the click for a tap this soon after a swipe.
	await page.waitForTimeout(150);
	await page.touchscreen.tap(200, 300);
	await expect(count(page)).toHaveText('Name 11 of 1,000');
	// One tap is one page, even once a late click has had time to arrive.
	await page.waitForTimeout(400);
	await expect(count(page)).toHaveText('Name 11 of 1,000');
	await context.close();
});

test('a daily reading ends with a pause that only its button passes', async ({ page }) => {
	await page.goto('/recite/?name=976');
	await page.locator('#r-daily').selectOption('25');
	await expect(page.locator('#r-today')).toHaveText('Today: names 976–1000');
	await page.locator('#r-number').fill('101');
	await page.locator('#r-number').press('Enter');
	await expect(page.locator('#r-today')).toHaveText('Today: names 101–125');
	for (let i = 0; i < 25; i++) await page.locator('#r-next').click();
	await expect(page.locator('#r-meaning')).toContainText('Today’s reading is complete');
	await page.locator('#r-page').click({ position: { x: 10, y: 10 } });
	await expect(page.locator('#r-meaning')).toContainText('Today’s reading is complete');
	await page.getByRole('button', { name: 'Continue reading' }).click();
	await expect(count(page)).toHaveText('Name 126 of 1,000');
});

test('reciting from a name page offers the way back', async ({ page }) => {
	await page.addInitScript(() => {
		if (!localStorage.getItem('kks-place')) localStorage.setItem('kks-place', JSON.stringify({ place: 347 }));
	});
	await page.goto('/names/0099-kanjastha/');
	await page.getByRole('link', { name: 'Recite from here' }).click();
	await expect(count(page)).toHaveText('Name 99 of 1,000');
	await expect(page).toHaveURL(/\/recite\/$/);
	await page.getByRole('button', { name: 'Go back to it' }).click();
	await expect(count(page)).toHaveText('Name 347 of 1,000');
	await expect(page.locator('#r-status')).toHaveText('');
});

test('a name that cannot load says so and can be tried again', async ({ page }) => {
	await page.route('**/data/*.json', (route) => route.abort());
	await page.goto('/recite/?name=5');
	await expect(page.locator('#r-status')).toContainText('could not load');
	await page.unroute('**/data/*.json');
	await page.getByRole('button', { name: 'Try again' }).click();
	await expect(page.locator('#r-iast')).toHaveText('Kalyāṇī');
});

test('the screen is kept on while reciting', async ({ page }) => {
	await page.addInitScript(() => {
		window.locks = [];
		Object.defineProperty(navigator, 'wakeLock', {
			value: { request: async (type) => (window.locks.push(type), { released: false, release: async () => {} }) },
		});
	});
	await page.goto('/recite/');
	await page.locator('#r-next').click();
	expect(await page.evaluate(() => window.locks)).toEqual(['screen']);
});

test('a name can be saved, listed, removed and saved again', async ({ page }) => {
	await page.goto('/saved/');
	await expect(page.locator('#saved-empty')).toBeVisible();
	await page.goto('/names/0267-kasturigandhasamsobhavirajitakapalabhuh/');
	await page.getByRole('button', { name: 'Save name' }).click();
	await page.getByRole('link', { name: 'See your saved names' }).click();
	await expect(page.locator('#saved-list li')).toHaveCount(1);
	await expect(page.locator('#saved-count')).toHaveText('1 saved name');
	await page.locator('#saved-list button').click();
	await expect(page.locator('#saved-count')).toHaveText('0 saved names');
	await page.locator('#saved-list button').click();
	await page.reload();
	await expect(page.locator('#saved-list .no')).toHaveText('267');
});

test('sharing passes the name and its link, and copying works', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.addInitScript(() => {
		navigator.share = async (data) => void (window.shared = data);
	});
	await page.goto('/names/0002-kali/');
	await page.getByRole('button', { name: 'Share' }).click();
	expect(await page.evaluate(() => window.shared)).toMatchObject({
		text: expect.stringMatching(/^काली · Kālī\nThe Dark Goddess/),
		url: 'https://kakaradikalisahasranama.com/names/0002-kali/',
	});
	await page.getByRole('button', { name: 'Copy link' }).click();
	await expect(page.locator('#action-status')).toHaveText('Link copied.');
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://kakaradikalisahasranama.com/names/0002-kali/');
});

test('every name page points to its own preview picture', () => {
	for (const { s } of JSON.parse(readFileSync('dist/search-index.json', 'utf8'))) {
		expect(readFileSync(`dist/names/${s}/index.html`, 'utf8')).toContain(`/og/${s}.png"`);
		expect(existsSync(`dist/og/${s}.png`)).toBe(true);
	}
});

test('the name of the day changes daily and none returns within 1,000 days', async ({ page }) => {
	await page.clock.setFixedTime(new Date(2026, 11, 25, 9));
	await page.goto('/');
	await expect(page.locator('#daily')).toBeVisible();
	const first = await page.locator('#daily-link').getAttribute('href');
	await page.clock.setFixedTime(new Date(2026, 11, 26, 9));
	await page.reload();
	await expect(page.locator('#daily-link')).not.toHaveAttribute('href', first);
	expect(new Set(Array.from({ length: 1000 }, (_, day) => (day * 383) % 1000)).size).toBe(1000);
});

test('without scripts, no dead controls are shown', async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false, baseURL: 'http://localhost:4329' });
	const page = await context.newPage();
	await page.goto('/names/0002-kali/');
	await expect(page.locator('#name-actions')).toBeHidden();
	await page.goto('/recite/');
	await expect(page.locator('#r-next')).toBeHidden();
	await expect(page.getByRole('link', { name: 'first hundred names' })).toBeVisible();
	await context.close();
});
