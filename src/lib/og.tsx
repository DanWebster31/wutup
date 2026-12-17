// Link-preview images (1200×630), drawn with next/og in the site's colours and Plus Jakarta Sans Bold (the site's heading font). The font is
// fetched from Google Fonts (TrueType, only the letters on the card) and cached; if that fails the card
// still renders in next/og's built-in sans.
import { readFile } from "fs/promises";
import path from "path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

const INK = "#1a1a1a";
const PAPER = "#fafaf7";

/** A file in public/brand as an SVG data URL (the logo on every card). */
async function brandFile(name: string) {
  const svg = await readFile(path.join(process.cwd(), "public/brand", name));
  return `data:image/svg+xml;base64,${svg.toString("base64")}`;
}

/**
 * A picture as a data URL for next/og: our own /public files are read from disk, others fetched.
 * next/og can draw PNG, JPEG and SVG; anything else (WebP) or a failure → null (the card skips it).
 */
export async function ogImageSrc(src: string | null | undefined): Promise<string | null> {
  if (!src) return null;
  try {
    let bytes: Buffer;
    let type: string;
    if (src.startsWith("/")) {
      const file = path.join(process.cwd(), "public", decodeURIComponent(src.split("?")[0]!));
      if (!file.startsWith(path.join(process.cwd(), "public"))) return null;
      bytes = await readFile(file);
      const ext = path.extname(file).toLowerCase();
      type = ext === ".svg" ? "image/svg+xml" : ext === ".png" ? "image/png" : ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : "";
    } else {
      const res = await fetch(src, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) return null;
      type = res.headers.get("content-type")?.split(";")[0] ?? "";
      bytes = Buffer.from(await res.arrayBuffer());
    }
    if (!["image/png", "image/jpeg", "image/svg+xml"].includes(type)) return null;
    return `data:${type};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Plus Jakarta Sans Bold for just these letters, as TrueType (next/og can't read WOFF2). Null on any failure. */
async function headingFont(text: string): Promise<ArrayBuffer | null> {
  try {
    // Without a modern browser User-Agent, Google Fonts serves TrueType.
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700&text=${encodeURIComponent(text)}`, {
        signal: AbortSignal.timeout(4000),
        next: { revalidate: 60 * 60 * 24 * 7 },
      })
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

function Bubble({ size = 44 }: { size?: number }) {
  return (
    <div
      style={{
        display: "flex",
        transform: "rotate(-4deg)",
        background: "#fff",
        border: `${Math.round(size / 9)}px solid ${INK}`,
        borderRadius: 999,
        padding: `${size * 0.25}px ${size * 0.6}px`,
        fontSize: size,
        fontWeight: 800,
        color: INK,
      }}
    >
      WutUp?
    </div>
  );
}

export { brandFile };

/** The brand card: logo, big title, a line under it, the "WutUp?" bubble, and optionally a picture on the right. */
export async function brandCard({ title, subtitle, image, tint = "#ebf8fc", logo = true }: { title: string; subtitle?: string; image?: string | null; tint?: string; logo?: boolean }) {
  const long = title.length > 26;
  const [font, logoWide] = await Promise.all([headingFont(`WutUp?${title}${subtitle ?? ""}`), brandFile("logo-horizontal.svg")]);
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: PAPER, padding: 56, fontFamily: font ? "Plus Jakarta Sans" : undefined }}>
        <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "space-between", paddingRight: image ? 40 : 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {logo ? <img src={logoWide} alt="WutUp?" width={253} height={64} /> : <div style={{ display: "flex" }} />}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: long ? 72 : 104, fontWeight: 800, lineHeight: 1, letterSpacing: -2, color: INK }}>{title}</div>
            {subtitle && <div style={{ display: "flex", marginTop: 24, fontSize: 34, color: "#4a4a4a" }}>{subtitle}</div>}
          </div>
          <div style={{ display: "flex" }}>
            <Bubble />
          </div>
        </div>
        {image && (
          <div style={{ display: "flex", width: 440, height: "100%", borderRadius: 48, background: tint, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={image} width={380} height={440} style={{ objectFit: "contain" }} />
          </div>
        )}
      </div>
    ),
    { ...OG_SIZE, fonts: font ? [{ name: "Plus Jakarta Sans", data: font, weight: 700, style: "normal" }] : undefined },
  );
}
