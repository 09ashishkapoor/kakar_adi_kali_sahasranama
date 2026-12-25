import { keepFresh, savedNames, setSaved } from './store.js';

/** Save, share and copy on a name page. */
const bar = document.getElementById('name-actions');
const save = document.getElementById('save-name');
const share = document.getElementById('share-name');
const copy = document.getElementById('copy-link');
const status = document.getElementById('action-status');
const position = Number(bar.dataset.position);
const url = document.querySelector('link[rel="canonical"]').href;

keepFresh(() => {
	save.textContent = savedNames().includes(position) ? 'Remove from saved' : 'Save name';
});

save.addEventListener('click', () => {
	const on = !savedNames().includes(position);
	if (!setSaved(position, on)) {
		status.textContent = 'This browser is not letting the site save names.';
		return;
	}
	save.textContent = on ? 'Remove from saved' : 'Save name';
	if (on) {
		const link = document.createElement('a');
		link.href = '/saved/';
		link.textContent = 'See your saved names';
		status.replaceChildren('Saved on this device. ', link);
	} else status.textContent = 'Removed from your saved names.';
});

if (navigator.share) {
	share.hidden = false;
	share.addEventListener('click', async () => {
		try {
			await navigator.share({ title: document.title, text: bar.dataset.text, url });
		} catch (error) {
			if (error.name !== 'AbortError') status.textContent = 'Sharing did not open. You can copy the link instead.';
		}
	});
}

copy.addEventListener('click', async () => {
	try {
		await navigator.clipboard.writeText(url);
		status.textContent = 'Link copied.';
	} catch {
		status.textContent = `Copy this link: ${url}`;
	}
});
