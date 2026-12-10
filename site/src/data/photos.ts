import type { ImageMetadata } from "astro";
import { galleryRows, galleryImage, galleryYear } from "./gallery";

interface PhotoYearInfo {
  year: number;
  title: string;
  venue: string;
  /** Leave out if we don't have it. */
  date?: string;
  /** The FTC game that season. */
  season: string;
}

export interface PhotoYear extends PhotoYearInfo {
  /** Where, when, and which game, shown under the year. */
  note: string;
  photos: { src: ImageMetadata; alt: string }[];
}

// Each year's photos go in src/assets/img/photos/<year>, named so they sort in the order they were taken.
const files = import.meta.glob<ImageMetadata>("../assets/img/photos/*/*.jpg", { eager: true, import: "default" });

/** Every photo in src/assets/img/photos/<year>, in file name order. Fails the build if the folder is empty. */
function folder({ year }: PhotoYearInfo) {
  const keys = Object.keys(files)
    .filter((key) => key.startsWith(`../assets/img/photos/${year}/`))
    .sort();
  if (keys.length === 0) throw new Error(`No photos in src/assets/img/photos/${year}`);
  return keys.map((key) => ({ src: files[key] }));
}

/** A year of photos. Without a photo list, it reads the year's folder. Photos without a description get a numbered one. */
function photoYear(info: PhotoYearInfo, photos: { src: ImageMetadata; alt?: string }[] = folder(info)): PhotoYear {
  const note = [info.venue, info.date, `${info.season} season`].filter(Boolean).join(" · ");
  return {
    ...info,
    note,
    photos: photos.map(({ src, alt }, i) => ({ src, alt: alt ?? `${info.title} at ${info.venue}, photo ${i + 1} of ${photos.length}` })),
  };
}

// Newest year first. Titles use a curly apostrophe and a no-break space, like event.short.
export const photoYears: PhotoYear[] = [
  photoYear({ year: 2026, title: "WCI ’26", venue: "North Tapps Middle School", season: "DECODE" }),
  photoYear(
    { year: 2025, title: "WCI ’25", venue: "Hazen High School", season: "INTO THE DEEP" },
    // The ’25 photos in the home page gallery. The other years there come from their own folders, so they're already below.
    galleryRows
      .flat()
      .filter(({ file }) => galleryYear(file) === 2025)
      .map(({ file, alt }) => ({ src: galleryImage(file), alt })),
  ),
  photoYear({ year: 2024, title: "WCI ’24", venue: "Edmonds Heights K-12", date: "June 16, 2024", season: "CENTERSTAGE" }),
];
