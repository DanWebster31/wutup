import { readFile } from "fs/promises";
import path from "path";
import { ImageResponse } from "next/og";

// Home-screen icon for iPhone/iPad: the hand on white (iOS adds the rounded corners).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const svg = await readFile(path.join(process.cwd(), "public/brand/hand.svg"));
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#fff", alignItems: "center", justifyContent: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={`data:image/svg+xml;base64,${svg.toString("base64")}`} width={128} height={145} />
      </div>
    ),
    size,
  );
}
