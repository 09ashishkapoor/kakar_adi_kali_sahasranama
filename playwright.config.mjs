import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: 'tests',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	reporter: 'list',
	use: {
		baseURL: 'http://localhost:4329',
		// PW_CHANNEL=chrome uses the installed Chrome instead of a downloaded Chromium.
		channel: process.env.PW_CHANNEL || undefined,
		colorScheme: 'light',
		screenshot: 'only-on-failure',
		serviceWorkers: 'block', // offline.spec.mjs turns them on
	},
	webServer: { command: 'node tests/server.mjs', url: 'http://localhost:4329/', reuseExistingServer: false },
});
