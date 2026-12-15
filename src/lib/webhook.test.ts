// npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import { sign, tagsFor, verifySignature } from "./webhook";

const SECRET = "test-secret";
const BODY = JSON.stringify({ type: "PRODUCT_UPDATED", data: { slug: "og-wave-tee" } });

test("accepts Fourthwall's signature: base64 HMAC-SHA256 of the raw body", () => {
  const header = crypto.createHmac("sha256", SECRET).update(BODY).digest("base64");
  assert.equal(sign(BODY, SECRET), header);
  assert.equal(verifySignature(BODY, header, SECRET), true);
  assert.equal(verifySignature(Buffer.from(BODY), ` ${header} `, SECRET), true);
});

test("rejects a wrong secret, a changed body, or a missing/garbled header", () => {
  const header = sign(BODY, SECRET);
  assert.equal(verifySignature(BODY, header, "other-secret"), false);
  assert.equal(verifySignature(BODY.replace("og-wave-tee", "free-stuff"), header, SECRET), false);
  // Re-serialised JSON isn't the same bytes.
  assert.equal(verifySignature(JSON.stringify(JSON.parse(BODY), null, 2), header, SECRET), false);
  assert.equal(verifySignature(BODY, null, SECRET), false);
  assert.equal(verifySignature(BODY, "", SECRET), false);
  assert.equal(verifySignature(BODY, "not base64 at all!!", SECRET), false);
  assert.equal(verifySignature(BODY, header.slice(0, 20), SECRET), false);
  // Hex instead of base64.
  assert.equal(verifySignature(BODY, crypto.createHmac("sha256", SECRET).update(BODY).digest("hex"), SECRET), false);
});

test("never accepts anything when no secret is configured", () => {
  assert.equal(verifySignature(BODY, sign(BODY, ""), ""), false);
});

test("maps events to cache tags", () => {
  assert.deepEqual(tagsFor({ type: "PRODUCT_CREATED" }), ["fw:products"]);
  assert.deepEqual(tagsFor({ type: "PRODUCT_UPDATED" }), ["fw:products"]);
  assert.deepEqual(tagsFor({ type: "COLLECTION_UPDATED", data: { slug: "drop-01" } }), ["fw:collections", "fw:collection:drop-01"]);
  assert.deepEqual(tagsFor({ type: "COLLECTION_UPDATED", data: {} }), ["fw:collections", "fw:products"]);
  assert.deepEqual(tagsFor({ type: "ORDER_PLACED" }), []);
  assert.deepEqual(tagsFor({}), []);
});
