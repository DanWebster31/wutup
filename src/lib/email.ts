// Transactional email via Resend (https://resend.com) — only set-password and reset links for admins.
//
// RESEND_API_KEY — from the Resend dashboard.
// EMAIL_FROM     — e.g. "WutUp? <hello@wutupco.com>" once the domain is verified in Resend. Until then
//                  Resend's test sender only delivers to the address you signed up to Resend with.
//
// Without a key, emails are written to the server log instead (handy in development).
import { SITE_URL } from "./site";

const FROM = process.env.EMAIL_FROM || "WutUp? <onboarding@resend.dev>";

export const emailConfigured = () => !!process.env.RESEND_API_KEY;

export async function sendEmail(opts: { to: string; subject: string; html: string; text: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[email] RESEND_API_KEY not set — would send to ${opts.to}: ${opts.subject}\n${opts.text}`);
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [opts.to], subject: opts.subject, html: opts.html, text: opts.text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    // Log, don't throw: the person still sees the same message.
    console.error(`[email] Resend error ${res.status}: ${await res.text()}`);
    return false;
  }
  return true;
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Plain, readable layout that works in every mail app. Text inputs are escaped. */
export function emailLayout(opts: { heading: string; body: string; button: { label: string; url: string }; footer: string }) {
  return `<!doctype html>
<html><body style="margin:0;background:#fafaf7;font-family:Helvetica,Arial,sans-serif;color:#1a1a1a">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
    <table role="presentation" width="100%" style="max-width:480px;background:#ffffff;border-radius:24px;padding:32px">
      <tr><td>
        <a href="${SITE_URL}" style="text-decoration:none;font-size:26px;font-weight:bold;color:#1a1a1a">WutUp<span style="color:#006682">?</span></a>
        <h1 style="font-size:22px;margin:24px 0 8px">${escapeHtml(opts.heading)}</h1>
        <p style="font-size:16px;line-height:1.5;margin:0 0 24px">${escapeHtml(opts.body)}</p>
        <a href="${escapeHtml(opts.button.url)}" style="display:inline-block;background:#006682;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:999px">${escapeHtml(opts.button.label)}</a>
        <p style="font-size:13px;color:#6b6b6b;line-height:1.5;margin:24px 0 0">${escapeHtml(opts.footer)}</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}
