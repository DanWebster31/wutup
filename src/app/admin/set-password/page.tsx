import type { Metadata } from "next";
import Link from "next/link";
import { MIN_PASSWORD, checkPasswordLink } from "@/lib/passwordTokens";
import { AuthCard } from "../AuthCard";
import { SetPasswordForm } from "./SetPasswordForm";

// The link's token is in the address, so don't pass it on to other sites.
export const metadata: Metadata = { title: { absolute: "Choose a password · WutUp?" }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";

export default async function SetPasswordPage({ searchParams }: { searchParams: { token?: string } }) {
  const token = searchParams.token ?? "";
  const link = await checkPasswordLink(token);
  if (!link) {
    return (
      <AuthCard title="This link doesn't work">
        <p className="mt-4 text-center text-ink-soft">It has expired or was already used.</p>
        <p className="mt-6 text-center">
          <Link href="/admin/forgot-password" className="btn-dark">Get a new link</Link>
        </p>
      </AuthCard>
    );
  }
  return (
    <AuthCard title={link.purpose === "setup" ? `Welcome, ${link.user.name}` : "Choose a new password"}>
      <p className="mt-2 text-center text-ink-soft">
        {link.purpose === "setup" ? "Choose a password for the WutUp? admin. " : ""}You&apos;ll log in as <strong>{link.user.handle}</strong>.
      </p>
      <SetPasswordForm token={token} username={link.user.handle} minLength={MIN_PASSWORD} />
    </AuthCard>
  );
}
