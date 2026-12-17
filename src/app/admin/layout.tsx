import type { Metadata } from "next";
import { AdminNav } from "./AdminNav";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · WutUp? admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin container-page py-8 sm:py-12">
      <AdminNav />
      <div className="mt-8">{children}</div>
    </div>
  );
}
