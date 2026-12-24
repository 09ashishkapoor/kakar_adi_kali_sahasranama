import { createReadStream, existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));
const TYPES = {
	'.avif': 'image/avif',
	'.css': 'text/css',
	'.html': 'text/html; charset=utf-8',
	'.ico': 'image/x-icon',
	'.jpg': 'image/jpeg',
	'.js': 'text/javascript',
	'.json': 'application/json',
	'.pdf': 'application/pdf',
	'.png': 'image/png',
	'.webmanifest': 'application/manifest+json',
	'.webp': 'image/webp',
	'.woff2': 'font/woff2',
	'.xml': 'application/xml',
};

/** The part of Cloudflare's _headers format this site uses. */
function readRules() {
	const rules = [];
	for (const line of readFileSync(join(DIST, '_headers'), 'utf8').split(/\r?\n/)) {
		if (!line.trim() || line.startsWith('#')) continue;
		if (!/^\s/.test(line)) rules.push({ path: line.trim(), set: [], unset: [] });
		else if (line.trim().startsWith('!')) rules.at(-1).unset.push(line.trim().slice(1).trim());
		else {
			const at = line.indexOf(':');
			rules.at(-1).set.push([line.slice(0, at).trim(), line.slice(at + 1).trim()]);
		}
	}
	return rules;
}

/** Serve dist/ with its real headers. */
export function startServer(port = 0) {
	const rules = readRules();
	const server = createServer((request, response) => {
		const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
		for (const rule of rules) {
			const hit = rule.path.endsWith('*') ? path.startsWith(rule.path.slice(0, -1)) : path === rule.path;
			if (!hit) continue;
			for (const name of rule.unset) response.removeHeader(name);
			for (const [name, value] of rule.set) response.setHeader(name, value);
		}
		let file = join(DIST, path.endsWith('/') ? `${path}index.html` : path);
		if (!file.startsWith(DIST) || !existsSync(file) || !extname(file)) {
			file = join(DIST, '404.html');
			response.statusCode = 404;
		}
		if (!response.hasHeader('content-type')) {
			response.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream');
		}
		createReadStream(file).pipe(response);
	});
	return new Promise((resolve) => {
		server.listen(port, () => resolve({ server, url: `http://localhost:${server.address().port}` }));
	});
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const { url } = await startServer(4329);
	console.log(`serving dist/ at ${url}`);
}
