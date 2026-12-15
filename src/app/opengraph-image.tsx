import { brandCard, brandFile, OG_SIZE, OG_TYPE } from "@/lib/og";
import { TAGLINE } from "@/lib/site";

// The default link preview for every page without its own (products use their photo).
export const alt = "WutUp? — cheeky streetwear & stickers";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default async function Image() {
  // The main logo on the right.
  return brandCard({ title: "Say hi first.", subtitle: TAGLINE, image: await brandFile("logo.svg"), tint: "#fff", logo: false });
}
