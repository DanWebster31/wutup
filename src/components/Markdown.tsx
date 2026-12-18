import Link from "next/link";
import { Fragment } from "react";
import { parseMarkdown, type Inline } from "@/lib/markdown";
import { isExternal } from "@/lib/links";
import { CONTACT_EMAIL, orderHelpUrl } from "@/lib/site";

/** Page text written in Admin → Pages (format: src/lib/markdown.ts), as React elements. Server only (order-help reads an env var). */
export function Markdown({ source }: { source: string }) {
  const orderHelp = orderHelpUrl() ?? `mailto:${CONTACT_EMAIL}?subject=Order%20help`;
  const href = (h: string) => (h === "email" ? `mailto:${CONTACT_EMAIL}` : h === "order-help" ? orderHelp : h);

  const inline = (nodes: Inline[]): React.ReactNode =>
    nodes.map((n, i) => {
      switch (n.t) {
        case "text":
          return <Fragment key={i}>{n.v}</Fragment>;
        case "code":
          return <code key={i}>{n.v}</code>;
        case "strong":
          return <strong key={i}>{inline(n.c)}</strong>;
        case "em":
          return <em key={i}>{inline(n.c)}</em>;
        case "email":
          return <a key={i} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
        case "link": {
          const to = href(n.href);
          if (to.startsWith("/")) return <Link key={i} href={to}>{inline(n.c)}</Link>;
          return (
            <a key={i} href={to} {...(isExternal(to) && { target: "_blank", rel: "noopener noreferrer" })}>
              {inline(n.c)}
            </a>
          );
        }
      }
    });

  return (
    <>
      {parseMarkdown(source).map((b, i) => {
        const items = (list: Inline[][]) => list.map((item, j) => <li key={j}>{inline(item)}</li>);
        switch (b.t) {
          case "ul":
            return <ul key={i}>{items(b.items)}</ul>;
          case "ol":
            return <ol key={i}>{items(b.items)}</ol>;
          case "h2":
            return <h2 key={i}>{inline(b.c)}</h2>;
          case "h3":
            return <h3 key={i}>{inline(b.c)}</h3>;
          default:
            return <p key={i}>{inline(b.c)}</p>;
        }
      })}
    </>
  );
}
