// Details page: photo viewer and the Share buttons.
import { onSwipe } from "./carousel";
import { setUpClose } from "./overlay";

const viewer = document.querySelector<HTMLDialogElement>("#viewer");
const group = document.querySelector<HTMLElement>("[data-gallery]");
if (viewer && group) {
	const photos: { src: string; alt: string }[] = JSON.parse(group.dataset.gallery ?? "[]");
	const image = viewer.querySelector("img")!;
	const count = viewer.querySelector(".viewer-bar span")!;
	let index = 0;
	const show = (next: number) => {
		index = (next + photos.length) % photos.length;
		image.src = photos[index].src;
		image.alt = photos[index].alt;
		count.textContent = `${index + 1} / ${photos.length}`;
	};
	for (const button of group.querySelectorAll<HTMLElement>("[data-open]")) {
		button.addEventListener("click", () => {
			show(Number(button.dataset.open));
			viewer.showModal();
		});
	}
	for (const button of viewer.querySelectorAll<HTMLElement>("[data-step]")) {
		button.addEventListener("click", () => show(index + Number(button.dataset.step)));
	}
	setUpClose(viewer);
	onSwipe(viewer, (step) => show(index + step));
	viewer.addEventListener("keydown", (event) => {
		if (event.key === "ArrowRight") show(index + 1);
		if (event.key === "ArrowLeft") show(index - 1);
	});
}

for (const share of document.querySelectorAll<HTMLElement>("[data-share]")) {
	const label = share.querySelector("[data-share-label]")!;
	const words = label.textContent;
	share.addEventListener("click", async () => {
		const text = `Hey! I thought you would like to see this great rental!\n\n${share.dataset.share}`;
		const url = location.origin + location.pathname;
		if (navigator.share) {
			await navigator.share({ title: share.dataset.share, text, url }).catch(() => {});
			return;
		}
		await navigator.clipboard.writeText(`${text}\n${url}`);
		label.textContent = "Copied!";
		setTimeout(() => (label.textContent = words), 2500);
	});
}
