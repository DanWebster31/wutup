import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { SectionHeading } from "./SectionHeading";

const LAYOUT: Record<number, string> = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4", 5: "md:grid-cols-4" };

/** The first few lookbook photos. Hidden until there are some (Admin → Lookbook). */
export async function LookbookTeaser() {
  const photos = await db.lookbookPhoto.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], take: 5 });
  if (photos.length < 2) return null;
  return (
    <section className="container-page py-16" aria-labelledby="lookbook-heading">
      <div id="lookbook-heading">
        <SectionHeading title="Lookbook" href="/lookbook" />
      </div>
      <Link href="/lookbook" className={`grid grid-cols-2 gap-3 ${LAYOUT[photos.length]}`} aria-label="See the lookbook">
        {photos.map((p, i) => {
          // Five: one big photo plus four small. Otherwise equal tiles; on phones an odd first photo spans the row.
          const big = i === 0 && (photos.length === 5 || photos.length % 2 === 1);
          return (
            <div key={p.id} className={`relative aspect-square overflow-hidden rounded-3xl bg-paper ${big ? "col-span-2" : ""} ${photos.length === 5 && i === 0 ? "md:row-span-2" : big ? "md:col-span-1" : ""}`}>
              <Image src={p.image} alt={p.caption} fill sizes={big ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"} className="object-cover transition duration-500 hover:scale-105" />
            </div>
          );
        })}
      </Link>
    </section>
  );
}
