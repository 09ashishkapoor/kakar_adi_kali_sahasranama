import { fold } from './text.js';

/**
 * How well a search-index row answers a folded query; lower is better, -1 is no
 * match. Names outrank meanings, and whole words outrank fragments.
 */
function score(row, q) {
	if (!row.f.includes(q)) return -1;
	if (fold(row.t) === q || fold(row.d) === q || fold(row.i) === q) return 0;

	// The fold key is every name form followed by the meaning.
	const meaning = fold(row.m);
	const names = row.f.slice(0, row.f.length - meaning.length).trim();
	const forms = names.split(' ');
	if (forms.includes(q)) return 1; // an alternate spelling, exactly
	if (forms.some((form) => form.startsWith(q))) return 2;
	if (names.includes(q)) return 3;
	return ` ${meaning}`.includes(` ${q}`) ? 4 : 5;
}

/** Every matching row, best first. `q` must already be folded. */
export function rankRows(rows, q) {
	return rows
		.map((row) => ({ row, score: score(row, q) }))
		.filter((hit) => hit.score >= 0)
		.sort(
			(a, b) =>
				a.score - b.score ||
				// Among names that contain the query, the shortest is the closest.
				(a.score <= 3 ? a.row.t.length - b.row.t.length : 0) ||
				a.row.n - b.row.n,
		)
		.map((hit) => hit.row);
}
