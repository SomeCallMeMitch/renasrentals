// The Add photos page. Each photo is made smaller on the phone before it is
// sent. That also turns iPhone photos into JPEGs and drops the hidden location
// a phone stores inside its photos.
const LONGEST_SIDE = 1800;

const form = document.querySelector<HTMLFormElement>("#add-photos")!;
const home = form.querySelector("select")!;
const picker = form.querySelector<HTMLInputElement>('input[type="file"]')!;
const list = form.querySelector("ul")!;
const save = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
const note = form.querySelector<HTMLElement>('[role="status"]')!;
const done = form.querySelector<HTMLElement>(".done")!;
const message = form.querySelector<HTMLElement>(".message")!;

interface Row {
	photo: Blob;
	label: HTMLInputElement;
	item: HTMLLIElement;
}
let rows: Row[] = [];
let saved: string[] = [];

async function shrink(file: File): Promise<Blob> {
	const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
	const scale = Math.min(1, LONGEST_SIDE / Math.max(picture.width, picture.height));
	const canvas = document.createElement("canvas");
	canvas.width = Math.round(picture.width * scale);
	canvas.height = Math.round(picture.height * scale);
	canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
	picture.close();
	return new Promise((resolve, reject) =>
		canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("empty"))), "image/jpeg", 0.85),
	);
}

picker.addEventListener("change", async () => {
	const files = [...(picker.files ?? [])];
	picker.value = "";
	done.hidden = true;
	const unreadable: string[] = [];
	note.textContent = "Getting the photos ready…";
	for (const file of files) {
		try {
			const photo = await shrink(file);
			const item = document.createElement("li");
			const image = document.createElement("img");
			image.src = URL.createObjectURL(photo);
			image.alt = "";
			const label = document.createElement("input");
			label.required = true;
			label.maxLength = 120;
			label.placeholder = "Kitchen with chairs";
			label.setAttribute("aria-label", "What does this photo show?");
			item.appendChild(image);
			item.appendChild(label);
			list.appendChild(item);
			rows.push({ photo, label, item });
		} catch {
			unreadable.push(file.name);
		}
	}
	const problem = unreadable.length ? `This phone could not open: ${unreadable.join(", ")}. Try a JPEG photo.` : "";
	const next = rows.length ? "Type what each photo shows, then tap Save photos." : "";
	note.textContent = [problem, next].filter(Boolean).join(" ");
	save.hidden = rows.length === 0;
});

form.addEventListener("submit", async (event) => {
	event.preventDefault();
	save.disabled = true;
	home.disabled = true;
	const address = home.selectedOptions[0].text;
	const total = rows.length;
	try {
		while (rows.length > 0) {
			note.textContent = `Saving photo ${total - rows.length + 1} of ${total}…`;
			const { photo, label, item } = rows[0];
			const body = new FormData();
			body.append("file", photo, `${home.value}-${Date.now()}.jpg`);
			body.append("alt", label.value.trim());
			body.append("caption", `For ${address}`);
			const response = await fetch("/_emdash/api/media", {
				method: "POST",
				headers: { "X-EmDash-Request": "1" },
				body,
			});
			if (!response.ok) throw new Error(String(response.status));
			saved.push(label.value.trim());
			URL.revokeObjectURL(item.querySelector("img")!.src);
			item.remove();
			rows = rows.slice(1);
		}
		note.textContent = "Saved. The website has not changed yet.";
		message.textContent = `I added ${saved.length === 1 ? "a photo" : `${saved.length} photos`} for ${address}:\n${saved.join("\n")}\nPlease put ${saved.length === 1 ? "it" : "them"} on the home's page.`;
		saved = [];
		done.hidden = false;
		save.hidden = true;
	} catch {
		note.textContent = `${rows.length} not saved. Check your connection, then tap Save photos again.`;
	} finally {
		save.disabled = false;
		home.disabled = false;
	}
});

form.querySelector("[data-copy]")!.addEventListener("click", async (event) => {
	const button = event.currentTarget as HTMLButtonElement;
	try {
		await navigator.clipboard.writeText(message.textContent ?? "");
		button.textContent = "Copied";
	} catch {
		button.textContent = "Press and hold the words above to copy";
	}
	setTimeout(() => (button.textContent = "Copy"), 3000);
});
export {};
