import { NextResponse } from "next/server";
import { requireAdmin, supabaseConfigured } from "@/lib/supabase-server";
import { listTable, loadContent, signedUrl } from "@/lib/server/db";
import type { Appointment, Customer, Inquiry } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!supabaseConfigured()) return NextResponse.json({ error: "Demo mode" }, { status: 503 });
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [content, appointments, customers, inquiries] = await Promise.all([loadContent(), listTable<Appointment>("appointments"), listTable<Customer>("customers"), listTable<Inquiry>("inquiries")]);
  for (const a of appointments) a.inspirationImages = await Promise.all((a.inspirationImages ?? []).map(signedUrl));
  for (const i of inquiries) if (i.photo) i.photo = await signedUrl(i.photo);
  return NextResponse.json({ ...content, appointments, customers, inquiries: inquiries.reverse() }, { headers: { "cache-control": "no-store" } });
}
