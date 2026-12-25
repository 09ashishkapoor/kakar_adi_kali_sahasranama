import { expect, test } from '@playwright/test';
import { goBack, jump, lastToday, next, openPlace, previous, restart, setDaily } from '../src/lib/place.js';

const at = (day, hour) => new Date(2026, 11, day, hour);
const read = (state, count, now) => {
	for (let i = 0; i < count; i++) state = next(state, now);
	return state;
};

test('a daily reading pauses at its end and carries on the next day', () => {
	let state = setDaily(openPlace(null, at(1, 6)), 108, at(1, 6));
	state = read(state, 107, at(1, 6));
	expect(state).toMatchObject({ place: 108, resting: false });
	state = next(state, at(1, 7));
	expect(state).toMatchObject({ place: 109, resting: true });
	expect(openPlace(state, at(1, 20))).toMatchObject({ resting: true });

	// Two days missed: it resumes where it stopped.
	const later = openPlace(state, at(4, 6));
	expect(later).toMatchObject({ place: 109, from: 109, resting: false });
	expect(lastToday(later)).toBe(216);
});

test('choosing to go past the daily reading does not pause again that day', () => {
	let state = setDaily(openPlace(null, at(1, 6)), 25, at(1, 6));
	state = read(state, 25, at(1, 6));
	expect(state.resting).toBe(true);
	state = next(state, at(1, 6));
	expect(state).toMatchObject({ place: 26, resting: false });
	expect(read(state, 60, at(1, 6))).toMatchObject({ place: 86, resting: false });
});

test('a reading that crosses midnight stays one reading', () => {
	let state = setDaily(openPlace(null, at(1, 23)), 25, at(1, 23));
	state = read(state, 10, at(1, 23));
	expect(openPlace(state, at(2, 0))).toMatchObject({ place: 11, from: 1 });
	expect(openPlace(state, at(2, 6))).toMatchObject({ place: 11, from: 11 });
});

test('the thousandth name completes the text', () => {
	let state = jump(openPlace(null, at(1, 6)), 1000, at(1, 6));
	state = next(state, at(1, 6));
	expect(state).toMatchObject({ place: 1000, finished: true });
	expect(previous(state, at(1, 6))).toMatchObject({ place: 1000, finished: false });
	expect(restart(state, at(1, 6))).toMatchObject({ place: 1, finished: false, prior: 0 });
});

test('looking around keeps the way back to the place being read', () => {
	let state = read(openPlace(null, at(1, 6)), 346, at(1, 6));
	state = jump(jump(state, 5, at(1, 6)), 900, at(1, 6));
	expect(state).toMatchObject({ place: 900, prior: 347 });
	expect(openPlace(state, at(3, 6)).prior).toBe(347);
	expect(goBack(state, at(1, 6))).toMatchObject({ place: 347, prior: 0 });
	// Reading on from the new name makes that the place.
	expect(jump(next(state, at(1, 6)), 20, at(1, 6)).prior).toBe(901);
});

test('damaged storage falls back to the first name', () => {
	for (const bad of [null, 7, 'x', [], { place: 0 }, { place: 1001 }, { place: 2.5 }, { place: '9', per: 3 }]) {
		expect(openPlace(bad, at(1, 6))).toMatchObject({ place: 1, per: 0, finished: false });
	}
	const state = openPlace(null, at(1, 6));
	expect(jump(state, Number.NaN, at(1, 6))).toEqual(state);
	expect(jump(state, 1001, at(1, 6))).toEqual(state);
});
