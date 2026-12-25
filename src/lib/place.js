/**
 * The reader's place in the recitation, as plain data. No browser code here, so
 * the rules can be tested on their own.
 *
 * place     the name to read next
 * finished  the last name has been read
 * per       names a day, 0 for no daily reading
 * day, from the date and first name of today's reading
 * resting   today's reading is complete
 * beyond    the reader chose to go past today's reading
 * at        when the place last moved
 * prior     where the reader was before jumping elsewhere
 * looking   has jumped, and not yet read on from there
 */
export const TOTAL = 1000;
export const DAILY = [25, 50, 100, 108];

/** A late-night reading that crosses midnight still belongs to the day it began. */
const NEW_DAY_AFTER_MS = 2 * 60 * 60 * 1000;

const valid = (n) => Number.isInteger(n) && n >= 1 && n <= TOTAL;

export function localDay(now) {
	const pad = (n) => String(n).padStart(2, '0');
	return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Turn whatever was stored into a usable state, and start a new day if one has begun. */
export function openPlace(stored, now = new Date()) {
	const raw = stored && typeof stored === 'object' ? stored : {};
	const place = valid(raw.place) ? raw.place : 1;
	const state = {
		place,
		finished: raw.finished === true && place === TOTAL,
		per: DAILY.includes(raw.per) ? raw.per : 0,
		day: typeof raw.day === 'string' ? raw.day : localDay(now),
		from: valid(raw.from) ? raw.from : place,
		resting: raw.resting === true,
		beyond: raw.beyond === true,
		at: Number.isFinite(raw.at) ? raw.at : 0,
		prior: valid(raw.prior) ? raw.prior : 0,
		looking: raw.looking === true,
		meaning: raw.meaning !== false,
	};
	if (state.day !== localDay(now) && now.getTime() - state.at > NEW_DAY_AFTER_MS) {
		return { ...startDay(state, now), prior: state.looking ? state.prior : 0 };
	}
	return state;
}

const startDay = (state, now) => ({ ...state, day: localDay(now), from: state.place, resting: false, beyond: false });

const moved = (state, changes, now) => ({ ...state, ...changes, at: now.getTime() });

export const lastToday = (state) => Math.min(TOTAL, state.from + state.per - 1);

export function next(state, now = new Date()) {
	if (state.finished) return state;
	if (state.resting) return moved(state, { resting: false, beyond: true }, now);
	if (state.place === TOTAL) return moved(state, { finished: true }, now);
	const resting = state.per > 0 && !state.beyond && state.place === lastToday(state);
	return moved(state, { place: state.place + 1, resting, looking: false }, now);
}

export function previous(state, now = new Date()) {
	if (state.finished) return moved(state, { finished: false }, now);
	return moved(state, { place: Math.max(1, state.place - 1), resting: false }, now);
}

/** Go to a name out of order, keeping a way back to the old place. */
export function jump(state, place, now = new Date()) {
	if (!valid(place)) return state;
	const near = Math.abs(place - state.place) <= 1;
	// Looking around from one jump to the next must not lose the place that was being read.
	const keep = near || state.looking || state.finished || state.place === 1;
	const prior = keep ? state.prior : state.place;
	const day = startDay({ ...state, place, finished: false }, now);
	return moved(day, { prior: prior === place ? 0 : prior, looking: state.looking || !near }, now);
}

export const goBack = (state, now = new Date()) => ({ ...jump(state, state.prior, now), prior: 0, looking: false });

export const restart = (state, now = new Date()) => ({ ...jump(state, 1, now), prior: 0, looking: false });

export const setDaily = (state, per, now = new Date()) =>
	startDay({ ...state, per: DAILY.includes(per) ? per : 0 }, now);
