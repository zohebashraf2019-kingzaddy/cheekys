import { NextResponse } from "next/server";
import { supabaseAdmin, supabaseConfigured } from "@/lib/supabase-server";
import { getSettings, listTable } from "@/lib/server/db";
import { ownerEmail, sendMail, sendSms } from "@/lib/server/mail";
import { fmtDate, fmtTime, laNow, laToUtc } from "@/lib/time";
import type { Appointment, Customer } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Runs hourly (vercel.json). Sends 24h / 2h reminders (configurable), follow-ups the day after,
 * and the owner's daily schedule at ~7am Pacific. Deduped via reminder_log.
 */
export async function GET(req: Request) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ skipped: true });
  const sb = supabaseAdmin();
  const s = await getSettings();
  const [appts, customers] = await Promise.all([listTable<Appointment>("appointments"), listTable<Customer>("customers")]);
  const now = Date.now();
  let sent = 0;
  const once = async (apptId: string, kind: string) => {
    const { error } = await sb.from("reminder_log").insert({ appointment_id: apptId, kind });
    return !error; // unique (appointment_id, kind)
  };
  for (const a of appts) {
    const c = customers.find((x) => x.id === a.customerId);
    if (!c) continue;
    const start = laToUtc(a.date, a.startMin).getTime();
    const hrs = (start - now) / 36e5;
    if (a.status === "confirmed") {
      for (const h of s.reminders.hoursBefore) {
        if (hrs <= h && hrs > h - 1 && (await once(a.id, `reminder-${h}`))) {
          const when = `${fmtDate(a.date)} at ${fmtTime(a.startMin)}`;
          if (c.emailOptIn !== false) await sendMail(c.email, "reminder", { name: c.firstName, ref: a.ref, when, address: s.privateAddress || undefined });
          if (s.reminders.sms && c.smsConsent) await sendSms(c.phone, `Cheeky's Glam House: reminder of your appointment ${when}. Reply STOP to opt out.`);
          sent++;
        }
      }
    }
    if (a.status === "completed" && hrs < -20 && hrs > -48 && (await once(a.id, "followup"))) {
      await sendMail(c.email, "followup", { name: c.firstName });
      if (s.googleReviewUrl) await sendMail(c.email, "review", { name: c.firstName, manageUrl: s.googleReviewUrl });
      sent++;
    }
  }
  const { date, minutes } = laNow();
  if (s.notifications.dailySchedule && minutes >= 7 * 60 && minutes < 8 * 60 && (await once(`daily-${date}`, "daily"))) {
    const today = appts.filter((a) => a.date === date && (a.status === "confirmed" || a.status === "requested")).sort((x, y) => x.startMin - y.startMin);
    const schedule = today.map((a) => `${fmtTime(a.startMin)} — ${customers.find((c) => c.id === a.customerId)?.firstName ?? "Client"}`).join("\n") || "No appointments today.";
    await sendMail(s.notifications.ownerEmail || ownerEmail(), "owner-daily", { schedule });
  }
  return NextResponse.json({ ok: true, sent });
}
