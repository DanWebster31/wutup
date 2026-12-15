import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[60vh] flex-col items-start justify-center gap-4 py-16">
      <h1 className="text-5xl">WutUp? Not this page.</h1>
      <p className="text-lg text-ink-soft">It moved, sold out, or never existed.</p>
      <Link href="/shop" className="btn-primary">Back to the shop</Link>
    </section>
  );
}
