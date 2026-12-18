import { cleanLink } from "./links";

/**
 * The simple formatting admins write page text in (Admin → Pages). Parsed to a small tree that
 * `Markdown` (src/components/Markdown.tsx) renders as React elements: never raw HTML.
 *
 *   ## Heading          ### Smaller heading
 *   - list item         1. numbered item
 *   **bold**  *italic*  `code`  [link text](/shop)  {email}
 *
 * A blank line starts a new paragraph. Link addresses: a page here (/shop), a full https:// address,
 * mailto:someone@example.com, `email` (our address) or `order-help` (Fourthwall order support).
 * Anything else shows as plain text.
 */
export type Inline =
  | { t: "text"; v: string }
  | { t: "strong" | "em"; c: Inline[] }
  | { t: "link"; href: string; c: Inline[] }
  | { t: "code"; v: string }
  | { t: "email" };

export type Block = { t: "h2" | "h3" | "p"; c: Inline[] } | { t: "ul" | "ol"; items: Inline[][] };

/** The link addresses that are allowed, or null. Keywords are resolved when rendering. */
export function linkHref(raw: string): string | null {
  const v = raw.trim();
  if (v === "email" || v === "order-help") return v;
  if (/^mailto:[^\s@/]+@[^\s@/]+\.[^\s@/?]+(\?[^\s]*)?$/i.test(v)) return v;
  return cleanLink(v);
}

const TOKEN = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|\{email\}|\*([^*\s][^*]*?)\*/g;

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  const push = (v: string) => {
    if (!v) return;
    const last = out[out.length - 1];
    if (last?.t === "text") last.v += v;
    else out.push({ t: "text", v });
  };
  let at = 0;
  for (const m of text.matchAll(TOKEN)) {
    push(text.slice(at, m.index));
    at = m.index! + m[0].length;
    if (m[1] !== undefined) out.push({ t: "code", v: m[1] });
    else if (m[2] !== undefined) out.push({ t: "strong", c: parseInline(m[2]) });
    else if (m[3] !== undefined) {
      const href = linkHref(m[4]!);
      if (href) out.push({ t: "link", href, c: parseInline(m[3]) });
      else push(m[3]);
    } else if (m[5] !== undefined) out.push({ t: "em", c: parseInline(m[5]) });
    else out.push({ t: "email" });
  }
  push(text.slice(at));
  return out;
}

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: { t: "ul" | "ol"; items: string[] } | null = null;
  const flush = () => {
    if (para.length) blocks.push({ t: "p", c: parseInline(para.join(" ")) });
    if (list) blocks.push({ t: list.t, items: list.items.map(parseInline) });
    para = [];
    list = null;
  };
  for (const raw of source.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    let m: RegExpMatchArray | null;
    if (!line) flush();
    else if ((m = line.match(/^(#{2,3})\s+(.*)$/))) {
      flush();
      blocks.push({ t: m[1]!.length === 2 ? "h2" : "h3", c: parseInline(m[2]!) });
    } else if ((m = line.match(/^(?:([-*])|\d+[.)])\s+(.*)$/))) {
      const t = m[1] ? "ul" : "ol";
      if (para.length || (list && list.t !== t)) flush();
      list ??= { t, items: [] };
      list.items.push(m[2]!);
    } else if (list && /^\s/.test(raw)) {
      // An indented line carries on the list item above it.
      list.items[list.items.length - 1] += ` ${line}`;
    } else {
      if (list) flush();
      para.push(line);
    }
  }
  flush();
  return blocks;
}
