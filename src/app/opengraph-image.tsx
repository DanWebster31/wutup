import { brandCard, OG_SIZE, OG_TYPE } from "@/lib/og";
import { TAGLINE } from "@/lib/site";

// The default link preview for every page without its own (products use their photo).
export const alt = "WutUp? — cheeky streetwear & stickers";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return brandCard({ title: "Say hi first.", subtitle: TAGLINE, image: null });
}
