import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdminPage } from "../guard";
import { SignupRow } from "./SignupRow";

export const metadata = { title: "Email signups" };
export const dynamic = "force-dynamic";

const PAGE = 200;

export default async function AdminSignups({ searchParams }: { searchParams: { q?: string } }) {
  await requireAdminPage("/admin/signups");
  const q = (searchParams.q ?? "").trim().slice(0, 100);
  const where: Prisma.SubscriberWhereInput = q ? { email: { contains: q.toLowerCase() } } : {};
  const [active, left, rows, matches] = await Promise.all([
    db.subscriber.count({ where: { unsubscribedAt: null } }),
    db.subscriber.count({ where: { unsubscribedAt: { not: null } } }),
    db.subscriber.findMany({ where, orderBy: { createdAt: "desc" }, take: PAGE }),
    db.subscriber.count({ where }),
  ]);

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-4xl">Email signups</h1>
        {active > 0 && (
          <a href="/admin/signups/export" className="btn-dark" download>
            ⤓ Download CSV
          </a>
        )}
      </div>
      <p className="mt-2 text-ink-soft">
        <strong className="text-ink">{active}</strong> subscribed{left > 0 && <>, {left} unsubscribed</>}. The CSV has everyone still subscribed — import it into
        your email tool. People who unsubscribe there: mark them here too.
      </p>

      <form className="mt-6 flex max-w-md gap-2" role="search">
        <label htmlFor="q" className="sr-only">Search emails</label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Search emails" className="input" />
        <button className="btn-secondary">Search</button>
      </form>

      {rows.length === 0 ? (
        <p className="mt-8 rounded-3xl bg-paper px-6 py-10 text-center text-ink-soft">{q ? `No emails match “${q}”.` : "No signups yet. The form is in the site's footer."}</p>
      ) : (
        <>
          <table className="mt-6 w-full text-left">
            <caption className="sr-only">Email signups, newest first</caption>
            <thead className="border-b-2 border-ink/10 text-sm text-ink-soft">
              <tr>
                <th scope="col" className="py-2 pr-4 font-semibold">Email</th>
                <th scope="col" className="py-2 pr-4 font-semibold">Signed up</th>
                <th scope="col" className="hidden py-2 pr-4 font-semibold sm:table-cell">Page</th>
                <th scope="col" className="py-2"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {rows.map((r) => (
                <SignupRow
                  key={r.id}
                  row={{ id: r.id, email: r.email, source: r.source, createdAt: r.createdAt.toISOString(), unsubscribedAt: r.unsubscribedAt?.toISOString() ?? null }}
                />
              ))}
            </tbody>
          </table>
          {matches > PAGE && <p className="mt-4 text-sm text-ink-soft">Showing the newest {PAGE} of {matches}. Search to find others, or download the CSV.</p>}
        </>
      )}
    </div>
  );
}
