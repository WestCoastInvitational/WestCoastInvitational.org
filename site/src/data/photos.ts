import type { ImageMetadata } from "astro";
import { galleryRows, galleryImage } from "./gallery";

export interface PhotoYear {
  year: number;
  title: string;
  /** Where and which game, shown under the year. */
  note: string;
  photos: { src: ImageMetadata; alt: string }[];
}

// Each year's photos go in src/assets/img/photos/<year>, named so they sort in the order they were taken.
const files = import.meta.glob<ImageMetadata>("../assets/img/photos/*/*.jpg", { eager: true, import: "default" });

/** Every photo in src/assets/img/photos/<year>, in file name order. Fails the build if the folder is empty. */
function folder(year: number, title: string) {
  const keys = Object.keys(files)
    .filter((key) => key.startsWith(`../assets/img/photos/${year}/`))
    .sort();
  if (keys.length === 0) throw new Error(`No photos in src/assets/img/photos/${year}`);
  return keys.map((key, i) => ({ src: files[key], alt: `${title} photo ${i + 1} of ${keys.length}` }));
}

// Newest year first.
export const photoYears: PhotoYear[] = [
  {
    year: 2026,
    title: "WCI '26",
    note: "North Tapps Middle School · DECODE season",
    photos: folder(2026, "WCI '26"),
  },
  {
    year: 2025,
    title: "WCI '25",
    note: "Hazen High School · INTO THE DEEP season",
    // The same photos as the home page gallery.
    photos: galleryRows.flat().map(({ file, alt }) => ({ src: galleryImage(file), alt })),
  },
  {
    year: 2024,
    title: "WCI '24",
    note: "CENTERSTAGE season",
    photos: folder(2024, "WCI '24"),
  },
];
