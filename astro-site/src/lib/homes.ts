// Turns one EmDash "home" record into what the pages show.
// The homepage card and the details page both use toHome(), so a fact typed
// once in EmDash appears the same everywhere.
import type { EmDashCollections } from "emdash";

type HomeRecord = EmDashCollections["homes"];

export interface Photo {
	full: string;
	small: string;
	alt: string;
	/** What the photo shows, as typed in EmDash. */
	label: string;
}

const dollars = (amount?: number | null) =>
	typeof amount === "number" ? `$${amount.toLocaleString("en-US")}` : "";

/** "4 vehicles" becomes value "4" and label "Vehicles". "On-site" stays whole. */
function splitParking(text = "") {
	const match = text.trim().match(/^(\d+)\s+(.+)$/);
	if (!match) return { value: text.trim(), label: "" };
	return { value: match[1], label: match[2][0].toUpperCase() + match[2].slice(1) };
}

const plural = (count: number | undefined | null, word: string) => (count === 1 ? word : `${word}s`);

interface GalleryImage {
	asset?: { _ref?: string; url?: string };
	alt?: string;
	width?: number;
	height?: number;
}

/** The pictures in the Photos box, in the order Rena put them. Text is ignored. */
function photosIn(blocks: HomeRecord["photos"]) {
	return ((blocks ?? []) as unknown as ({ _type: string; images?: GalleryImage[] } & GalleryImage)[])
		.flatMap((block) => (block._type === "gallery" ? (block.images ?? []) : [block]))
		.filter((image) => image.asset?.url || image.asset?._ref);
}

function toPhoto(
	image: GalleryImage,
	address: string,
	index: number,
	total: number,
	siteOrigin: string,
	withFull: boolean,
): Photo {
	const path = image.asset?.url ?? `/_emdash/api/media/file/${image.asset?._ref}`;
	// Photos are only shrunk for phones when the address is a full one.
	const original = new URL(path, siteOrigin).href;
	const width = image.width || 1200;
	const height = image.height || 900;
	// The same address Astro's getImage() builds. Writing it directly saves work
	// on every one of the photos each time a page is built.
	const resized = (target: number) => {
		const w = Math.min(target, width);
		const h = Math.round((w * height) / width);
		return `/_image?href=${encodeURIComponent(original)}&w=${w}&h=${h}&f=webp`;
	};
	const small = resized(800);
	return {
		label: image.alt ?? "",
		full: withFull ? resized(1400) : small,
		small,
		alt: image.alt
			? `${address}: ${image.alt}`
			: `${address}, photo ${index + 1} of ${total}`,
	};
}

/** "Full-Home Lease" becomes "full-home lease". Words in capitals, like ADU, stay. */
const lowerWords = (text: string) => text.replace(/\b[A-Z][a-z]+/g, (word) => word.toLowerCase());

const NUMBER_WORDS = ["Studio", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** "Five to six bedroom homes", worked out from the homes on the page. */
export function bedroomRange(homes: { beds?: number | null }[]) {
	const beds = homes.flatMap((home) => (typeof home.beds === "number" ? [home.beds] : []));
	if (beds.length === 0) return "Homes";
	const word = (count: number) => NUMBER_WORDS[count] ?? String(count);
	const fewest = Math.min(...beds);
	const most = Math.max(...beds);
	if (fewest === most) return fewest === 0 ? "Studio homes" : `${word(most)} bedroom homes`;
	return `${word(fewest)} to ${word(most).toLowerCase()} bedroom homes`;
}

interface HomeOptions {
	/** Also give the large photos. Only the details page needs them. */
	fullPhotos?: boolean;
	/** Stop after this many photos, when a page shows only the first. */
	photoLimit?: number;
}

export function toHome(
	data: HomeRecord,
	slug: string,
	siteOrigin: string,
	{ fullPhotos = false, photoLimit }: HomeOptions = {},
) {
	const images = photosIn(data.photos).slice(0, photoLimit);
	const photos = images.map((image, i) =>
		toPhoto(image, data.address, i, images.length, siteOrigin, fullPhotos),
	);
	const available = data.availability === "Available";
	const size = [data.beds && `${data.beds}BR`, data.baths && `${data.baths}BA`]
		.filter(Boolean)
		.join(" / ");
	const homeType = data.home_type ?? "";
	return {
		slug,
		anchor: `property-${slug}`,
		detailsUrl: `/${slug}-details/`,
		address: data.address,
		city: data.city ?? "",
		beds: data.beds,
		available,
		status: data.availability,
		// A rented home must not show an old date.
		date: available ? (data.available_date ?? "") : "",
		rent: dollars(data.rent),
		extraPersonFee: data.extra_person_fee
			? `Each additional person is ${dollars(data.extra_person_fee)}`
			: "",
		title: [size, homeType].filter(Boolean).join(" "),
		/** The same line the way the desktop design writes it. */
		wideTitle: [size, lowerWords(homeType)].filter(Boolean).join(" "),
		facts: [
			{ icon: "bed", value: data.beds, label: plural(data.beds, "Bed") },
			{ icon: "bath", value: data.baths, label: plural(data.baths, "Bath") },
			{ icon: "parking", ...splitParking(data.parking) },
		].filter((fact) => fact.value !== undefined && fact.value !== null && fact.value !== ""),
		cardLine: [
			data.beds && `${data.beds} BD`,
			data.baths && `${data.baths} BA`,
			data.walk,
		]
			.filter(Boolean)
			.join(", "),
		walk: data.walk ?? "",
		shortDescription: data.short_description ?? "",
		features: (data.features ?? "")
			.split("\n")
			.map((line) => line.trim())
			.filter(Boolean),
		photos,
		// The video tile shows a living room when a photo label starts that way.
		videoPhoto: photos.find((photo) => /^(living room|large room)/i.test(photo.label)) ?? photos[0],
		videoUrl: data.video_url ?? "",
		applyUrl: data.apply_url ?? "",
	};
}

export type Home = ReturnType<typeof toHome>;
