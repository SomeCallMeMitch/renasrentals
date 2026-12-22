// Desktop details page: fetches the "Another home" box and keeps the home
// that is not the one on this page. Phones do not show it, so they skip it.
export {}; // tells TypeScript this file is a module

const box = document.querySelector<HTMLElement>("[data-other-than]");
if (box && matchMedia("(min-width: 768px)").matches) {
	const response = await fetch("/another-home").catch(() => null);
	if (response?.ok) {
		const page = new DOMParser().parseFromString(await response.text(), "text/html");
		const other = [...page.querySelectorAll<HTMLElement>("[data-home]")].find(
			(home) => home.dataset.home !== box.dataset.otherThan,
		);
		if (other) {
			box.replaceChildren(other);
			box.hidden = false;
		}
	}
}
