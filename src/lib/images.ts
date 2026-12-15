// Browser-only helpers for preparing photos before upload (adapted from Help Never Hurts).
//
// Phone cameras produce 3–12 MB images (HEIC on iPhones). We redraw each photo onto a canvas:
// that applies the EXIF rotation, converts it and scales it down, so uploads are small and fast.

export const PHOTO_ACCEPT = "image/*";

async function decode(file: File): Promise<CanvasImageSource & { width: number; height: number }> {
  // createImageBitmap applies EXIF orientation in all current browsers.
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // fall through to <img>
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export type PreparedPhoto = { file: File; width: number; height: number };

/**
 * Resizes and re-encodes a photo. Photos become JPEG (on white). With `transparent`, art keeps its
 * see-through background (WebP, or PNG where the browser can't make WebP). Animated GIFs pass through.
 */
export async function preparePhoto(file: File, opts: { maxSize?: number; quality?: number; transparent?: boolean } = {}): Promise<PreparedPhoto> {
  const { maxSize = 2048, quality = 0.85, transparent = false } = opts;
  let image;
  try {
    image = await decode(file);
  } catch {
    throw new Error(`We couldn't read "${file.name}". Try a JPG or PNG — on some Android phones, HEIF photos need converting first.`);
  }
  if (file.type === "image/gif" && file.size <= 5 * 1024 * 1024) {
    return { file, width: image.width, height: image.height };
  }

  const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
  const width = Math.round(image.width * scale);
  const height = Math.round(image.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  if (!transparent) {
    ctx.fillStyle = "#ffffff"; // transparent PNGs become white, not black
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(image, 0, 0, width, height);
  if ("close" in image && typeof image.close === "function") image.close();

  const toBlob = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  let blob = transparent ? await toBlob("image/webp") : await toBlob("image/jpeg");
  // Browsers that can't encode WebP hand back a PNG instead — fine.
  if (transparent && blob && blob.type !== "image/webp") blob = blob.type === "image/png" ? blob : await toBlob("image/png");
  if (!blob) throw new Error(`We couldn't process "${file.name}".`);
  const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
  const name = file.name.replace(/\.[^.]+$/, "") || "photo";
  return { file: new File([blob], `${name}.${ext}`, { type: blob.type, lastModified: Date.now() }), width, height };
}
