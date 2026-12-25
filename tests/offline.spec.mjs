import { expect, test } from '@playwright/test';
import { startServer } from './server.mjs';

test.use({ serviceWorkers: 'allow' });

test('the text stays readable after the connection is gone', async ({ page }) => {
	const { server, url } = await startServer();
	try {
		await page.goto(`${url}/`);
		await page.evaluate(() => navigator.serviceWorker.ready);
		await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
		await page.goto(`${url}/names/0002-kali/`);
		await expect
			.poll(() => page.evaluate(async () => !!(await (await caches.open('kks-pages')).match('/names/0002-kali/'))))
			.toBe(true);
	} finally {
		// A stopped server is a truer "offline" than a browser flag.
		server.close();
		server.closeAllConnections();
	}

	const heading = page.locator('h1');
	await page.goto(`${url}/names/901-1000/`);
	await expect(page.locator('.index-list > li')).toHaveCount(100);
	expect(await page.evaluate(() => document.fonts.check('16px "Crimson Pro"'))).toBe(true);
	expect(await page.evaluate(() => getComputedStyle(document.body).marginTop)).toBe('0px');

	await page.goto(`${url}/`);
	await expect(heading).toContainText('ककार');
	expect(await page.locator('.frontis img').evaluate((image) => image.decode().then(() => image.naturalWidth))).toBeGreaterThan(0);

	await page.goto(`${url}/names/0002-kali/`);
	await expect(heading).toHaveText('काली');

	await page.goto(`${url}/names/?q=karini`);
	await expect(page.locator('#hits .n').first()).toHaveText('396');

	await page.goto(`${url}/recite/?name=551`);
	await expect(page.locator('#r-name')).toHaveText('काली');
	await page.locator('#r-next').click();
	await expect(page.locator('#r-count')).toHaveText('Name 552 of 1,000');

	await page.goto(`${url}/names/0396-karini/`);
	await expect(heading).toHaveText('You are offline');
	await expect(page.locator('#offline-set a')).toHaveAttribute('href', /\/names\/301-400\/$/);
});
