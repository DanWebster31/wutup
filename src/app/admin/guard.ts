import { redirect } from "next/navigation";
import { currentUser, isAdmin, isOwner } from "@/lib/auth";

/**
 * Every admin page calls this itself — the shared layout isn't re-rendered on in-app
 * navigation, so it can't be the only check. Server actions check separately (requireAdmin).
 * Signed out (or no longer an admin) → the admin login form.
 */
export async function requireAdminPage(path: string) {
  const user = await currentUser();
  if (!user) redirect(`/admin/login?next=${encodeURIComponent(path)}`);
  return user;
}

/** For admin server actions. */
export async function requireAdmin() {
  const user = await currentUser();
  if (!user || !isAdmin(user)) redirect("/admin/login");
  return user;
}

/** For owner-only server actions (adding and removing admins). */
export async function requireOwner() {
  const user = await requireAdmin();
  if (!isOwner(user)) redirect("/admin");
  return user;
}
