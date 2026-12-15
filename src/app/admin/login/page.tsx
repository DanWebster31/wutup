import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { AuthCard } from "../AuthCard";
import { AdminLoginForm } from "./AdminLoginForm";

export const metadata = { title: { absolute: "Admin login · WutUp?" } };
export const dynamic = "force-dynamic";

/** Only same-site admin paths, so ?next= can't send people elsewhere. */
const safeNext = (next: string | undefined) => (next && /^\/admin(\/[\w/-]*)?(\?[\w=&%-]*)?$/.test(next) ? next : "/admin");

export default async function AdminLoginPage({ searchParams }: { searchParams: { next?: string; set?: string; u?: string } }) {
  const next = safeNext(searchParams.next);
  if (await currentUser()) redirect(next);
  const username = /^[a-z0-9_]{1,20}$/.test(searchParams.u ?? "") ? searchParams.u! : "";
  return (
    <AuthCard title="Admin login">
      <AdminLoginForm next={next} username={username} justSet={searchParams.set === "1"} />
    </AuthCard>
  );
}
