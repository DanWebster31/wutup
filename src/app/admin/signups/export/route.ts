import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { csvCell } from "@/lib/signups";

export const dynamic = "force-dynamic";

/** Everyone still subscribed, oldest first, as CSV. Admins only. */
export async function GET() {
  if (!(await currentUser())) return new NextResponse("Not signed in", { status: 401 });
  const rows = await db.subscriber.findMany({ where: { unsubscribedAt: null }, orderBy: { createdAt: "asc" } });
  const lines = [
    ["email", "signed_up", "page"].join(","),
    ...rows.map((r) => [csvCell(r.email), csvCell(r.createdAt.toISOString()), csvCell(r.source ?? "")].join(",")),
  ];
  const day = new Date().toISOString().slice(0, 10);
  return new NextResponse("﻿" + lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="wutup-signups-${day}.csv"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
