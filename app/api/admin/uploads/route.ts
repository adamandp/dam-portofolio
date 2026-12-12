import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/portfolio-auth";
import {
  detectPortfolioImage,
  getPortfolioObjectKey,
  getPortfolioPublicUrl,
  maxPortfolioImageSize,
  portfolioBucket,
  portfolioStorage,
} from "@/lib/portfolio-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function isAdmin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const expectedOrigin = process.env.PORTFOLIO_PLAYGROUND === "1" ? "https://playground.adamandp.com" : request.nextUrl.origin;
  if (origin && origin !== expectedOrigin) return false;
  return (await getAdminSession()).status === "active";
}

export async function POST(request: NextRequest) {
  if (!await isAdmin(request)) {
    return NextResponse.json({ error: "Please sign in to upload project images." }, { status: 401 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > maxPortfolioImageSize + 256 * 1024) {
    return NextResponse.json({ error: "The upload request is larger than the 4 MB image limit." }, { status: 413 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose an image file to upload." }, { status: 400 });
    }
    if (file.size === 0 || file.size > maxPortfolioImageSize) {
      return NextResponse.json({ error: "Each image must be between 1 byte and 4 MB." }, { status: 413 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const image = detectPortfolioImage(buffer, file.type);
    if (!image) {
      return NextResponse.json({ error: "Unsupported image or file signature does not match its MIME type." }, { status: 415 });
    }

    const objectKey = "projects/" + randomUUID() + "." + image.extension;
    await portfolioStorage.putObject(portfolioBucket, objectKey, buffer, buffer.length, {
      "Content-Type": file.type,
      "Cache-Control": "public, max-age=31536000, immutable",
    });

    return NextResponse.json({
      data: { key: objectKey, url: getPortfolioPublicUrl(objectKey), size: file.size, contentType: file.type },
    });
  } catch (error) {
    console.error("[portfolio-upload] Upload failed:", error);
    return NextResponse.json({ error: "The image could not be uploaded to object storage." }, { status: 502 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!await isAdmin(request)) {
    return NextResponse.json({ error: "Please sign in to manage project images." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { url?: unknown };
    if (typeof body.url !== "string") {
      return NextResponse.json({ error: "A portfolio image URL is required." }, { status: 400 });
    }
    const objectKey = getPortfolioObjectKey(body.url);
    if (!objectKey) {
      return NextResponse.json({ error: "This image does not belong to the portfolio storage bucket." }, { status: 400 });
    }

    // A shared object can be referenced by both live and preview databases.
    // Physical deletion belongs to the cross-environment maintenance workflow.
    return NextResponse.json({ error: "Direct deletion is disabled. Remove the image from the project and save; unreferenced objects are handled by storage maintenance." }, { status: 409 });
  } catch (error) {
    console.error("[portfolio-upload] Delete failed:", error);
    return NextResponse.json({ error: "The image could not be removed from object storage." }, { status: 502 });
  }
}
