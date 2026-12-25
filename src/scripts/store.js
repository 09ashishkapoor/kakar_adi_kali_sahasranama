/** What the site remembers for a reader. It stays on their device. */
const PLACE = 'kks-place';
const SAVED = 'kks-saved';

function read(key) {
	try {
		return JSON.parse(localStorage.getItem(key));
	} catch {
		return null; // blocked storage, or a value this site did not write
	}
}

function write(key, value) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
		return true;
	} catch {
		return false;
	}
}

export const isPosition = (n) => Number.isInteger(n) && n >= 1 && n <= 1000;

export const readPlace = () => read(PLACE);
export const writePlace = (state) => write(PLACE, state);

export function savedNames() {
	const list = read(SAVED);
	return Array.isArray(list) ? [...new Set(list.filter(isPosition))].sort((a, b) => a - b) : [];
}

/** Returns false when the browser refused to store the change. */
export function setSaved(position, on) {
	const others = savedNames().filter((n) => n !== position);
	return write(SAVED, on ? [...others, position] : others);
}

/** Run now, when another tab changes something, and when Back restores a frozen page. */
export function keepFresh(render) {
	render();
	window.addEventListener('storage', render);
	window.addEventListener('pageshow', (event) => {
		if (event.persisted) render();
	});
}
