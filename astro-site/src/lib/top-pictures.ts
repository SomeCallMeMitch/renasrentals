// The pictures at the top of the homepage: change by themselves, arrows, dots,
// pause button, swipe. After the last picture the first one follows.
import { onSwipe } from "./carousel";

const SECONDS = 5;

export function setUpTopPictures() {
	const box = document.querySelector<HTMLElement>("[data-top-pictures]");
	const slides = box?.querySelector<HTMLElement>(".slides");
	if (!box || !slides || box.dataset.ready) return;
	box.dataset.ready = "yes";
	const total = slides.children.length;
	if (total < 2) return;

	// A copy of the first picture stands after the last one, so that the slider
	// can keep moving forward. When it arrives there, it jumps to the real first.
	const copy = slides.children[0].cloneNode() as HTMLImageElement;
	copy.alt = "";
	copy.setAttribute("aria-hidden", "true");
	slides.insertAdjacentElement("beforeend", copy);

	const calm = matchMedia("(prefers-reduced-motion: reduce)");
	const place = () => Math.round(slides.scrollLeft / slides.clientWidth);
	const go = (to: number, smooth: boolean) =>
		slides.scrollTo({
			left: to * slides.getBoundingClientRect().width,
			behavior: smooth && !calm.matches ? "smooth" : "instant",
		});

	const dots = [...box.querySelectorAll<HTMLElement>("[data-show]")];
	let wanted = 0; // the picture we are moving to; "total" is the copy
	const mark = () => {
		for (const [i, dot] of dots.entries()) {
			if (i === wanted % total) dot.setAttribute("aria-current", "true");
			else dot.removeAttribute("aria-current");
		}
	};
	const show = (to: number) => {
		wanted = to;
		mark();
		go(to, true);
	};
	const step = (by: number) => {
		if (by > 0) {
			if (wanted === total) go(0, false);
			show((wanted % total) + 1);
		} else {
			const from = wanted % total || total;
			if (from === total) go(total, false);
			show(from - 1);
		}
	};

	let timer = 0;
	let paused = false;
	const restart = () => {
		clearInterval(timer);
		if (!paused) timer = window.setInterval(() => document.hidden || step(1), SECONDS * 1000);
	};
	const pause = box.querySelector<HTMLElement>(".pause")!;
	const setPaused = (value: boolean) => {
		paused = value;
		pause.toggleAttribute("data-paused", paused);
		pause.setAttribute("aria-label", paused ? "Start the pictures" : "Pause the pictures");
		restart();
	};
	pause.addEventListener("click", () => setPaused(!paused));
	for (const button of box.querySelectorAll<HTMLElement>("[data-step]")) {
		button.addEventListener("click", () => {
			step(Number(button.dataset.step));
			restart();
		});
	}
	for (const dot of dots) {
		dot.addEventListener("click", () => {
			show(Number(dot.dataset.show));
			restart();
		});
	}
	slides.addEventListener("keydown", (event) => {
		const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
		if (!by) return;
		event.preventDefault();
		step(by);
		restart();
	});
	// Whoever swipes has taken over, so the pictures stop changing by themselves.
	slides.addEventListener("touchstart", restart, { passive: true });
	onSwipe(slides, () => setPaused(true));

	// When the movement ends: note where a swipe arrived, and leave the copy.
	let settled = 0;
	slides.addEventListener("scroll", () => {
		clearTimeout(settled);
		settled = window.setTimeout(() => {
			wanted = place();
			if (wanted === total) {
				wanted = 0;
				go(0, false);
			}
			mark();
		}, 150);
	});

	// Fetch the other pictures early, so that none slides in blank.
	for (const image of slides.querySelectorAll("img")) image.loading = "eager";
	box.querySelector<HTMLElement>(".controls")!.hidden = false;
	restart();
}
