import { NextResponse } from "next/server";
import { z } from "zod";
import Stripe from "stripe";
import { supabaseConfigured } from "@/lib/supabase-server";
import { findCustomerByEmail, getSettings, listTable, loadContent, storeDataUrl, upsertRow } from "@/lib/server/db";
import { sendMail, ownerEmail } from "@/lib/server/mail";
import { clientIp, rateLimit } from "@/lib/server/ratelimit";
import { isSlotFree } from "@/lib/availability";
import { quote } from "@/lib/pricing";
import { makeId, makeRef } from "@/lib/seed";
import { fmtDate, fmtTime, money } from "@/lib/time";
import type { Appointment, Customer } from "@/lib/types";

const Body = z.object({
  customer: z.object({
    firstName: z.string().trim().min(1).max(60), lastName: z.string().trim().min(1).max(60), email: z.string().trim().email().max(200),
    phone: z.string().trim().min(10).max(30), contactPref: z.enum(["Text", "Call", "Email", "Instagram"]), isNew: z.boolean(),
    heardFrom: z.string().max(80).optional(), smsConsent: z.boolean().optional(), emailOptIn: z.boolean().optional(),
  }),
  appointment: z.object({
    serviceIds: z.array(z.string().max(60)).min(1).max(6),
    addOns: z.array(z.object({ id: z.string().max(60), qty: z.number().int().min(1).max(10) })).max(15),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), startMin: z.number().int().min(0).max(1440),
    promoCode: z.string().max(30).optional(), requests: z.string().max(2000).optional(), gratuity: z.number().min(0).max(500).optional(),
    design: z.any().optional(), inspirationImages: z.array(z.string().max(3_000_000)).max(4).optional(), galleryRef: z.string().max(60).optional(),
    dueNow: z.number().min(0),
  }),
});

export async function POST(req: Request) {
  if (!supabaseConfigured()) return NextResponse.json({ error: "Booking is in demo mode." }, { status: 503 });
  if (!rateLimit(`book:${clientIp(req)}`, 5, 60_000)) return NextResponse.json({ error: "Too many attempts — please wait a minute." }, { status: 429 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please check your details and try again." }, { status: 400 });
  const { customer: ci, appointment: ai } = parsed.data;

  const content = await loadContent();
  const settings = await getSettings();
  const services = content.services!.filter((s) => s.enabled);
  if (!ai.serviceIds.every((id) => services.some((s) => s.id === id))) return NextResponse.json({ error: "A selected service is unavailable." }, { status: 400 });

  // Recompute price server-side — never trust client totals.
  const payChoice = ai.dueNow === 0 ? "at-appointment" : undefined;
  let q = quote({ serviceIds: ai.serviceIds, addOns: ai.addOns, promoCode: ai.promoCode, gratuity: ai.gratuity, isNewCustomer: ci.isNew, payChoice }, services, content.addOns!, settings, content.promotions ?? []);
  if (ai.dueNow > 0 && Math.abs(ai.dueNow - q.total) < 0.01) q = quote({ serviceIds: ai.serviceIds, addOns: ai.addOns, promoCode: ai.promoCode, gratuity: ai.gratuity, isNewCustomer: ci.isNew, payChoice: "full" }, services, content.addOns!, settings, content.promotions ?? []);

  // Server-side availability check (DB exclusion constraint is the final guard).
  const existing = await listTable<Appointment>("appointments");
  if (!isSlotFree(ai.date, ai.startMin, q.durationMin, settings, existing)) return NextResponse.json({ error: "Sorry — that time was just taken. Please choose another." }, { status: 409 });

  const prev = await findCustomerByEmail(ci.email);
  const customer: Customer = prev ? { ...prev, ...ci, isNew: false } : { ...ci, id: crypto.randomUUID(), createdAt: new Date().toISOString(), demo: false };
  await upsertRow("customers", customer);

  const images = (await Promise.all((ai.inspirationImages ?? []).map((d) => storeDataUrl(d, `inspiration/${customer.id}`)))).filter(Boolean) as string[];
  const design = ai.design ? { ...ai.design, inspiration: undefined } : undefined;

  const appt: Appointment = {
    id: crypto.randomUUID(), ref: makeRef(), customerId: customer.id, serviceIds: ai.serviceIds, addOns: ai.addOns, date: ai.date, startMin: ai.startMin,
    durationMin: q.durationMin, status: q.dueNow > 0 ? "requested" : settings.requireApproval ? "requested" : "confirmed", payStatus: "unpaid",
    subtotal: q.subtotal, discount: q.discount, tax: q.tax, gratuity: q.gratuity, total: q.total, paid: 0, quoteRequired: q.quoteRequired,
    promoCode: q.promo?.code, requests: ai.requests, design, inspirationImages: images, galleryRef: ai.galleryRef, source: "online",
    createdAt: new Date().toISOString(), manageToken: makeId() + makeId() + makeId(), demo: false,
  };
  try { await upsertRow("appointments", appt); } catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 409 }); }

  const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const manageUrl = `${site}/appointments?ref=${appt.ref}&token=${appt.manageToken}`;

  // Payment: Stripe hosted Checkout (cards, Apple Pay, Google Pay). Card data never touches this server.
  if (q.dueNow > 0 && process.env.STRIPE_SECRET_KEY) {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: customer.email,
      line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: Math.round(q.dueNow * 100), product_data: { name: q.dueNow < q.total ? "Appointment deposit — Cheeky's Glam House" : "Appointment — Cheeky's Glam House", description: `${fmtDate(appt.date)} at ${fmtTime(appt.startMin)} · Ref ${appt.ref}` } } }],
      metadata: { appointmentId: appt.id, ref: appt.ref },
      success_url: `${manageUrl}&paid=1`,
      cancel_url: `${site}/book?cancelled=1`,
    }, { idempotencyKey: `checkout-${appt.id}` });
    return NextResponse.json({ appointment: appt, customer, checkoutUrl: session.url });
  }

  const names = ai.serviceIds.map((id) => services.find((s) => s.id === id)?.name).join(", ");
  const data = { name: customer.firstName, ref: appt.ref, services: names, when: `${fmtDate(appt.date)} at ${fmtTime(appt.startMin)}`, total: money(appt.total), paid: money(0), remaining: money(appt.total), manageUrl };
  await Promise.allSettled([
    sendMail(customer.email, "confirmation", data),
    sendMail(settings.notifications.ownerEmail || ownerEmail(), "owner-new", data),
    images.length ? sendMail(settings.notifications.ownerEmail || ownerEmail(), "owner-photo", data) : Promise.resolve(),
  ]);
  return NextResponse.json({ appointment: appt, customer });
}
