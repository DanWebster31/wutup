// Client-safe: turns sign-in errors into words.
export function rateLimitMessage(error: string) {
  const m = /^RATE_LIMITED:(\d+)$/.exec(error);
  if (!m) return null;
  const minutes = Number(m[1]);
  return `Too many tries. For your security, wait ${minutes} ${minutes === 1 ? "minute" : "minutes"} and try again, or reset your password.`;
}
