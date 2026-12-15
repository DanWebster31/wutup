/**
 * Cleans a link typed by an admin: a path on this site ("/shop", "/products/x", "#top" not allowed)
 * or a full https:// address. Returns null when it's neither. "shop" → "/shop".
 */
export function cleanLink(value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  if (/^https:\/\/[^\s/]+\.[^\s]+$/i.test(v)) return v;
  const path = v.startsWith("/") ? v : `/${v}`;
  if (path.startsWith("//") || /\s/.test(path)) return null;
  return /^\/[\w\-/.?=&%#]*$/.test(path) ? path : null;
}

/** Links to other sites open in a new tab. */
export const isExternal = (href: string) => /^https?:\/\//i.test(href);
