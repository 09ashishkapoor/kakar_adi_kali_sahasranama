/**
 * Offline reading. scripts/post-build.mjs fills in the placeholders and writes
 * dist/sw.js. Saved on the first visit: the reader, the index, all ten sets, the
 * recitation page, saved names and the search index. Name pages are saved as they are opened.
 *
 * Pages are network-first, so a correction is never hidden behind an old copy.
 */
const VERSION = '__VERSION__'; // changes with the saved content, which triggers an update
const PRECACHE_PAGES = __PAGES__;
const PRECACHE_ASSETS = __ASSETS__;

const PAGES = 'kks-pages';
const ASSETS = 'kks-assets';
const MAX_VISITED_PAGES = 300;
const MAX_OLD_ASSETS = 60;
const SLOW_NETWORK_MS = 4000;
const OFFLINE_PAGE = '/offline/';
const DEITY_FALLBACK = '/img/deity-480.webp';

self.addEventListener('install', (event) => {
	event.waitUntil(
		(async () => {
			const pages = await caches.open(PAGES);
			const assets = await caches.open(ASSETS);
			// Assets first: a saved page must never be missing its stylesheet.
			await assets.addAll(PRECACHE_ASSETS);
			await pages.addAll(PRECACHE_PAGES.map((path) => new Request(path, { cache: 'reload' })));
			await self.skipWaiting();
		})(),
	);
});

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

/** Drop the oldest entries, never the ones this version relies on. */
async function trim(cache, keep, max) {
	const extra = (await cache.keys()).filter((request) => !keep.includes(new URL(request.url).pathname));
	await Promise.all(extra.slice(0, Math.max(0, extra.length - max)).map((request) => cache.delete(request)));
}

async function save(name, path, response, keep, max) {
	const cache = await caches.open(name);
	await cache.put(path, response);
	await trim(cache, keep, max);
}

function pageFirstFromNetwork(event, path) {
	let saving;
	const network = fetch(event.request).then((response) => {
		if (response.ok && !response.redirected) {
			saving = save(PAGES, path, response.clone(), PRECACHE_PAGES, MAX_VISITED_PAGES);
		}
		return response;
	});
	event.waitUntil(network.then(() => saving).catch(() => {}));

	return (async () => {
		const cache = await caches.open(PAGES);
		const saved = await cache.match(path);
		try {
			if (!saved) return await network;
			const slow = new Promise((resolve) => setTimeout(resolve, SLOW_NETWORK_MS, saved));
			const response = await Promise.race([network, slow]);
			return response.status >= 500 ? saved : response;
		} catch (error) {
			if (saved) return saved;
			if (event.request.mode === 'navigate') return (await cache.match(OFFLINE_PAGE)) ?? Response.error();
			throw error;
		}
	})();
}

function assetFirstFromCache(event, path) {
	return (async () => {
		const cache = await caches.open(ASSETS);
		const saved = await cache.match(path);
		if (saved) return saved;
		try {
			const response = await fetch(event.request);
			if (response.ok) {
				event.waitUntil(save(ASSETS, path, response.clone(), PRECACHE_ASSETS, MAX_OLD_ASSETS).catch(() => {}));
			}
			return response;
		} catch (error) {
			// Another size of the same photograph is better than a broken image.
			const fallback = path.startsWith('/img/deity-') && (await cache.match(DEITY_FALLBACK));
			if (fallback) return fallback;
			throw error;
		}
	})();
}

self.addEventListener('fetch', (event) => {
	const { request } = event;
	const url = new URL(request.url);
	if (request.method !== 'GET' || url.origin !== self.location.origin) return;

	if (/^\/(_astro|fonts|img)\//.test(url.pathname)) {
		event.respondWith(assetFirstFromCache(event, url.pathname));
	} else if (
		(request.mode === 'navigate' && !url.pathname.startsWith('/downloads/')) ||
		url.pathname.startsWith('/data/') ||
		url.pathname === '/search-index.json'
	) {
		event.respondWith(pageFirstFromNetwork(event, url.pathname));
	}
});
