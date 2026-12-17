import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseConfigured } from "@/lib/supabase-server";
import { getSettings, storeDataUrl, upsertRow } from "@/lib/server/db";
import { ownerEmail, sendMail } from "@/lib/server/mail";
import { clientIp, rateLimit } from "@/lib/server/ratelimit";

const Body = z.object({
  name: z.string().trim().min(1).max(100), email: z.string().trim().email().max(200), phone: z.string().max(30).optional(),
  service: z.string().max(100).optional(), preferredDate: z.string().max(20).optional(), contactPref: z.string().max(20).optional(),
  message: z.string().trim().min(1).max(3000), photo: z.string().max(3_000_000).optional(),
});

export async function POST(req: Request) {
  if (!supabaseConfigured()) return NextResponse.json({ error: "Demo mode" }, { status: 503 });
  if (!rateLimit(`contact:${clientIp(req)}`, 4, 60_000)) return NextResponse.json({ error: "Too many messages — please wait a minute." }, { status: 429 });
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Please add your name, a valid email and a message." }, { status: 400 });
  const photo = p.data.photo ? (await storeDataUrl(p.data.photo, "inquiries")) ?? undefined : undefined;
  const inq = { ...p.data, photo, id: crypto.randomUUID(), createdAt: new Date().toISOString(), handled: false };
  await upsertRow("inquiries", inq);
  const s = await getSettings();
  await sendMail(s.notifications.ownerEmail || ownerEmail(), "owner-inquiry", { name: inq.name, message: `${inq.message}\n\nReply to: ${inq.email}${inq.phone ? ` · ${inq.phone}` : ""}` });
  return NextResponse.json({ ok: true });
}
