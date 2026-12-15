import Link from "next/link";
import { getContent } from "@/lib/content";
import { isExternal } from "@/lib/links";

/** Admin → Homepage → Announcement bar. On every page, above the header. */
export async function AnnouncementBar() {
  const { announcementOn, announcementText, announcementLink } = await getContent();
  if (!announcementOn || !announcementText) return null;
  const text = <span className="font-display font-semibold">{announcementText}</span>;
  return (
    <div className="bg-ink px-4 py-2 text-center text-sm text-white">
      {announcementLink ? (
        <Link
          href={announcementLink}
          {...(isExternal(announcementLink) ? { target: "_blank", rel: "noopener" } : {})}
          className="underline-offset-4 hover:underline"
        >
          {text} <span aria-hidden>→</span>
        </Link>
      ) : (
        text
      )}
    </div>
  );
}
