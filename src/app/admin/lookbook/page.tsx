import { NavCheckbox } from "@/components/admin/NavCheckbox";
import { db } from "@/lib/db";
import { getPage } from "@/lib/pages";
import { getAllProducts } from "@/lib/fourthwall";
import { requireAdminPage } from "../guard";
import { PhotoRow, type ProductOption } from "./PhotoRow";
import { Uploader } from "./Uploader";

export const metadata = { title: "Lookbook" };
export const dynamic = "force-dynamic";

export default async function AdminLookbook() {
  await requireAdminPage("/admin/lookbook");
  const [photos, products, page] = await Promise.all([
    db.lookbookPhoto.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
    getAllProducts()
      .then((list) => list.map((p): ProductOption => ({ slug: p.slug, name: p.name })).sort((a, b) => a.name.localeCompare(b.name)))
      .catch((): ProductOption[] => []),
    getPage("lookbook"),
  ]);
  return (
    <div className="max-w-3xl">
      <h1 className="text-4xl">Lookbook</h1>
      <p className="mt-2 text-ink-soft">
        Photos show on /lookbook in this order; the first five also show on the homepage (once there are at least two). New photos go to the top.
      </p>
      <div className="mt-4">
        <NavCheckbox slug="lookbook" defaultChecked={page.showInNav} label="Show Lookbook in the nav" />
      </div>
      <div className="mt-6">
        <Uploader />
      </div>
      {photos.length > 0 && (
        <>
          <h2 className="mt-10 text-2xl">{photos.length} photo{photos.length === 1 ? "" : "s"}</h2>
          <ol className="mt-4 divide-y divide-ink/10 rounded-3xl border-2 border-ink/10">
            {photos.map((photo, i) => (
              <PhotoRow key={photo.id} photo={photo} products={products} index={i} count={photos.length} />
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
