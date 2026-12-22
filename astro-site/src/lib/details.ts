// Details page: photo viewer, video window and the Share button.
import { onSwipe } from "./carousel";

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
	onSwipe(viewer, (step) => show(index + step));
	// A photo pressed on the homepage opens here: #photo-3 is the third one.
	const openFromAddress = () => {
		const wanted = Number(location.hash.match(/^#photo-(\d+)$/)?.[1]);
		if (wanted >= 1 && wanted <= photos.length) {
			show(wanted - 1);
			if (!viewer.open) viewer.showModal();
		}
	};
	openFromAddress();
	addEventListener("hashchange", openFromAddress);
	viewer.addEventListener("keydown", (event) => {
		if (event.key === "ArrowRight") show(index + 1);
		if (event.key === "ArrowLeft") show(index - 1);
	});
}

function youtubeId(link: string) {
	const url = new URL(link);
	const id =
		url.hostname === "youtu.be"
			? url.pathname.slice(1)
			: /(^|\.)youtube\.com$/.test(url.hostname)
				? (url.searchParams.get("v") ?? url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1])
				: null;
	return id && /^[\w-]{11}$/.test(id) ? id : null;
}

const video = document.querySelector<HTMLDialogElement>("#video");
const videoLink = document.querySelector<HTMLAnchorElement>("[data-video]");
if (video && videoLink) {
	const frame = video.querySelector(".video-frame")!;
	videoLink.addEventListener("click", (event) => {
		const id = youtubeId(videoLink.href);
		if (!id) return; // not a YouTube link: just follow it
		event.preventDefault();
		const player = document.createElement("iframe");
		player.title = videoLink.dataset.video ?? "Video tour";
		player.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
		player.referrerPolicy = "strict-origin-when-cross-origin";
		player.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
		frame.replaceChildren(player);
		video.showModal();
	});
	video.addEventListener("close", () => frame.replaceChildren());
}

for (const dialog of document.querySelectorAll("dialog")) {
	dialog.querySelector("[data-close]")?.addEventListener("click", () => dialog.close());
}

const share = document.querySelector<HTMLElement>("[data-share]");
share?.addEventListener("click", async () => {
	const text = `Hey! I thought you would like to see this great rental!\n\n${share.dataset.share}`;
	const url = location.origin + location.pathname;
	if (navigator.share) {
		await navigator.share({ title: share.dataset.share, text, url }).catch(() => {});
		return;
	}
	await navigator.clipboard.writeText(`${text}\n${url}`);
	const label = share.querySelector("[data-share-label]")!;
	label.textContent = "Copied!";
	setTimeout(() => (label.textContent = "Share This Home"), 2500);
});
