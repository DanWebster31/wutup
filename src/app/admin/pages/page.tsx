import Link from "next/link";
import { NavCheckbox } from "@/components/admin/NavCheckbox";
import { getPages } from "@/lib/pages";
import { requireAdminPage } from "../guard";

export const metadata = { title: "Pages" };
export const dynamic = "force-dynamic";

export default async function AdminPages() {
  await requireAdminPage("/admin/pages");
  const pages = await getPages();
  return (
    <div className="max-w-3xl">
      <h1 className="text-4xl">Pages</h1>
      <p className="mt-2 text-ink-soft">
        Edit each page&apos;s words. Untick <strong>Show in nav</strong> to hide a page&apos;s links in the header, phone menu and footer
        until it&apos;s ready; the page still opens from its address, so you can check it.
      </p>
      <ul className="mt-6 divide-y divide-ink/10 rounded-3xl border-2 border-ink/10">
        {pages.map(({ def, content }) => (
          <li key={def.slug} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
            <div className="min-w-0 flex-1">
              <Link href={`/admin/pages/${def.slug}`} className="font-display text-lg font-semibold hover:text-teal-700">
                {content.navLabel}
              </Link>
              <p className="text-sm text-ink-soft">
                <Link href={def.path} target="_blank" className="underline underline-offset-2">{def.path}</Link>
                {def.kind === "listing" && " · title and intro"}
              </p>
            </div>
            <NavCheckbox slug={def.slug} defaultChecked={content.showInNav} />
            <Link href={`/admin/pages/${def.slug}`} className="btn-secondary px-4 py-2 text-sm">Edit</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
