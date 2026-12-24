import { rankRows } from '../lib/rank.js';
import { fold } from '../lib/text.js';

/**
 * Jump-to-a-name search over the prebuilt index.
 * The index is fetched once, on first keystroke, and cached by the browser.
 */
let indexPromise = null;

function loadIndex() {
	if (!indexPromise) {
		indexPromise = fetch('/search-index.json')
			.then((r) => {
				if (!r.ok) throw new Error(`search index: ${r.status}`);
				return r.json();
			})
			.catch((error) => {
				indexPromise = null; // let the next keystroke try again
				throw error;
			});
	}
	return indexPromise;
}

export function wireSearch(input, hitsNode, countNode, limit = 8) {
	if (!input || !hitsNode) return;

	// Outside the <label>, or its text would become part of the input's name.
	const status = document.createElement('p');
	status.id = `${input.id}-status`;
	status.className = 'sr-only';
	status.setAttribute('role', 'status');
	hitsNode.after(status);

	function render(rows, count, message, isError = false) {
		hitsNode.replaceChildren(
			...rows.map((row) => {
				const li = document.createElement('li');
				const a = document.createElement('a');
				a.href = `/names/${row.s}/`;
				a.innerHTML = '<span class="n"></span><span class="w" lang="sa"></span><span class="i"></span>';
				a.querySelector('.n').textContent = row.n;
				a.querySelector('.w').textContent = row.d;
				a.querySelector('.i').textContent = row.i;
				li.append(a);
				return li;
			}),
		);
		hitsNode.hidden = rows.length === 0;
		if (countNode) countNode.textContent = count;
		status.className = isError ? 'reader-status is-error' : 'sr-only';
		status.textContent = message;
	}

	let timer;
	let latest = 0;

	async function search() {
		clearTimeout(timer);
		const ticket = ++latest;
		const q = fold(input.value.trim());
		if (!q) return render([], '1,000', '');

		let all;
		try {
			all = await loadIndex();
		} catch {
			if (ticket === latest) render([], '', 'Search could not load. Check your connection and try again.', true);
			return;
		}
		// The query changed while the index was loading.
		if (ticket !== latest) return;

		const matches = rankRows(all, q);
		const shown = matches.slice(0, limit);
		const message =
			matches.length === 0
				? 'No name matches'
				: matches.length > shown.length
					? `${matches.length} names match, first ${shown.length} shown`
					: `${matches.length} ${matches.length === 1 ? 'name matches' : 'names match'}`;
		render(shown, String(matches.length), message);
	}

	input.addEventListener('input', () => {
		clearTimeout(timer);
		timer = setTimeout(search, 90);
	});
	input.addEventListener('focus', () => {
		loadIndex().catch(() => {}); // warm the cache; search() reports failures
	});
	input.addEventListener('keydown', async (event) => {
		if (event.key === 'Enter') {
			event.preventDefault();
			// The visible hits may belong to an earlier query.
			await search();
			hitsNode.querySelector('a')?.click();
		}
		if (event.key === 'Escape') {
			input.value = '';
			search();
		}
	});

	if (input.value) search();
}
