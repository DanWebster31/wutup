import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

/**
 * A classic Blob read-write token, if the store was connected that way. Vercel names it
 * BLOB_READ_WRITE_TOKEN, or <PREFIX>_READ_WRITE_TOKEN with a custom prefix.
 */
function blobToken() {
  return (
    process.env.BLOB_READ_WRITE_TOKEN ||
    Object.entries(process.env).find(([key, value]) => key.endsWith("_READ_WRITE_TOKEN") && value?.startsWith("vercel_blob_"))?.[1]
  );
}

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/**
 * Saves an uploaded photo and returns its public URL.
 *
 * On Vercel, photos go to Vercel Blob. Newer store connections provide BLOB_STORE_ID and
 * authenticate with Vercel's built-in OIDC credentials; older ones provide a read-write
 * token. Locally (neither set) photos are written to /public/uploads.
 */
export async function savePhoto(file: Blob & { type: string; size: number }): Promise<string> {
  const ext = ALLOWED.get(file.type);
  if (!ext) throw new Error("Photos must be JPG, PNG, WebP or GIF.");
  if (file.size > MAX_PHOTO_BYTES) throw new Error("Each photo must be under 5 MB.");
  return storeFile(`photos/${crypto.randomUUID()}.${ext}`, file, file.type);
}

async function storeFile(pathname: string, body: Blob, contentType: string): Promise<string> {
  const token = blobToken();
  if (token || process.env.BLOB_STORE_ID) {
    // Loaded only when used: the SDK needs Node 20+, which Vercel has but older local setups may not.
    const { put } = await import("@vercel/blob");
    const blob = await put(pathname, body, { access: "public", contentType, ...(token ? { token } : {}) });
    return blob.url;
  }
  // Vercel's file system is read-only, so local storage can't work there.
  if (process.env.VERCEL) {
    throw new Error("Photo uploads aren't set up yet — connect a Vercel Blob store to this project and redeploy.");
  }

  const name = pathname.replace(/\//g, "-");
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await body.arrayBuffer()));
  return `/uploads/${name}`;
}

/** Removes uploaded photos (when a character or lookbook photo is deleted). Skips anything we didn't store; never throws. */
export async function deleteStoredFiles(urls: (string | null | undefined)[]) {
  const ours = urls.filter((u): u is string => !!u);
  const blobs = ours.filter((u) => /\.public\.blob\.vercel-storage\.com\//.test(u));
  const local = ours.filter((u) => u.startsWith("/uploads/") && !u.includes(".."));
  const token = blobToken();
  if (blobs.length && (token || process.env.BLOB_STORE_ID)) {
    try {
      const { del } = await import("@vercel/blob");
      await del(blobs, token ? { token } : undefined);
    } catch (err) {
      console.error(`[storage] couldn't delete ${blobs.length} files: ${(err as Error).message}`);
    }
  }
  if (!process.env.VERCEL) {
    await Promise.allSettled(local.map((u) => unlink(path.join(process.cwd(), "public", u))));
  }
}
