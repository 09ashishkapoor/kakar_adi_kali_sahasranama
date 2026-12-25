import { TOTAL, goBack, jump, lastToday, next, openPlace, previous, restart, setDaily } from '../lib/place.js';
import { nameSize } from '../lib/text.js';
import { loadName, loadSet } from './names-data.js';
import { keepFresh, readPlace, savedNames, setSaved, writePlace } from './store.js';

const $ = (id) => document.getElementById(id);
const page = $('r-page');
const status = $('r-status');
const deva = (n) => String(n).replace(/\d/g, (digit) => '०१२३४५६७८९'[digit]);

let state = openPlace(readPlace());
let ticket = 0;

function say(text, action) {
	status.replaceChildren(text);
	if (!action) return;
	const button = document.createElement('button');
	button.type = 'button';
	button.className = 'link';
	button.textContent = action.label;
	button.addEventListener('click', action.run);
	status.append(' ', button);
}

function showText(heading, lang, line, note, size = '') {
	const name = $('r-name');
	name.textContent = heading;
	name.lang = lang;
	name.className = `recite-name ${size}`.trim();
	$('r-iast').textContent = line;
	$('r-meaning').textContent = note;
}

async function render() {
	const mine = ++ticket;
	const { place, per, finished, resting } = state;
	const pausing = finished || resting;
	const read = finished ? TOTAL : place - 1;

	$('r-line').style.width = `${(read / TOTAL) * 100}%`;
	$('r-previous').disabled = place === 1;
	$('r-daily').value = String(per);
	$('r-tools').hidden = pausing;
	$('r-hint').hidden = pausing || read > 0;
	$('r-today').hidden = !per || finished;
	$('r-today').textContent = state.beyond
		? 'Today’s reading is complete'
		: `Today: names ${state.from}–${lastToday(state)}`;
	$('r-meaning').hidden = !pausing && !state.meaning;
	$('r-toggle').textContent = state.meaning ? 'Hide meaning' : 'Show meaning';
	$('r-next').textContent = finished ? 'Begin again' : resting ? 'Continue reading' : 'Next';

	if (state.prior) say(`You were at name ${state.prior}.`, { label: 'Go back to it', run: () => update(goBack(state)) });
	else say('');

	if (finished) {
		$('r-count').textContent = '1,000 of 1,000';
		showText('सम्पूर्णम्', 'sa', 'Sampūrṇam', 'The thousand names are complete.');
		return;
	}
	if (resting) {
		const last = place - 1;
		$('r-count').textContent = `${last.toLocaleString('en-US')} of 1,000`;
		showText(
			`${deva(state.from)}–${deva(last)}`,
			'sa',
			`Names ${state.from}–${last}`,
			`Today’s reading is complete. Name ${place} will be waiting for you.`,
		);
		return;
	}

	$('r-count').textContent = `Name ${place.toLocaleString('en-US')} of 1,000`;
	try {
		const name = await loadName(place);
		if (mine !== ticket) return;
		showText(name.d, 'sa', name.i, name.m, nameSize(name.d));
		$('r-open').href = `/names/${name.s}/`;
		const saved = savedNames().includes(place);
		$('r-save').textContent = saved ? 'Remove from saved' : 'Save name';
		// Have the next set ready before the reader gets there.
		if (place % 100 > 80 && place + 20 <= TOTAL) loadSet(place + 20).catch(() => {});
	} catch {
		if (mine !== ticket) return;
		showText('', 'sa', '', '');
		say('This name could not load. Check your connection.', { label: 'Try again', run: render });
	}
}

function update(changed) {
	state = changed;
	const kept = writePlace(state);
	render();
	if (!kept) say('This browser is not letting the site remember your place.');
	keepAwake();
}

const forward = () => update(state.finished ? restart(state) : next(state));
const turn = () => !state.finished && !state.resting && forward(); // a pause waits for its button
const back = () => state.place > 1 && update(previous(state));

/* ---- turning the page ---- */
$('r-next').addEventListener('click', forward);
$('r-previous').addEventListener('click', back);

/* Touches are read directly: after a quick swipe, phone browsers can leave out
   the click for the next tap. Mouse and assistive clicks arrive as clicks. */
const TAP_MS = 500;
let start = null;
let touchedAt = -Infinity;
page.addEventListener('pointerdown', (event) => {
	const { clientX: x, clientY: y, timeStamp: time } = event;
	start = event.isPrimary && event.pointerType !== 'mouse' ? { x, y, time } : null;
});
page.addEventListener('pointerup', (event) => {
	if (!start || !event.isPrimary) return;
	const across = event.clientX - start.x;
	const down = event.clientY - start.y;
	const held = event.timeStamp - start.time;
	start = null;
	touchedAt = event.timeStamp;
	if (event.target.closest('a')) return;
	if (Math.abs(across) >= 40 && Math.abs(across) >= Math.abs(down) * 1.5) {
		if (across < 0) turn();
		else back();
	} else if (Math.hypot(across, down) < 12 && held < TAP_MS && !String(getSelection())) turn();
});
page.addEventListener('pointercancel', () => (start = null));
page.addEventListener('click', (event) => {
	// Skip the click that belongs to a touch already handled, a link, or selected text.
	if (event.timeStamp - touchedAt < 700 || event.target.closest('a') || String(getSelection())) return;
	turn();
});
document.addEventListener('keydown', (event) => {
	if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
	if (event.target.closest('a, button, input, select, summary')) {
		// Arrows still turn the page after a button was used; fields keep every key.
		if (!event.key.startsWith('Arrow') || event.target.closest('input, select')) return;
	}
	if (event.key === 'ArrowRight' || (event.key === ' ' && !event.shiftKey)) {
		event.preventDefault();
		turn();
	} else if (event.key === 'ArrowLeft' || (event.key === ' ' && event.shiftKey)) {
		event.preventDefault();
		back();
	}
});

/* ---- settings ---- */
$('r-toggle').addEventListener('click', () => update({ ...state, meaning: !state.meaning }));
$('r-save').addEventListener('click', () => {
	const on = !savedNames().includes(state.place);
	const kept = setSaved(state.place, on);
	render();
	if (!kept) say('This browser is not letting the site save names.');
});
$('r-go').addEventListener('submit', (event) => {
	event.preventDefault();
	update(jump(state, $('r-number').valueAsNumber));
	$('r-number').value = '';
	$('recite').scrollIntoView();
});
$('r-daily').addEventListener('change', (event) => update(setDaily(state, Number(event.target.value))));

/* ---- keeping the screen on ---- */
const IDLE_MS = 10 * 60 * 1000;
let lock = null;
let idle;

async function keepAwake() {
	clearTimeout(idle);
	idle = setTimeout(() => lock?.release().catch(() => {}), IDLE_MS);
	if (!navigator.wakeLock || document.hidden || (lock && !lock.released)) return;
	try {
		lock = await navigator.wakeLock.request('screen');
	} catch {
		// Low battery, or not allowed. Reciting works without it.
	}
}

document.addEventListener('visibilitychange', () => {
	if (document.hidden) return;
	state = openPlace(readPlace() ?? state);
	render();
	keepAwake();
});

/* ---- arriving ---- */
const asked = new URLSearchParams(location.search).get('name');
if (asked !== null) {
	// Taken out of the address, so a reload keeps the place reached since.
	history.replaceState(null, '', location.pathname);
	const wanted = Number(asked);
	if (wanted !== state.place || state.resting || state.finished) {
		state = jump(state, wanted);
		writePlace(state);
	}
}
keepFresh(() => {
	state = openPlace(readPlace() ?? state);
	render();
});
keepAwake();
