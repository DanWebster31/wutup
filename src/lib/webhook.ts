// Fourthwall webhooks (https://docs.fourthwall.com/webhooks/signature-verification):
// each POST carries X-Fourthwall-Hmac-SHA256 = base64(HMAC-SHA256(raw body, webhook secret)).
// Pure functions so they can be tested (src/lib/webhook.test.ts); the route is
// src/app/api/webhooks/fourthwall/route.ts.
import crypto from "crypto";
import { TAGS } from "./cache-tags";

export const SIGNATURE_HEADER = "x-fourthwall-hmac-sha256";

/** True when `signature` is the base64 HMAC-SHA256 of the exact raw body with `secret`. Constant-time. */
export function verifySignature(rawBody: string | Buffer, signature: string | null | undefined, secret: string) {
  if (!signature || !secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest();
  let given: Buffer;
  try {
    given = Buffer.from(signature.trim(), "base64");
  } catch {
    return false;
  }
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

/** For tests and local tries: the header value Fourthwall would send. */
export function sign(rawBody: string | Buffer, secret: string) {
  return crypto.createHmac("sha256", secret).update(rawBody).digest("base64");
}

const { products: PRODUCTS, collections: COLLECTIONS, collection: collectionTag } = TAGS;

export type WebhookEvent = { type?: string; testMode?: boolean; data?: unknown };

/**
 * Cache tags to refresh for an event, or [] for events we don't care about (orders, donations…).
 *
 * Every product fetch (lists and single products) carries `fw:products`, so any product change
 * refreshes all product data — simplest, and catches archived/hidden products, which arrive as
 * PRODUCT_UPDATED (Fourthwall has no product-deleted event). Collections only send COLLECTION_UPDATED.
 */
export function tagsFor(event: WebhookEvent): string[] {
  switch (event.type) {
    case "PRODUCT_CREATED":
    case "PRODUCT_UPDATED":
      return [PRODUCTS];
    case "COLLECTION_UPDATED": {
      const slug = (event.data as { slug?: unknown } | undefined)?.slug;
      return typeof slug === "string" && slug ? [COLLECTIONS, collectionTag(slug)] : [COLLECTIONS, PRODUCTS];
    }
    default:
      return [];
  }
}
