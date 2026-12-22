// Video window: any link with data-video plays in it instead of leaving the page.
import { setUpClose } from "./overlay";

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
if (video) {
	const frame = video.querySelector(".video-frame")!;
	for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-video]")) {
		link.addEventListener("click", (event) => {
			const id = youtubeId(link.href);
			if (!id) return; // not a YouTube link: just follow it
			event.preventDefault();
			const player = document.createElement("iframe");
			player.title = link.dataset.video ?? "Video tour";
			player.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
			player.referrerPolicy = "strict-origin-when-cross-origin";
			player.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
			frame.replaceChildren(player);
			video.showModal();
		});
	}
	setUpClose(video);
	video.addEventListener("close", () => frame.replaceChildren());
}
