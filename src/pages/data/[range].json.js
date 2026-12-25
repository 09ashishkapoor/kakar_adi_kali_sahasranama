import { getContent } from '../../lib/names.js';

/** One small file per set of 100, for the parts of the site that run in the browser. */
export function getStaticPaths() {
	return getContent().ranges.map((range) => ({ params: { range: range.slug }, props: { range } }));
}

export function GET({ props }) {
	const rows = props.range.entries.map((entry) => ({
		n: entry.position,
		s: entry.slug,
		d: entry.devanagari,
		i: entry.iast,
		m: entry.meaning,
	}));
	return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
