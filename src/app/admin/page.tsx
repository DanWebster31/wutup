import { isOwner } from "@/lib/auth";
import { emailConfigured } from "@/lib/email";
import { usingDemoProducts } from "@/lib/fourthwall";
import { requireAdminPage } from "./guard";
import { RefreshStore } from "./RefreshStore";

export const metadata = { title: { absolute: "Admin · WutUp?" } };
export const dynamic = "force-dynamic";

/** What's connected — so a missing Vercel variable shows up here, not as a broken checkout. */
function setupChecks() {
  const env = (name: string) => !!process.env[name]?.trim();
  return [
    { ok: !usingDemoProducts(), label: "Fourthwall storefront token", fix: "FOURTHWALL_STOREFRONT_TOKEN — without it the shop shows demo products." },
    { ok: env("FOURTHWALL_CHECKOUT_DOMAIN"), label: "Checkout domain", fix: "FOURTHWALL_CHECKOUT_DOMAIN — without it Checkout can't send people to Fourthwall." },
    { ok: env("FOURTHWALL_WEBHOOK_SECRET"), label: "Fourthwall webhook", fix: "FOURTHWALL_WEBHOOK_SECRET — without it product changes take up to an hour to show." },
    { ok: env("BLOB_READ_WRITE_TOKEN") || env("BLOB_STORE_ID") || !process.env.VERCEL, label: "Photo uploads", fix: "Connect a public Vercel Blob store and add BLOB_READ_WRITE_TOKEN." },
    { ok: emailConfigured(), label: "Email (optional)", fix: "RESEND_API_KEY — without it, password links are copied by hand or appear in the server log." },
  ];
}

export default async function AdminHome() {
  const me = await requireAdminPage("/admin");
  const checks = setupChecks();
  return (
    <div className="max-w-3xl">
      <h1 className="text-4xl">WutUp, {me.name}?</h1>
      <p className="mt-2 text-ink-soft">
        You&apos;re {isOwner(me) ? "the owner" : "an admin"}. Products, prices and orders live in Fourthwall&apos;s dashboard; the homepage,
        characters, lookbook and email signups are edited here.
      </p>

      <section className="mt-8 rounded-3xl border-2 border-ink/10 p-6">
        <h2 className="text-2xl">Store</h2>
        <p className="mt-2 text-ink-soft">
          Changed photos, prices or products in Fourthwall and the site still shows the old ones? This gets everything again.
          Right after a change, give Fourthwall a few minutes first.
        </p>
        <RefreshStore />
      </section>

      <section className="mt-8 rounded-3xl border-2 border-ink/10 p-6">
        <h2 className="text-2xl">Setup</h2>
        <ul className="mt-4 space-y-3">
          {checks.map((c) => (
            <li key={c.label} className="flex gap-3">
              <span aria-hidden className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-sm font-bold ${c.ok ? "bg-teal-700 text-white" : "bg-pop-300"}`}>
                {c.ok ? "✓" : "!"}
              </span>
              <div>
                <p className="font-semibold">
                  {c.label} <span className="sr-only">{c.ok ? "(set up)" : "(not set up)"}</span>
                </p>
                {!c.ok && <p className="text-sm text-ink-soft">{c.fix}</p>}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
