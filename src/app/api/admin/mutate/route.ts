import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, supabaseAdmin, supabaseConfigured } from "@/lib/supabase-server";
import { deleteRow, getSettings, saveSettings, upsertRow, type TableKey } from "@/lib/server/db";
import { sendMail } from "@/lib/server/mail";
import { fmtDate, fmtTime, money } from "@/lib/time";
import type { EmailTemplate } from "@/lib/emails";
import type { Appointment, Customer } from "@/lib/types";

const TABLE_KEYS = ["services", "addOns", "appointments", "customers", "promotions", "reviews", "gallery", "policies", "inquiries", "banners", "careGuides"] as const;
const Body = z.object({
  table: z.enum([...TABLE_KEYS, "settings"]),
  op: z.enum(["upsert", "delete", "update"]),
  row: z.record(z.unknown()).optional(),
  id: z.string().optional(),
  notify: z.string().optional(),
});

export async function POST(req: Request) {
  if (!supabaseConfigured()) return NextResponse.json({ error: "Demo mode" }, { status: 503 });
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const { table, op, row, id, notify } = p.data;
  try {
    if (table === "settings") { await saveSettings(row ?? {}); return NextResponse.json({ ok: true }); }
    if (op === "delete" && id) { await deleteRow(table as TableKey, id); return NextResponse.json({ ok: true }); }
    if (!row || typeof row.id !== "string") return NextResponse.json({ error: "Missing row" }, { status: 400 });
    // Restricted care guides can only publish after provider review.
    if (table === "careGuides" && row.restricted && !row.providerReviewed) row.published = false;
    await upsertRow(table as TableKey, row as { id: string });
    if (table === "appointments" && notify) {
      const a = row as unknown as Appointment;
      const { data } = await supabaseAdmin().from("customers").select("data").eq("id", a.customerId).maybeSingle();
      const c = data?.data as Customer | undefined;
      const s = await getSettings();
      if (c) await sendMail(c.email, notify as EmailTemplate, { name: c.firstName, ref: a.ref, when: `${fmtDate(a.date)} at ${fmtTime(a.startMin)}`, total: money(a.total), remaining: money(Math.max(0, a.total - a.paid)), address: notify === "confirmation" && s.privateAddress ? s.privateAddress : undefined, manageUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/appointments?ref=${a.ref}&token=${a.manageToken}` });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
