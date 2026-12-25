import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import * as hb from 'harfbuzzjs';
import sharp from 'sharp';
import wawoff2 from 'wawoff2';
import { THEME_COLOR_LIGHT } from '../src/lib/site.js';

/**
 * The preview picture for each name page, shown when its link is shared.
 * Text is shaped with the site's own font files and drawn as outlines, so the
 * result does not depend on which fonts the build machine has installed.
 */
const WIDTH = 1200;
const HEIGHT = 630;
const COLUMN = 1000;
const INK = '#1b1510';
const INK_2 = '#4a3f31';
const ASH = '#5b5142';
const CINNABAR = '#9c2b1c';
const RULE = '#b7a37e';
const PNG = { palette: true, colours: 16, effort: 1, dither: 0 };
const CACHE = join('node_modules', '.cache', 'share-images'); // only changed names are drawn again
const CANDRABINDU = '\u0310'; // not in Crimson Pro; drawn by hand below

async function openFont(file) {
	const data = Uint8Array.from(await wawoff2.decompress(readFileSync(join('public', 'fonts', `${file}.woff2`))));
	const face = new hb.Face(new hb.Blob(data));
	return { font: new hb.Font(face), upem: face.upem, has: new Set(face.collectUnicodes()), paths: new Map() };
}

/** Shape a line at a size. Returns its width and SVG path markup from x = 0. */
function shapeLine(text, fonts, size) {
	const runs = [];
	for (const char of text) {
		const last = runs.at(-1);
		if (char === CANDRABINDU) {
			last.candrabindu = true;
			continue;
		}
		const code = char.codePointAt(0);
		const font = last?.font.has.has(code) ? last.font : fonts.find((candidate) => candidate.has.has(code));
		if (!font) throw new Error(`share image: no font has U+${code.toString(16)} in "${text}"`);
		if (font === last?.font && !last.candrabindu) last.text += char;
		else runs.push({ font, text: char });
	}

	let x = 0;
	let markup = '';
	for (const { font, text: part, candrabindu } of runs) {
		const scale = size / font.upem;
		const buffer = new hb.Buffer();
		buffer.addText(part);
		buffer.guessSegmentProperties();
		hb.shape(font.font, buffer);
		const positions = buffer.getGlyphPositions();
		let advance = 0;
		buffer.getGlyphInfos().forEach(({ codepoint: glyph }, index) => {
			if (glyph === 0) throw new Error(`share image: a glyph is missing for "${text}"`);
			const at = positions[index];
			if (!font.paths.has(glyph)) font.paths.set(glyph, font.font.glyphToPath(glyph));
			const path = font.paths.get(glyph);
			if (path) {
				const left = (x + at.xOffset * scale).toFixed(2);
				const up = (-at.yOffset * scale).toFixed(2);
				markup += `<path transform="translate(${left} ${up}) scale(${scale} ${-scale})" d="${path}"/>`;
			}
			x += at.xAdvance * scale;
			advance = at.xAdvance * scale;
		});
		if (candrabindu) {
			const cx = x - advance / 2;
			const y = -size * 0.56;
			const r = size * 0.1;
			markup += `<path d="M${cx - r} ${y - r}A${r} ${r} 0 0 0 ${cx + r} ${y - r}" fill="none" stroke="currentColor" stroke-width="${size * 0.035}"/><circle cx="${cx}" cy="${y - r * 1.15}" r="${size * 0.028}"/>`;
		}
	}
	return { width: x, markup };
}

function fitLine(text, fonts, size) {
	const line = shapeLine(text, fonts, size);
	return line.width <= COLUMN ? { ...line, size } : { ...shapeLine(text, fonts, (size * COLUMN) / line.width), size: (size * COLUMN) / line.width };
}

function wrap(text, fonts, size, width) {
	const space = shapeLine(' ', fonts, size).width;
	const lines = [];
	let used = Infinity;
	for (const word of text.split(' ')) {
		const wide = shapeLine(word, fonts, size).width;
		if (used + space + wide > width) {
			lines.push([word]);
			used = wide;
		} else {
			lines.at(-1).push(word);
			used += space + wide;
		}
	}
	return lines.map((words) => shapeLine(words.join(' '), fonts, size));
}

const place = (line, y, color) =>
	`<g transform="translate(${((WIDTH - line.width) / 2).toFixed(2)} ${y})" fill="${color}" color="${color}">${line.markup}</g>`;

function draw(entry, { devanagari, roman, italic }) {
	const name = fitLine(entry.devanagari, [devanagari], 150);
	const iast = fitLine(entry.iast, italic, 46);
	const meaning = wrap(entry.meaning, roman, 34, 900);
	const top = shapeLine(`Name ${entry.position} of 1,000`, roman, 28);
	const foot = shapeLine('Kakar Adi Kali Sahasranama', roman, 28);

	// Centre the name, transliteration and meaning between the two small lines.
	const above = name.size * 0.95;
	const below = name.size * 0.5;
	const block = above + below + 52 + 34 + meaning.length * 46;
	let y = 110 + (420 - block) / 2 + above;
	let body = place(name, y, INK);
	y += below + 42;
	body += place(iast, y, CINNABAR);
	y += 34;
	for (const line of meaning) body += place(line, (y += 46) - 6, INK_2);

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}"><rect width="100%" height="100%" fill="${THEME_COLOR_LIGHT}"/><rect x="28.5" y="28.5" width="${WIDTH - 57}" height="${HEIGHT - 57}" fill="none" stroke="${RULE}"/>${place(top, 88, ASH)}${body}${place(foot, HEIGHT - 62, ASH)}</svg>`;
}

export async function writeShareImages(entries, folder) {
	// One at a time: the decompressor reuses its memory between calls.
	const devanagari = await openFont('tiro-devanagari');
	const latin = await openFont('crimson-normal-latin');
	const latinExt = await openFont('crimson-normal-latin-ext');
	const italicLatin = await openFont('crimson-italic-latin');
	const italicExt = await openFont('crimson-italic-latin-ext');
	for (const { font } of [latin, latinExt]) font.setVariations([new hb.Variation('wght', 400)]);
	const fonts = { devanagari, roman: [latin, latinExt], italic: [italicLatin, italicExt] };

	await mkdir(folder, { recursive: true });
	await mkdir(CACHE, { recursive: true });
	sharp.concurrency(1); // four images at once, one thread each
	const queue = [...entries];
	await Promise.all(
		Array.from({ length: 4 }, async () => {
			for (let entry = queue.shift(); entry; entry = queue.shift()) {
				const svg = draw(entry, fonts);
				const key = createHash('sha256').update(JSON.stringify([sharp.versions.sharp, PNG, svg])).digest('hex');
				const cached = join(CACHE, `${key}.png`);
				if (!existsSync(cached)) await writeFile(cached, await sharp(Buffer.from(svg)).png(PNG).toBuffer());
				await copyFile(cached, join(folder, `${entry.slug}.png`));
			}
		}),
	);
}
