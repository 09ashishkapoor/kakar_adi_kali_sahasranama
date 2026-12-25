const sets = new Map();

const setStart = (position) => Math.floor((position - 1) / 100) * 100 + 1;

/** The set of 100 names that holds a position. Fetched once per page. */
export function loadSet(position) {
	const start = setStart(position);
	if (!sets.has(start)) {
		const loading = fetch(`/data/${start}-${start + 99}.json`).then((response) => {
			if (!response.ok) throw new Error(`names ${start}: ${response.status}`);
			return response.json();
		});
		loading.catch(() => sets.delete(start)); // let the next request try again
		sets.set(start, loading);
	}
	return sets.get(start);
}

export const loadName = async (position) => (await loadSet(position))[position - setStart(position)];
