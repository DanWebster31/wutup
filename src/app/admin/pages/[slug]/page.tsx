import Link from "next/link";
import { notFound } from "next/navigation";
import { getPage, pageDef } from "@/lib/pages";
import { requireAdminPage } from "../../guard";
import { PageForm } from "./PageForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  return { title: { absolute: `${pageDef(params.slug) ? (await getPage(params.slug)).navLabel : "Page"} · Admin · WutUp?` } };
}

export default async function AdminPage({ params }: { params: { slug: string } }) {
  await requireAdminPage(`/admin/pages/${params.slug}`);
  const def = pageDef(params.slug);
  if (!def) notFound();
  const content = await getPage(def.slug);
  return (
    <div className="max-w-3xl">
      <Link href="/admin/pages" className="text-sm font-semibold underline underline-offset-4">← Pages</Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-4xl">{content.navLabel}</h1>
        <Link href={def.path} target="_blank" className="text-sm font-semibold underline underline-offset-4">View the page ↗</Link>
      </div>
      <div className="mt-6">
        <PageForm slug={def.slug} kind={def.kind} content={content} />
      </div>
    </div>
  );
}
