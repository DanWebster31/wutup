import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { SectionHeading } from "./SectionHeading";

/** The first few lookbook photos. Hidden until there are some (Admin → Lookbook). */
export async function LookbookTeaser() {
  const photos = await db.lookbookPhoto.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], take: 5 });
  if (photos.length < 2) return null;
  return (
    <section className="container-page py-16" aria-labelledby="lookbook-heading">
      <div id="lookbook-heading">
        <SectionHeading title="Lookbook" href="/lookbook" />
      </div>
      <Link href="/lookbook" className="grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2" aria-label="See the lookbook">
        {photos.map((p, i) => (
          <div key={p.id} className={`relative overflow-hidden rounded-3xl bg-paper ${i === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-square"}`}>
            <Image src={p.image} alt={p.caption} fill sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"} className="object-cover transition duration-500 hover:scale-105" />
          </div>
        ))}
      </Link>
    </section>
  );
}
