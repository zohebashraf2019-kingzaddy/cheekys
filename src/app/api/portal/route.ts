import { NextResponse } from "next/server";
import { z } from "zod";
import { currentEmail, supabaseAdmin, supabaseConfigured } from "@/lib/supabase-server";
import { appointmentsFor, findCustomerByEmail, getSettings, listTable, signedUrl, upsertRow } from "@/lib/server/db";
import { ownerEmail, sendMail } from "@/lib/server/mail";
import { isSlotFree } from "@/lib/availability";
import { clientIp, rateLimit } from "@/lib/server/ratelimit";
import { fmtDate, fmtTime } from "@/lib/time";
import type { Appointment, Customer } from "@/lib/types";

/** Resolves the caller to exactly one customer: signed-in email, or a ref + secret manage token. */
async function who(req: Request): Promise<Customer | null> {
  const u = new URL(req.url);
  const ref = u.searchParams.get("ref"), token = u.searchParams.get("token");
  if (ref && token) {
    const { data } = await supabaseAdmin().from("appointments").select("customer_id,manage_token").eq("ref", ref).maybeSingle();
    if (data && data.manage_token === token) {
      const { data: c } = await supabaseAdmin().from("customers").select("id,data").eq("id", data.customer_id).maybeSingle();
      return c ? ({ ...(c.data as object), id: c.id } as Customer) : null;
    }
    return null;
  }
  const email = await currentEmail();
  return email ? findCustomerByEmail(email) : null;
}

export async function GET(req: Request) {
  if (!supabaseConfigured()) return NextResponse.json({ error: "Demo mode" }, { status: 503 });
  const c = await who(req);
  if (!c) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const appts = await appointmentsFor(c.id);
  for (const a of appts) {
    a.inspirationImages = await Promise.all((a.inspirationImages ?? []).map(signedUrl));
    a.manageToken = ""; // never echo tokens
  }
  return NextResponse.json({ customer: c, appointments: appts });
}

const Act = z.discriminatedUnion("action", [
  z.object({ action: z.literal("cancel"), id: z.string() }),
  z.object({ action: z.literal("reschedule"), id: z.string(), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), startMin: z.number().int().min(0).max(1440) }),
  z.object({ action: z.literal("profile"), profile: z.object({ firstName: z.string().max(60), lastName: z.string().max(60), phone: z.string().max(30), contactPref: z.enum(["Text", "Call", "Email", "Instagram"]), smsConsent: z.boolean().optional(), emailOptIn: z.boolean().optional() }).passthrough() }),
]);

export async function POST(req: Request) {
  if (!supabaseConfigured()) return NextResponse.json({ error: "Demo mode" }, { status: 503 });
  if (!rateLimit(`portal:${clientIp(req)}`, 20, 60_000)) return NextResponse.json({ error: "Slow down a little." }, { status: 429 });
  const c = await who(req);
  if (!c) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const p = Act.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const settings = await getSettings();

  const d = p.data;
  if (d.action === "profile") {
    const { firstName, lastName, phone, contactPref, smsConsent, emailOptIn } = d.profile;
    await upsertRow("customers", { ...c, firstName, lastName, phone, contactPref, smsConsent, emailOptIn });
    await supabaseAdmin().from("notification_preferences").upsert({ customer_id: c.id, email: emailOptIn ?? true, sms: !!smsConsent });
    return NextResponse.json({ ok: true });
  }

  const mine = await appointmentsFor(c.id);
  const a = mine.find((x) => x.id === d.id);
  if (!a) return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
  if (a.status !== "requested" && a.status !== "confirmed") return NextResponse.json({ error: "This appointment can't be changed online." }, { status: 400 });
  const when = (x: Appointment) => `${fmtDate(x.date)} at ${fmtTime(x.startMin)}`;
  const owner = settings.notifications.ownerEmail || ownerEmail();

  if (d.action === "cancel") {
    const next = { ...a, status: "cancelled" as const };
    await upsertRow("appointments", next);
    await Promise.allSettled([sendMail(c.email, "cancelled", { name: c.firstName, ref: a.ref, when: when(a) }), sendMail(owner, "owner-cancel", { name: `${c.firstName} ${c.lastName}`, ref: a.ref, when: when(a) })]);
    return NextResponse.json({ ok: true });
  }

  const all = await listTable<Appointment>("appointments");
  if (!isSlotFree(d.date, d.startMin, a.durationMin, settings, all, a.id)) return NextResponse.json({ error: "That time is no longer available." }, { status: 409 });
  const next: Appointment = { ...a, date: d.date, startMin: d.startMin, status: settings.requireApproval ? "requested" : a.status, rescheduleCount: (a.rescheduleCount ?? 0) + 1 };
  try { await upsertRow("appointments", next); } catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 409 }); }
  await Promise.allSettled([sendMail(c.email, "rescheduled", { name: c.firstName, ref: a.ref, when: when(next) }), sendMail(owner, "owner-reschedule", { name: `${c.firstName} ${c.lastName}`, ref: a.ref, when: when(next), message: `Previously ${when(a)}. Reschedule #${next.rescheduleCount}.` })]);
  return NextResponse.json({ ok: true });
}
