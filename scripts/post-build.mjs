import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getContent } from '../src/lib/names.js';
import { writeShareImages } from './share-images.mjs';

const HASHES = '{inline-script-hashes}';

/** Browsers normalise line endings before hashing, so a Windows build must too. */
const readText = (file) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const sha256 = (data, encoding) => createHash('sha256').update(data).digest(encoding);

/** Allow exactly the inline scripts the pages carry, by hash. */
function writeHeaders(dist) {
	const hashes = new Set();
	for (const file of readdirSync(dist, { recursive: true })) {
		if (!file.endsWith('.html')) continue;
		for (const [, attrs, code] of readText(join(dist, file)).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
			if (/\bsrc=/.test(attrs) || attrs.includes('application/ld+json')) continue;
			hashes.add(`'sha256-${sha256(code, 'base64')}'`);
		}
	}
	const file = join(dist, '_headers');
	const headers = readText(file);
	if (!headers.includes(HASHES)) throw new Error(`public/_headers must contain ${HASHES}`);
	writeFileSync(file, headers.replaceAll(HASHES, [...hashes].sort().join(' ')));
}

function writeServiceWorker(dist) {
	const pages = [
		'/',
		'/names/',
		...getContent().ranges.map((range) => `/names/${range.slug}/`),
		'/recite/',
		'/saved/',
		'/offline/',
		...getContent().ranges.map((range) => `/data/${range.slug}.json`),
		'/search-index.json',
	];
	const list = (dir) => readdirSync(join(dist, dir)).sort().map((name) => `/${dir}/${name}`);
	const assets = [...list('_astro'), ...list('fonts'), '/img/deity-480.webp'];

	const version = createHash('sha256');
	for (const path of [...pages, ...assets]) {
		const file = join(dist, path.endsWith('/') ? `${path}index.html` : path);
		if (!existsSync(file)) throw new Error(`offline list names a missing file: ${path}`);
		version.update(path).update(readFileSync(file));
	}
	const worker = readText(fileURLToPath(new URL('../src/offline/sw.js', import.meta.url)))
		.replace('__VERSION__', version.digest('hex').slice(0, 16))
		.replace('__PAGES__', JSON.stringify(pages))
		.replace('__ASSETS__', JSON.stringify(assets));
	writeFileSync(join(dist, 'sw.js'), worker);
}

/** Astro integration: finish the files that depend on the built output. */
export default function postBuild() {
	return {
		name: 'post-build',
		hooks: {
			'astro:build:done': async ({ dir }) => {
				const dist = fileURLToPath(dir);
				writeHeaders(dist);
				writeServiceWorker(dist);
				await writeShareImages(getContent().pages, join(dist, 'og'));
			},
		},
	};
}
