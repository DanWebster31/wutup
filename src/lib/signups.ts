import crypto from "crypto";
import { db } from "./db";

// Footer email signups. Spam guard: a hidden "website" field bots fill in, and at most
// 5 signups an hour from one IP (only a SHA-256 of the IP is kept, for a day).
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_IP = 5;
const KEEP_MS = 24 * 60 * 60 * 1000;

const ipHash = (ip: string) => crypto.createHash("sha256").update(`signup:${ip}`).digest("hex");

/** Lowercased, trimmed email, or null if it doesn't look like one. Deliberately simple. */
export function normalizeEmail(value: string) {
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/.test(email)) return null;
  return email;
}

export async function signupAllowed(ip: string) {
  const recent = await db.signupAttempt.count({ where: { ipHash: ipHash(ip), createdAt: { gte: new Date(Date.now() - WINDOW_MS) } } });
  return recent < MAX_PER_IP;
}

export async function recordSignupAttempt(ip: string) {
  await db.signupAttempt.create({ data: { ipHash: ipHash(ip) } });
  if (Math.random() < 0.1) await db.signupAttempt.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - KEEP_MS) } } });
}

/** Adds the email, or re-subscribes it if it had been marked unsubscribed. */
export async function addSubscriber(email: string, source: string | null) {
  await db.subscriber.upsert({
    where: { email },
    create: { email, source },
    update: { unsubscribedAt: null },
  });
}

/**
 * One CSV cell. Quotes everything and defuses spreadsheet formulas: a cell starting with
 * = + - @ (or tab/CR) gets a leading apostrophe so Excel/Sheets show it as text.
 */
export function csvCell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
