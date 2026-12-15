import Link from "next/link";
import { getContent } from "@/lib/content";
import { ALL, listCollections, usingDemoProducts } from "@/lib/fourthwall";
import type { Collection } from "@/lib/fourthwall-types";
import { requireAdminPage } from "../guard";
import { HomepageForm } from "./HomepageForm";

export const metadata = { title: "Homepage" };
export const dynamic = "force-dynamic";

export default async function AdminHomepage() {
  await requireAdminPage("/admin/homepage");
  const [content, collections] = await Promise.all([
    getContent(),
    listCollections().catch((): Collection[] => []),
  ]);
  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-4xl">Homepage</h1>
        <Link href="/" target="_blank" className="text-sm font-semibold underline underline-offset-4">View the homepage ↗</Link>
      </div>
      {usingDemoProducts() && <p className="mt-3 text-sm text-ink-soft">The collection list shows demo collections until the Fourthwall token is set.</p>}
      <div className="mt-6">
        <HomepageForm content={content} collections={collections.filter((c) => c.slug !== ALL)} />
      </div>
    </div>
  );
}
