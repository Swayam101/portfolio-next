import { isValidObjectId } from "mongoose";
import { dbConnect } from "@/lib/db/connect";
import { BlogImageModel } from "./models";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Detects the real image type from the file's first bytes (never trust the client's MIME). */
export function sniffImageType(bytes: Uint8Array): string | null {
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && ascii(1, 4) === "PNG") return "image/png";
  if (ascii(0, 4) === "GIF8") return "image/gif";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(4, 8) === "ftyp" && /^avi[fs]$/.test(ascii(8, 12))) return "image/avif";
  return null;
}

export async function saveImage(filename: string, contentType: string, data: Buffer) {
  await dbConnect();
  const doc = await BlogImageModel.create({ filename, contentType, size: data.length, data });
  return { id: String(doc._id), url: `/api/blog/images/${doc._id}` };
}

export async function getImage(id: string) {
  if (!isValidObjectId(id)) return null;
  await dbConnect();
  return BlogImageModel.findById(id).lean();
}
