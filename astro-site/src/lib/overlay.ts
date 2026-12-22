/** Makes the × button of a full-screen window close it. */
export function setUpClose(dialog: HTMLDialogElement) {
	dialog.querySelector("[data-close]")?.addEventListener("click", () => dialog.close());
}
