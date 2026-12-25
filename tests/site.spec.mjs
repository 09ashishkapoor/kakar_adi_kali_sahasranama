import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { rankRows } from '../src/lib/rank.js';
import { fold } from '../src/lib/text.js';

const TEMPLATES = [
	'/', '/names/', '/names/1-100/', '/names/0100-kanjadharini/', '/about/', '/sources/', '/privacy/', '/colophon/',
	'/changelog/', '/kakaradi-kali-sahasranama/', '/kali-sahasranama-lyrics/', '/kali-sahasranama-benefits/',
	'/kali-sahasranama-pdf/', '/the-book/', '/offline/', '/recite/', '/saved/', '/themes/', '/themes/desire-and-love/', '/names/1000-krimkrimhrimhrimhrumhumphatsvahamantrarupini/', '/download/', '/no-such-page/',
];

const theme = (page) => page.evaluate(() => document.documentElement.dataset.theme ?? 'day');
const hits = (page) => page.locator('#hits .n').allTextContents();

for (const path of TEMPLATES) {
	test(`${path} loads cleanly and fits a small phone`, async ({ page }) => {
		const problems = [];
		page.on('pageerror', (error) => problems.push(error.message));
		page.on('console', (message) => {
			if (message.type() === 'error' && !message.text().includes('404')) problems.push(message.text());
		});
		await page.setViewportSize({ width: 320, height: 700 });
		await page.goto(path, { waitUntil: 'networkidle' });
		expect(problems).toEqual([]);
		if (path !== '/download/') {
			expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
		}
		const ids = await page.locator('[id]').evaluateAll((nodes) => nodes.map((node) => node.id));
		expect(new Set(ids).size).toBe(ids.length);
	});
}

test('security headers are sent and foreign inline scripts are blocked', async ({ page }) => {
	const response = await page.goto('/');
	const headers = response.headers();
	expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
	expect(headers['content-security-policy']).toMatch(/script-src 'self' 'sha256-/);
	expect(headers['x-frame-options']).toBe('DENY');
	const ran = await page.evaluate(() => {
		const script = document.createElement('script');
		script.textContent = 'window.injected = true';
		document.body.append(script);
		return window.injected === true;
	});
	expect(ran).toBe(false);
});

test.describe('theme', () => {
	test('toggle swaps moon for sun and survives a reload', async ({ page }) => {
		await page.goto('/about/');
		await expect(page.locator('.to-night svg')).toBeVisible();
		await expect(page.locator('.to-day svg')).toBeHidden();
		await page.getByRole('button', { name: 'Switch to night reading' }).click();
		await expect(page.locator('.to-day svg')).toBeVisible();
		await page.reload();
		expect(await theme(page)).toBe('night');
		await expect(page.getByRole('button', { name: 'Switch to day reading' })).toBeVisible();
	});

	test('follows a dark system, and a day choice overrides it', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'dark' });
		await page.goto('/about/');
		expect(await theme(page)).toBe('night');
		await page.locator('[data-theme-toggle]').click();
		expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe('light');
	});

	test('a page restored by Back picks up a change made elsewhere', async ({ page }) => {
		await page.goto('/about/');
		await page.evaluate(() => {
			localStorage.setItem('kks-theme', 'night');
			window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
		});
		expect(await theme(page)).toBe('night');
	});
});

test.describe('search', () => {
	test('every name comes first for its own title and Devanagari', () => {
		const rows = JSON.parse(readFileSync('dist/search-index.json', 'utf8'));
		for (const row of rows) {
			const [first] = rankRows(rows, fold(row.t));
			expect([first.t, first.d, first.i].map(fold)).toContain(fold(row.t));
			expect(rankRows(rows, fold(row.d))[0].d).toBe(row.d);
		}
	});

	test('spellings, diacritics and Devanagari find the same names', async ({ page }) => {
		for (const query of ['kali', 'Kālī', 'kaali', 'काली']) {
			await page.goto(`/names/?q=${encodeURIComponent(query)}`);
			await expect(page.locator('#hits li').first()).toBeVisible();
			expect((await hits(page)).slice(0, 3)).toEqual(['2', '551', '588']);
		}
	});

	test('Enter opens the result for the newest text', async ({ page }) => {
		await page.goto('/names/');
		await page.fill('#jump', 'kamala');
		await expect(page.locator('#hits li').first()).toBeVisible();
		await page.fill('#jump', 'krodha');
		await page.press('#jump', 'Enter');
		await expect(page).toHaveURL(/\/names\/0969-krodharupa\/$/);
	});

	test('clearing the box while the index loads leaves no results', async ({ page }) => {
		let release;
		const held = new Promise((resolve) => (release = resolve));
		await page.route('**/search-index.json', async (route) => {
			await held;
			await route.continue();
		});
		await page.goto('/names/');
		await page.fill('#jump', 'kali');
		await page.waitForTimeout(150);
		await page.fill('#jump', '');
		const loaded = page.waitForResponse('**/search-index.json');
		release();
		await (await loaded).finished();
		await page.waitForTimeout(150);
		expect(await hits(page)).toEqual([]);
	});

	test('a failed load says so, and the next keystroke retries', async ({ page }) => {
		await page.route('**/search-index.json', (route) => route.abort());
		await page.goto('/names/');
		await page.fill('#jump', 'kal');
		await expect(page.locator('#jump-status')).toContainText('could not load');
		await page.unroute('**/search-index.json');
		await page.fill('#jump', 'kali');
		await expect(page.locator('#jump-status')).toContainText('names match');
	});
});
