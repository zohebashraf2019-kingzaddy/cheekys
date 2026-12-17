import { NextResponse } from "next/server";
import { supabaseAdmin, supabaseConfigured } from "@/lib/supabase-server";
import { loadContent } from "@/lib/server/db";
import { addDays, laNow } from "@/lib/time";
import type { Appointment } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Public catalog + anonymized busy blocks for the booking calendar. No customer data. */
export async function GET() {
  if (!supabaseConfigured()) return NextResponse.json({ error: "Not configured" }, { status: 503 });
  const c = await loadContent();
  const s = c.settings!;
  const today = laNow().date;
  const { data } = await supabaseAdmin().from("appointments").select("id,date,start_min,duration_min,status")
    .gte("date", today).lte("date", addDays(today, s.maxAdvanceDays)).in("status", ["requested", "confirmed"]);
  const busy = (data ?? []).map((r, i) => ({ id: `busy-${i}`, ref: "", customerId: "", serviceIds: [], addOns: [], date: r.date, startMin: r.start_min, durationMin: r.duration_min, status: r.status } as unknown as Appointment));
  const { privateAddress: _a, notifications: _n, ...publicSettings } = s;
  return NextResponse.json({
    services: c.services, addOns: c.addOns,
    promotions: (c.promotions ?? []).filter((p) => p.active),
    gallery: (c.gallery ?? []).filter((g) => g.published),
    reviews: (c.reviews ?? []).filter((r) => r.approved && !r.demo),
    policies: c.policies, banners: c.banners,
    careGuides: (c.careGuides ?? []).filter((g) => g.published && (!g.restricted || g.providerReviewed)),
    settings: { ...publicSettings, privateAddress: "", notifications: { ownerEmail: "", dailySchedule: false } },
    appointments: busy, customers: [],
  }, { headers: { "cache-control": "no-store" } });
}
