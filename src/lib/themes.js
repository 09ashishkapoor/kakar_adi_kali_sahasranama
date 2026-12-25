import { THEMES } from '../data/themes.mjs';
import { getContent } from './names.js';

let cache = null;

/** Every theme with its name pages, in the order of the text. */
export function getThemes() {
	if (cache) return cache;
	const { pages } = getContent();
	const slugs = new Set();
	cache = THEMES.map((theme) => {
		if (slugs.has(theme.slug)) throw new Error(`themes: ${theme.slug} is listed twice`);
		slugs.add(theme.slug);
		const positions = [...theme.positions].sort((a, b) => a - b);
		if (new Set(positions).size !== positions.length) throw new Error(`themes: ${theme.slug} repeats a position`);
		const entries = positions.map((position) => {
			if (!pages[position - 1]) throw new Error(`themes: ${theme.slug} lists position ${position}`);
			return pages[position - 1];
		});
		return { ...theme, entries };
	});
	return cache;
}

export const themesOf = (position) => getThemes().filter((theme) => theme.positions.includes(position));
