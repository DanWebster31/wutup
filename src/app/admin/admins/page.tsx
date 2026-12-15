import { db } from "@/lib/db";
import { isOwner } from "@/lib/auth";
import { requireAdminPage } from "../guard";
import { AddAdminForm, AdminRowActions } from "./AdminControls";

export const metadata = { title: "Admins" };
export const dynamic = "force-dynamic";

const since = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default async function AdminsPage() {
  const me = await requireAdminPage("/admin/admins");
  const owner = isOwner(me);
  const admins = await db.user.findMany({
    orderBy: [{ role: "desc" }, { name: "asc" }], // "owner" sorts before "admin"
    select: { id: true, name: true, handle: true, email: true, role: true, createdAt: true, passwordHash: true },
  });

  return (
    <div className="max-w-3xl">
      <h1 className="text-4xl">Admins</h1>
      <p className="mt-2 text-ink-soft">
        Admins can change everything in this admin area. Only the owner can add or remove admins. Products, prices and orders are managed in Fourthwall.
      </p>

      <ul className="mt-6 divide-y divide-ink/10 rounded-3xl border-2 border-ink/10">
        {admins.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-display text-lg font-semibold">{a.name}</span>
                <span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-700">{a.role === "owner" ? "Owner" : "Admin"}</span>
                {!a.passwordHash && <span className="rounded-full bg-pop-300/60 px-2 py-0.5 text-xs font-semibold">Hasn&apos;t set a password yet</span>}
                {a.id === me.id && <span className="text-xs text-ink-soft">(you)</span>}
              </p>
              <p className="truncate text-sm text-ink-soft">
                @{a.handle} · {a.email} · added {since(a.createdAt)}
              </p>
            </div>
            {owner && a.role === "admin" && <AdminRowActions userId={a.id} name={a.name} waiting={!a.passwordHash} />}
          </li>
        ))}
      </ul>

      {owner ? (
        <section className="mt-8 rounded-3xl bg-paper p-6" aria-labelledby="add-admin">
          <h2 id="add-admin" className="text-2xl">Add an admin</h2>
          <p className="mt-1 text-sm text-ink-soft">They get an email with a link to choose their own password. You never see or set it.</p>
          <AddAdminForm />
        </section>
      ) : (
        <p className="mt-6 text-sm text-ink-soft">Ask the owner if someone else needs admin access.</p>
      )}
    </div>
  );
}
