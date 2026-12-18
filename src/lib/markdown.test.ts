import { test } from "node:test";
import assert from "node:assert/strict";
import { linkHref, parseInline, parseMarkdown } from "./markdown";

test("parseMarkdown makes headings, paragraphs and lists", () => {
  const blocks = parseMarkdown("Hello\nthere\n\n## Big\n### Small\n- one\n- two\n  more\n\n1. first\n2. second\nAfter");
  assert.deepEqual(blocks, [
    { t: "p", c: [{ t: "text", v: "Hello there" }] },
    { t: "h2", c: [{ t: "text", v: "Big" }] },
    { t: "h3", c: [{ t: "text", v: "Small" }] },
    { t: "ul", items: [[{ t: "text", v: "one" }], [{ t: "text", v: "two more" }]] },
    { t: "ol", items: [[{ t: "text", v: "first" }], [{ t: "text", v: "second" }]] },
    { t: "p", c: [{ t: "text", v: "After" }] },
  ]);
});

test("parseInline handles bold, italic, links and {email}", () => {
  assert.deepEqual(parseInline("**Hi** *there* [shop](/shop) {email}."), [
    { t: "strong", c: [{ t: "text", v: "Hi" }] },
    { t: "text", v: " " },
    { t: "em", c: [{ t: "text", v: "there" }] },
    { t: "text", v: " " },
    { t: "link", href: "/shop", c: [{ t: "text", v: "shop" }] },
    { t: "text", v: " " },
    { t: "email" },
    { t: "text", v: "." },
  ]);
});

test("parseInline keeps `code` as is", () => {
  assert.deepEqual(parseInline("a `**x**` b"), [{ t: "text", v: "a " }, { t: "code", v: "**x**" }, { t: "text", v: " b" }]);
});

test("unsafe link addresses show as plain text", () => {
  for (const bad of ["javascript:alert(1)", "//evil.com", "http://plain.com", "data:text/html,x", "mailto:nope"]) assert.equal(linkHref(bad), null, bad);
  for (const ok of ["/shop", "https://example.com/a", "mailto:hi@example.com", "email", "order-help"]) assert.ok(linkHref(ok), ok);
  assert.ok(!parseInline("[y](//evil.com)").some((n) => n.t === "link"));
});
