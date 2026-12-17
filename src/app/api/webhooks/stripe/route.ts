import { NextResponse } from "next/server";
import Stripe from "stripe";
import { supabaseAdmin } from "@/lib/supabase-server";
import { getSettings, upsertRow } from "@/lib/server/db";
import { sendMail, ownerEmail } from "@/lib/server/mail";
import { fmtDate, fmtTime, money } from "@/lib/time";
import type { Appointment, Customer } from "@/lib/types";

/** Verified Stripe webhook — the only place payments are marked as received. Idempotent per session. */
export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY, secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key || !secret) return NextResponse.json({ error: "Not configured" }, { status: 503 });
  const stripe = new Stripe(key);
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }
  if (event.type !== "checkout.session.completed") return NextResponse.json({ received: true });

  const session = event.data.object as Stripe.Checkout.Session;
  const apptId = session.metadata?.appointmentId;
  if (!apptId || session.payment_status !== "paid") return NextResponse.json({ received: true });
  const sb = supabaseAdmin();

  // Idempotency: unique stripe_session_id
  const amount = (session.amount_total ?? 0) / 100;
  const { error: dupe } = await sb.from("payments").insert({ id: crypto.randomUUID(), appointment_id: apptId, stripe_session_id: session.id, amount, status: "paid" });
  if (dupe) return NextResponse.json({ received: true, duplicate: true });

  const { data: row } = await sb.from("appointments").select("id,data").eq("id", apptId).maybeSingle();
  if (!row) return NextResponse.json({ received: true });
  const a = { ...(row.data as Appointment), id: row.id };
  const settings = await getSettings();
  const paid = Math.round((a.paid + amount) * 100) / 100;
  const next: Appointment = { ...a, paid, payStatus: paid >= a.total ? "paid" : "deposit-paid", status: settings.requireApproval ? "requested" : "confirmed" };
  await upsertRow("appointments", next);

  const { data: c } = await sb.from("customers").select("data").eq("id", a.customerId).maybeSingle();
  const cust = c?.data as Customer | undefined;
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  const d = { name: cust?.firstName, ref: a.ref, when: `${fmtDate(a.date)} at ${fmtTime(a.startMin)}`, total: money(a.total), paid: money(paid), remaining: money(Math.max(0, a.total - paid)), manageUrl: `${site}/appointments?ref=${a.ref}&token=${a.manageToken}` };
  await Promise.allSettled([
    cust && sendMail(cust.email, "confirmation", d),
    cust && sendMail(cust.email, "receipt", d),
    sendMail(settings.notifications.ownerEmail || ownerEmail(), "owner-new", { ...d, name: cust ? `${cust.firstName} ${cust.lastName}` : "" }),
    sendMail(settings.notifications.ownerEmail || ownerEmail(), "owner-deposit", { ...d, name: cust ? `${cust.firstName} ${cust.lastName}` : "" }),
  ]);
  return NextResponse.json({ received: true });
}
