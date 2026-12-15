// Fourthwall Storefront API client — products and collections (carts come in src/lib/cart.ts).
//
// Server-only: the storefront token must never reach the browser. Without a token the site
// uses demo products (src/lib/fourthwall-mock.ts) so it runs locally with no account.
//
// Responses are cached by Next's data cache for an hour and tagged, so the Fourthwall webhook
// (/api/webhooks/fourthwall) can refresh them the moment something changes.
import "server-only";
import type { Collection, Paged, Product } from "./fourthwall-types";
import * as mock from "./fourthwall-mock";

const API = "https://storefront-api.fourthwall.com/v1";
export const REVALIDATE_SECONDS = 3600;

const token = () => process.env.FOURTHWALL_STOREFRONT_TOKEN?.trim() || "";
export const currency = () => process.env.FOURTHWALL_CURRENCY?.trim() || "USD";

/** True when there's no storefront token, so the shop shows demo products. */
export const usingDemoProducts = () => !token();

// Cache tags (refreshed by the webhook).
export const TAGS = {
  products: "fw:products",
  collections: "fw:collections",
  product: (slug: string) => `fw:product:${slug}`,
  collection: (slug: string) => `fw:collection:${slug}`,
};

/** The slug of Fourthwall's built-in collection holding every public product. */
export const ALL = "all";

export class FourthwallError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
  }
}

function apiUrl(path: string, params: Record<string, string | number> = {}) {
  const url = new URL(`${API}${path}`);
  url.searchParams.set("storefront_token", token());
  url.searchParams.set("currency", currency());
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  return url;
}

async function failure(res: Response, path: string) {
  const body = (await res.json().catch(() => null)) as { code?: string } | null;
  // Never log the URL: it carries the token.
  return new FourthwallError(`Fourthwall ${path} failed (${res.status}${body?.code ? ` ${body.code}` : ""})`, res.status, body?.code);
}

/** Uncached call for carts (src/lib/cart.ts). Returns null on 404; throws FourthwallError otherwise. */
export async function storefrontRequest<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T | null> {
  const res = await fetch(apiUrl(path), {
    method,
    cache: "no-store",
    headers: { accept: "application/json", ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 404) return null;
  if (!res.ok) throw await failure(res, path);
  return (await res.json()) as T;
}

async function get<T>(path: string, params: Record<string, string | number>, tags: string[]): Promise<T | null> {
  const res = await fetch(apiUrl(path, params), { next: { revalidate: REVALIDATE_SECONDS, tags }, headers: { accept: "application/json" } });
  if (res.status === 404) return null;
  if (!res.ok) throw await failure(res, path);
  return (await res.json()) as T;
}

/** Follows Fourthwall's paging (`page` from 0, `size` up to 50) until `hasNextPage` is false. */
async function getAll<T extends { id: string }>(path: string, tags: string[]): Promise<T[]> {
  const out = new Map<string, T>();
  for (let page = 0; page < 20; page++) {
    const data = await get<Paged<T>>(path, { page, size: 50 }, tags);
    if (!data) break;
    const before = out.size;
    for (const item of data.results) out.set(item.id, item);
    // Stop when there's nothing more — or a page added nothing new (guards against 1-based paging repeating).
    if (!data.paging?.hasNextPage || out.size === before) break;
  }
  return [...out.values()];
}

/** Public products only — Fourthwall's storefront shouldn't return others, but be sure. */
const visible = (products: Product[]) => products.filter((p) => p.type === "PRODUCT" && (p.access?.type ?? "PUBLIC") === "PUBLIC");

export async function listCollections(): Promise<Collection[]> {
  if (usingDemoProducts()) return mock.collections;
  return getAll<Collection>("/collections", [TAGS.collections]);
}

export async function getCollection(slug: string): Promise<Collection | null> {
  if (usingDemoProducts()) return mock.collections.find((c) => c.slug === slug) ?? null;
  return get<Collection>(`/collections/${encodeURIComponent(slug)}`, {}, [TAGS.collections, TAGS.collection(slug)]);
}

/** Products in a collection, in Fourthwall's order. `all` = every public product. */
export async function getCollectionProducts(slug: string): Promise<Product[]> {
  if (usingDemoProducts()) return visible(mock.productsIn(slug));
  return visible(await getAll<Product>(`/collections/${encodeURIComponent(slug)}/products`, [TAGS.products, TAGS.collection(slug)]));
}

export async function getAllProducts(): Promise<Product[]> {
  return getCollectionProducts(ALL);
}

export async function getProduct(slug: string): Promise<Product | null> {
  if (usingDemoProducts()) return mock.products.find((p) => p.slug === slug) ?? null;
  const product = await get<Product | { type: "BUNDLE" }>(`/products/${encodeURIComponent(slug)}`, {}, [TAGS.products, TAGS.product(slug)]);
  // Bundles aren't sold on this site (yet).
  if (!product || product.type !== "PRODUCT") return null;
  return visible([product])[0] ?? null;
}
