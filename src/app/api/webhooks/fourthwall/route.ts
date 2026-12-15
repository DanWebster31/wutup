import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { SIGNATURE_HEADER, tagsFor, verifySignature, type WebhookEvent } from "@/lib/webhook";

// Fourthwall calls this when products or collections change (set up in Fourthwall → Settings →
// For Developers → Webhooks: Product created, Product updated, Collection updated). We refresh the
// cached shop data so pages show the change on their next visit instead of within the hour.
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BODY = 1024 * 1024;

export async function POST(req: Request) {
  const secret = process.env.FOURTHWALL_WEBHOOK_SECRET?.trim();
  if (!secret) {
    console.error("[webhook] FOURTHWALL_WEBHOOK_SECRET isn't set; ignoring a Fourthwall webhook.");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY) return NextResponse.json({ error: "Too large" }, { status: 413 });
  // The signature covers the exact bytes Fourthwall sent, so check it before parsing.
  if (!verifySignature(raw, req.headers.get(SIGNATURE_HEADER), secret)) {
    return NextResponse.json({ error: "Bad signature" }, { status: 401 });
  }

  let event: WebhookEvent;
  try {
    event = JSON.parse(raw) as WebhookEvent;
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }

  const tags = tagsFor(event);
  for (const tag of tags) revalidateTag(tag);
  console.log(`[webhook] ${event.type ?? "unknown"}${event.testMode ? " (test)" : ""}: ${tags.length ? `refreshed ${tags.join(", ")}` : "ignored"}`);
  // Always 200 for a genuine call, even for events we ignore, so Fourthwall doesn't retry them.
  return NextResponse.json({ ok: true, refreshed: tags });
}
