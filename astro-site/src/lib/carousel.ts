// Card photos: swipe, or tap the arrows. After the last photo it starts again.
// Same behavior as mobile-cards.js on the WordPress site.
interface CarouselPhoto {
	src: string;
	alt: string;
}

/** Calls back with 1 for a swipe to the left (next) and -1 for a swipe to the right. */
export function onSwipe(area: HTMLElement, move: (step: number) => void) {
	let start: { x: number; y: number } | null = null;
	area.addEventListener(
		"touchstart",
		(event) => {
			const touch = event.changedTouches[0];
			start = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
		},
		{ passive: true },
	);
	area.addEventListener(
		"touchend",
		(event) => {
			if (!start) return;
			const touch = event.changedTouches[0];
			const across = touch.clientX - start.x;
			const down = touch.clientY - start.y;
			start = null;
			if (Math.abs(across) > 40 && Math.abs(across) > Math.abs(down)) move(across < 0 ? 1 : -1);
		},
		{ passive: true },
	);
}

export function setUpCarousels() {
	for (const carousel of document.querySelectorAll<HTMLElement>("[data-carousel]")) {
		if (carousel.dataset.ready) continue;
		carousel.dataset.ready = "yes";
		const photos: CarouselPhoto[] = JSON.parse(carousel.dataset.photos ?? "[]");
		const image = carousel.querySelector("img");
		const count = carousel.querySelector(".count");
		if (!image || !count || photos.length < 2) continue;
		let index = 0;
		const move = (step: number) => {
			index = (index + step + photos.length) % photos.length;
			image.src = photos[index].src;
			image.alt = photos[index].alt;
			count.textContent = `${index + 1} / ${photos.length}`;
			// Fetch the next one early so the following swipe is instant.
			new Image().src = photos[(index + step + photos.length) % photos.length].src;
		};
		for (const button of carousel.querySelectorAll<HTMLElement>("[data-step]")) {
			button.addEventListener("click", () => move(Number(button.dataset.step)));
		}
		onSwipe(carousel, move);
	}
}
