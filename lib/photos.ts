import fs from "fs";
import path from "path";
import { imageSize } from "image-size";
import exifr from "exifr";
import { type Photo, type ExifData } from "@/data/photos";

const PHOTOS_DIR = path.join(process.cwd(), "public", "photos");
const CRITIQUES_PATH = path.join(process.cwd(), "data", "critiques.json");
const EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function formatShutterSpeed(exposureTime: number): string {
  if (exposureTime >= 1) return `${exposureTime}s`;
  return `1/${Math.round(1 / exposureTime)}s`;
}

function formatAperture(fNumber: number): string {
  return `f/${fNumber % 1 === 0 ? fNumber : fNumber.toFixed(1)}`;
}

function formatFocalLength(mm: number): string {
  return `${Math.round(mm)}mm`;
}

async function readExif(buffer: Buffer): Promise<ExifData | undefined> {
  try {
    const data = await exifr.parse(buffer, {
      pick: [
        "Make",
        "Model",
        "LensModel",
        "ISO",
        "FNumber",
        "ExposureTime",
        "FocalLength",
        "DateTimeOriginal",
      ],
    });
    if (!data) return undefined;

    const exif: ExifData = {};

    if (data.Model) {
      const model = data.Model.trim();
      const make = data.Make?.trim();
      exif.camera = make && !model.startsWith(make) ? `${make} ${model}` : model;
    }
    if (data.LensModel) exif.lens = data.LensModel.trim();
    if (data.ISO) exif.iso = data.ISO;
    if (data.FNumber) exif.aperture = formatAperture(data.FNumber);
    if (data.ExposureTime) exif.shutterSpeed = formatShutterSpeed(data.ExposureTime);
    if (data.FocalLength) exif.focalLength = formatFocalLength(data.FocalLength);
    if (data.DateTimeOriginal) {
      exif.dateTaken = new Date(data.DateTimeOriginal).toISOString();
    }

    return Object.keys(exif).length > 0 ? exif : undefined;
  } catch {
    return undefined;
  }
}

function loadCritiques(): Record<string, { critique: string }> {
  try {
    if (fs.existsSync(CRITIQUES_PATH)) {
      return JSON.parse(fs.readFileSync(CRITIQUES_PATH, "utf-8"));
    }
  } catch {}
  return {};
}

export async function getPhotos(): Promise<Photo[]> {
  if (!fs.existsSync(PHOTOS_DIR)) return [];

  const files = fs
    .readdirSync(PHOTOS_DIR)
    .filter((f) => EXTENSIONS.has(path.extname(f).toLowerCase()))
    .sort();

  const critiques = loadCritiques();
  const photos: Photo[] = [];

  for (const file of files) {
    const filePath = path.join(PHOTOS_DIR, file);
    const buffer = fs.readFileSync(filePath);
    const dimensions = imageSize(buffer);

    if (!dimensions.width || !dimensions.height) continue;

    const exif = await readExif(buffer);
    const name = path.parse(file).name;

    photos.push({
      id: name,
      src: `/photos/${file}`,
      alt: name.replace(/[-_]/g, " "),
      width: dimensions.width,
      height: dimensions.height,
      exif,
      critique: critiques[name]?.critique,
    });
  }

  return photos;
}
