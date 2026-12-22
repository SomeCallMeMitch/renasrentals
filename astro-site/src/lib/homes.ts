// Turns one EmDash "home" record into what the pages show.
// The homepage card and the details page both use toHome(), so a fact typed
// once in EmDash appears the same everywhere.
import { getImage } from "astro:assets";
import type { EmDashCollections } from "emdash";

type HomeRecord = EmDashCollections["homes"];

export interface Photo {
	full: string;
	small: string;
	alt: string;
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

async function toPhoto(
	image: GalleryImage,
	address: string,
	index: number,
	total: number,
	siteOrigin: string,
	withFull: boolean,
): Promise<Photo> {
	const path = image.asset?.url ?? `/_emdash/api/media/file/${image.asset?._ref}`;
	// Photos are only shrunk for phones when the address is a full one.
	const original = new URL(path, siteOrigin).href;
	const width = image.width || 1200;
	const height = image.height || 900;
	const resize = async (target: number) => {
		const w = Math.min(target, width);
		const result = await getImage({
			src: original,
			width: w,
			height: Math.round((w * height) / width),
			format: "webp",
			layout: "none",
		});
		return result.src;
	};
	const small = await resize(800);
	return {
		full: withFull ? await resize(1400) : small,
		small,
		alt: image.alt
			? `${address}: ${image.alt}`
			: `${address}, photo ${index + 1} of ${total}`,
	};
}

/** The homepage cards need only the small photos, so leave `withFullPhotos` off there. */
export async function toHome(
	data: HomeRecord,
	slug: string,
	siteOrigin: string,
	withFullPhotos = false,
) {
	const images = photosIn(data.photos);
	const photos = await Promise.all(
		images.map((image, i) => toPhoto(image, data.address, i, images.length, siteOrigin, withFullPhotos)),
	);
	const available = data.availability === "Available";
	const size = [data.beds && `${data.beds}BR`, data.baths && `${data.baths}BA`]
		.filter(Boolean)
		.join(" / ");
	return {
		slug,
		anchor: `property-${slug}`,
		detailsUrl: `/${slug}-details/`,
		address: data.address,
		city: data.city ?? "",
		available,
		status: data.availability,
		// A rented home must not show an old date.
		date: available ? (data.available_date ?? "") : "",
		rent: dollars(data.rent),
		extraPersonFee: data.extra_person_fee
			? `Each additional person is ${dollars(data.extra_person_fee)}`
			: "",
		title: [size, data.home_type].filter(Boolean).join(" "),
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
		videoUrl: data.video_url ?? "",
		applyUrl: data.apply_url ?? "",
	};
}

export type Home = Awaited<ReturnType<typeof toHome>>;
