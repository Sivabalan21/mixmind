import { NextResponse } from "next/server";
import { extractFromImage, extractFromText } from "@/lib/ai/extract";
import { DEMO_EXTRACT, isDemoMode } from "@/lib/demo/fixtures";

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  const demo = isDemoMode();
  let file: File | undefined;
  let text: string | undefined;

  try {
    if (contentType.startsWith("multipart/form-data")) {
      const upload = (await request.formData()).get("file");
      if (!(upload instanceof File) || !upload.size) return error("Choose an image to upload.", 400);
      if (upload.type === "application/pdf" || /\.pdf$/i.test(upload.name)) {
        return error("Export the mix sheet page as PNG, JPEG, or WebP, then upload the image.", 415);
      }
      if (!["image/png", "image/jpeg", "image/webp"].includes(upload.type)) {
        return error("Upload a PNG, JPEG, or WebP image.", 415);
      }
      file = upload;
    } else if (contentType.startsWith("application/json")) {
      const body = await request.json();
      if (typeof body?.text !== "string" || !body.text.trim()) {
        return error("Paste the mix sheet text first.", 400);
      }
      text = body.text.trim();
    } else if (!contentType && !request.body) {
      // The scaffold dashboard uses a bodyless request for its demo button.
      return NextResponse.json(DEMO_EXTRACT);
    } else {
      return error("Send an image upload or JSON containing mix sheet text.", 415);
    }
  } catch {
    return error("The upload or text request could not be read.", 400);
  }

  if (demo) return NextResponse.json(DEMO_EXTRACT);

  try {
    const result = file
      ? await extractFromImage(Buffer.from(await file.arrayBuffer()).toString("base64"), file.type)
      : await extractFromText(text!);
    return NextResponse.json(result);
  } catch (cause) {
    // Provider errors can include credential fragments or request data.
    const status = typeof cause === "object" && cause && "status" in cause && typeof cause.status === "number"
      ? ` (HTTP ${cause.status})`
      : "";
    return NextResponse.json({
      ...DEMO_EXTRACT,
      warnings: [`Fell back to demo mix: extraction failed${status}.`],
    });
  }
}
