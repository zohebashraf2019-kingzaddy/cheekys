import { NextResponse } from "next/server";
import { supabaseAdmin, supabaseConfigured } from "@/lib/supabase-server";
import { getSettings, listTable } from "@/lib/server/db";
import { ownerEmail, sendMail, sendSms } from "@/lib/server/mail";
import { addDays, fmtDate, fmtTime, laNow, laToUtc } from "@/lib/time";
import type { Appointment, Customer } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Daily reminder job.
 *
 * Vercel Hobby allows ONE cron run per day, so vercel.json calls this at 15:00 UTC
 * (7:00 AM PST / 8:00 AM PDT). On that schedule:
 *   ✓ Day-before reminders (any reminder of 24h or more) — sent for every confirmed appointment tomorrow.
 *   ✓ Follow-up + review request emails — sent the day after a completed appointment.
 *   ✓ Owner's daily schedule email.
 *   ⚠ Same-day reminders (under 24h, e.g. "2 hours before") only go out for appointments that fall
 *     inside the window at the moment the job runs. To send them on time, call this endpoint hourly
 *     from a production scheduler (Vercel Pro cron "0 * * * *", or the included GitHub Actions
 *     workflow, or any free external cron) with header  Authorization: Bearer $CRON_SECRET.
 *
 * Booking confirmation emails do NOT depend on this job — they are sent immediately by
 * /api/bookings and /api/webhooks/stripe. Every send is deduped via reminder_log, so running
 * the job more often (or manually) never double-sends.
 * In demo mode (no Supabase) the job does nothing; demo reminders are previewed in /admin → Email Previews.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ skipped: true, reason: "demo mode" });
  const sb = supabaseAdmin();
  const s = await getSettings();
  const [appts, customers] = await Promise.all([listTable<Appointment>("appointments"), listTable<Customer>("customers")]);
  const now = Date.now();
  const { date: today, minutes } = laNow();
  const tomorrow = addDays(today, 1);
  let sent = 0;
  const once = async (apptId: string, kind: string) => {
    const { error } = await sb.from("reminder_log").insert({ appointment_id: apptId, kind });
    return !error; // primary key (appointment_id, kind) prevents duplicates
  };
  for (const a of appts) {
    const c = customers.find((x) => x.id === a.customerId);
    if (!c) continue;
    const hrs = (laToUtc(a.date, a.startMin).getTime() - now) / 36e5;
    if (a.status === "confirmed" && hrs > 0) {
      for (const h of s.reminders.hoursBefore) {
        // Day-before reminders work on the daily schedule; short ones need an hourly scheduler.
        const due = h >= 24 ? a.date === tomorrow || hrs <= h : hrs <= h;
        if (due && (await once(a.id, `reminder-${h}`))) {
          const when = `${fmtDate(a.date)} at ${fmtTime(a.startMin)}`;
          if (c.emailOptIn !== false) await sendMail(c.email, "reminder", { name: c.firstName, ref: a.ref, when, address: s.privateAddress || undefined });
          if (s.reminders.sms && c.smsConsent) await sendSms(c.phone, `Cheeky's Glam House: reminder of your appointment ${when}. Reply STOP to opt out.`);
          sent++;
        }
      }
    }
    if (a.status === "completed" && hrs < -12 && hrs > -72 && (await once(a.id, "followup"))) {
      await sendMail(c.email, "followup", { name: c.firstName });
      if (s.googleReviewUrl) await sendMail(c.email, "review", { name: c.firstName, manageUrl: s.googleReviewUrl });
      sent++;
    }
  }
  // Owner daily schedule — once per day, any time after 5 AM Pacific (works with the daily cron in PST and PDT).
  if (s.notifications.dailySchedule && minutes >= 5 * 60 && (await once(`daily-${today}`, "daily"))) {
    const list = appts.filter((a) => a.date === today && (a.status === "confirmed" || a.status === "requested")).sort((x, y) => x.startMin - y.startMin);
    const schedule = list.map((a) => `${fmtTime(a.startMin)} — ${customers.find((c) => c.id === a.customerId)?.firstName ?? "Client"}`).join("\n") || "No appointments today.";
    await sendMail(s.notifications.ownerEmail || ownerEmail(), "owner-daily", { schedule });
  }
  return NextResponse.json({ ok: true, sent });
}
