import { test } from "node:test";
import assert from "node:assert/strict";
import { csvCell, normalizeEmail } from "./signups";

test("normalizeEmail keeps real addresses and lowercases them", () => {
  assert.equal(normalizeEmail("  Dan@Example.COM "), "dan@example.com");
  assert.equal(normalizeEmail("a.b+tag@sub.example.co.uk"), "a.b+tag@sub.example.co.uk");
});

test("normalizeEmail refuses things that aren't emails", () => {
  for (const bad of ["", "dan", "dan@", "@example.com", "dan@example", "dan @example.com", "a,b@example.com", `${"a".repeat(250)}@example.com`]) {
    assert.equal(normalizeEmail(bad), null, bad);
  }
});

test("csvCell quotes and defuses formulas", () => {
  assert.equal(csvCell("dan@example.com"), '"dan@example.com"');
  assert.equal(csvCell('say "hi"'), '"say ""hi"""');
  assert.equal(csvCell("=HYPERLINK(\"x\")"), '"\'=HYPERLINK(""x"")"');
  assert.equal(csvCell("+1"), "\"'+1\"");
  assert.equal(csvCell("@sum"), "\"'@sum\"");
});
