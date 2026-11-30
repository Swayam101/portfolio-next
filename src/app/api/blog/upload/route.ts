import { NextRequest, NextResponse } from "next/server";
import { checkApiKey } from "@/features/admin/apiAuth";
import { MAX_IMAGE_BYTES, saveImage, sniffImageType } from "@/features/blog/images";

/** Upload a post image (multipart field `file`). Returns `{ url }` to use as an IMAGE SRC. */
export async function POST(req: NextRequest) {
  const authError = checkApiKey(req);
  if (authError) return authError;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Image is larger than 5 MB" }, { status: 413 });
    }

    const data = Buffer.from(await file.arrayBuffer());
    const contentType = sniffImageType(data);
    if (!contentType) {
      return NextResponse.json({ error: "Only JPEG, PNG, WebP, GIF or AVIF images are allowed" }, { status: 415 });
    }

    const { url } = await saveImage(file.name.slice(0, 200), contentType, data);
    return NextResponse.json({ url }, { status: 201 });
  } catch (error) {
    console.error("[API /api/blog/upload] Error uploading image:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
