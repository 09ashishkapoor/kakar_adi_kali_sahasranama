import { loadName } from './names-data.js';
import { savedNames, setSaved } from './store.js';

const list = document.getElementById('saved-list');
const empty = document.getElementById('saved-empty');
const status = document.getElementById('saved-status');
const count = document.getElementById('saved-count');

function showCount() {
	const total = savedNames().length;
	count.textContent = total === 1 ? '1 saved name' : `${total} saved names`;
	return total;
}

function row(name) {
	const item = document.createElement('li');
	item.innerHTML =
		'<a class="nrow"><span class="no"></span><span><span class="dev" lang="sa"></span><span class="iast"></span><span class="one"></span></span></a><button type="button" class="btn-line"></button>';
	const link = item.querySelector('a');
	link.href = `/names/${name.s}/`;
	item.querySelector('.no').textContent = name.n;
	item.querySelector('.dev').textContent = name.d;
	item.querySelector('.iast').textContent = name.i;
	item.querySelector('.one').textContent = name.m;

	// A removed row stays until the page is left, so a slip can be undone.
	const button = item.querySelector('button');
	const label = () => {
		const kept = savedNames().includes(name.n);
		button.textContent = kept ? 'Remove' : 'Save again';
		button.setAttribute('aria-label', `${kept ? 'Remove' : 'Save again'}: ${name.i}`);
		item.classList.toggle('is-removed', !kept);
	};
	button.addEventListener('click', () => {
		if (!setSaved(name.n, !savedNames().includes(name.n))) status.textContent = 'This browser is not letting the site change your saved names.';
		label();
		showCount();
	});
	label();
	return item;
}

async function render() {
	const positions = savedNames();
	empty.hidden = showCount() > 0;
	try {
		list.replaceChildren(...(await Promise.all(positions.map(loadName))).map(row));
		status.textContent = '';
	} catch {
		status.textContent = 'Your saved names could not load. Check your connection and reload the page.';
	}
}

render();
window.addEventListener('storage', render);
window.addEventListener('pageshow', (event) => event.persisted && render());
