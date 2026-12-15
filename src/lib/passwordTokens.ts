// Single-use links to set a password: "setup" (a new admin, 7 days) and "reset" (Forgot password, 1 hour).
// Only a SHA-256 of the token is stored, so a database leak doesn't hand out working links.
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { SITE_URL } from "./site";
import { clearFailedLogins } from "./rateLimit";

export const MIN_PASSWORD = 12;
const TTL = { setup: 7 * 24 * 60 * 60 * 1000, reset: 60 * 60 * 1000 } as const;
export type TokenPurpose = keyof typeof TTL;

const sha256 = (value: string) => crypto.createHash("sha256").update(value).digest("hex");

/** Makes a new link (older unused links of the same kind stop working) and returns its URL. */
export async function createPasswordLink(userId: string, purpose: TokenPurpose) {
  const token = crypto.randomBytes(32).toString("base64url");
  await db.$transaction([
    db.passwordToken.updateMany({ where: { userId, purpose, usedAt: null }, data: { usedAt: new Date() } }),
    db.passwordToken.create({ data: { userId, purpose, tokenHash: sha256(token), expiresAt: new Date(Date.now() + TTL[purpose]) } }),
  ]);
  return `${SITE_URL}/admin/set-password?token=${token}`;
}

/** How many reset links this account was sent in the last hour (limit them so nobody floods an inbox). */
export async function recentResets(userId: string) {
  return db.passwordToken.count({ where: { userId, purpose: "reset", createdAt: { gt: new Date(Date.now() - 60 * 60 * 1000) } } });
}

/** The account a still-valid link belongs to, or null. Doesn't use the link up. */
export async function checkPasswordLink(token: string) {
  if (!token) return null;
  const row = await db.passwordToken.findUnique({ where: { tokenHash: sha256(token) }, include: { user: true } });
  if (!row || row.usedAt || row.expiresAt < new Date()) return null;
  return { purpose: row.purpose as TokenPurpose, user: row.user };
}

/** Sets the password and uses the link up. Returns the account's login name, or null if the link is no good. */
export async function redeemPasswordLink(token: string, password: string) {
  const link = await checkPasswordLink(token);
  if (!link) return null;
  const passwordHash = await bcrypt.hash(password, 12);
  // Claim the link first so two submits can't both use it.
  const claimed = await db.passwordToken.updateMany({ where: { tokenHash: sha256(token), usedAt: null }, data: { usedAt: new Date() } });
  if (claimed.count !== 1) return null;
  await db.user.update({ where: { id: link.user.id }, data: { passwordHash } });
  await clearFailedLogins(link.user.handle);
  await clearFailedLogins(link.user.email);
  return link.user.handle;
}
