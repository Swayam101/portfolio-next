import { NextResponse } from "next/server";
import { getImage } from "@/features/blog/images";

/** Public: serves an uploaded post image. Images are immutable, so they cache forever. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const image = await getImage(id);
    if (!image) return NextResponse.json({ error: "Image not found" }, { status: 404 });
    // `.lean()` returns BSON Binary rather than a Buffer; normalise to bytes.
    const raw = image.data as unknown as Buffer | { buffer: Uint8Array };
    const bytes = Uint8Array.from(Buffer.isBuffer(raw) ? raw : raw.buffer);
    return new NextResponse(bytes, {
      headers: {
        "Content-Type": image.contentType,
        "Content-Length": String(image.size),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error(`[API /api/blog/images/${id}] Error:`, error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
