// Slows down password guessing on the email/password log-in (members and /admin).
//
// - 5 wrong passwords for the same username/email within 15 minutes locks that name for
//   the rest of the window (whether or not the account exists, so it doesn't reveal who's
//   signed up). A correct password clears that name's count.
// - 20 wrong passwords from the same IP address within 15 minutes blocks that address.
//
// Kept in the database because Vercel runs many short-lived servers that share no memory.
import crypto from "crypto";
import { db } from "./db";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_LOGIN = 5;
const MAX_PER_IP = 20;
const KEEP_MS = 24 * 60 * 60 * 1000;

// Thrown from sign-in as `RATE_LIMITED:<minutes>`; the log-in forms turn it into a message.
export const RATE_LIMITED = "RATE_LIMITED";

const sha256 = (value: string) => crypto.createHash("sha256").update(value).digest("hex");

/** The visitor's IP from Vercel's headers (Vercel sets x-forwarded-for itself; clients can't spoof it there). */
export function clientIp(headers: Record<string, string | string[] | undefined> | undefined) {
  const header = (name: string) => {
    const v = headers?.[name];
    return Array.isArray(v) ? v[0] : v;
  };
  return header("x-forwarded-for")?.split(",")[0]?.trim() || header("x-real-ip") || "unknown";
}

function keys(login: string, ip: string) {
  return { loginHash: sha256(`login:${login}`), ipHash: sha256(`ip:${ip}`) };
}

/** Minutes until this name/IP may try again, or 0 if it isn't locked out. */
export async function lockedForMinutes(login: string, ip: string) {
  const { loginHash, ipHash } = keys(login, ip);
  const since = new Date(Date.now() - WINDOW_MS);
  const [byLogin, byIp] = await Promise.all([
    db.loginAttempt.findMany({ where: { loginHash, createdAt: { gte: since } }, orderBy: { createdAt: "asc" }, select: { createdAt: true } }),
    db.loginAttempt.findMany({ where: { ipHash, createdAt: { gte: since } }, orderBy: { createdAt: "asc" }, select: { createdAt: true } }),
  ]);
  // Locked until the attempt that tipped it over the limit falls out of the window.
  const until = (rows: { createdAt: Date }[], max: number) =>
    rows.length >= max ? rows[rows.length - max]!.createdAt.getTime() + WINDOW_MS : 0;
  const lockedUntil = Math.max(until(byLogin, MAX_PER_LOGIN), until(byIp, MAX_PER_IP));
  return lockedUntil > Date.now() ? Math.ceil((lockedUntil - Date.now()) / 60_000) : 0;
}

export async function recordFailedLogin(login: string, ip: string) {
  await db.loginAttempt.create({ data: keys(login, ip) });
  // Tidy up old rows now and then rather than on a schedule.
  if (Math.random() < 0.1) {
    await db.loginAttempt.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - KEEP_MS) } } });
  }
}

export async function clearFailedLogins(login: string) {
  await db.loginAttempt.deleteMany({ where: { loginHash: keys(login, "").loginHash } });
}
