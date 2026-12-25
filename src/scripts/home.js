import { TOTAL, lastToday, localDay, openPlace } from '../lib/place.js';
import { nameSize } from '../lib/text.js';
import { loadName } from './names-data.js';
import { keepFresh, readPlace } from './store.js';

/* The recite link turns into the way back to the reader's place. */
const label = document.getElementById('recite-label');
const today = document.getElementById('recite-today');
const { textContent: invite } = label;
const { textContent: promise } = today;

/* A name for each day. The step has no factor in common with 1,000, so all of
   them come round once before any returns. */
const STEP = 383;
const nameForDay = (now) => {
	const days = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000;
	return ((days * STEP) % TOTAL) + 1;
};
let shownDay = '';

async function showDaily() {
	const now = new Date();
	if (shownDay === localDay(now)) return;
	try {
		const name = await loadName(nameForDay(now));
		shownDay = localDay(now);
		const title = document.getElementById('daily-name');
		title.textContent = name.d;
		title.className = `daily-name ${nameSize(name.d)}`.trim();
		document.getElementById('daily-date').textContent = new Intl.DateTimeFormat('en-GB', {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
		}).format(now);
		document.getElementById('daily-iast').textContent = name.i;
		document.getElementById('daily-meaning').textContent = name.m;
		document.getElementById('daily-link').href = `/names/${name.s}/`;
		document.getElementById('daily-position').textContent = `Name ${name.n} of 1,000`;
		document.getElementById('daily').hidden = false;
	} catch {
		// Offline before the names were saved. The rest of the page does not need this.
	}
}

function showPlace() {
	const state = openPlace(readPlace());
	const { place, finished, resting, per, beyond } = state;
	label.textContent = finished ? 'Begin the names again' : place > 1 ? `Continue from name ${place}` : invite;
	today.textContent = finished
		? 'You have read all 1,000 names.'
		: resting
			? 'Today’s reading is complete.'
			: per && !beyond
				? `Today’s reading: names ${state.from}–${lastToday(state)}.`
				: promise;
}

keepFresh(() => {
	showPlace();
	showDaily();
});
