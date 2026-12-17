import "server-only";
import { Resend } from "resend";
import { renderEmail, type EmailData, type EmailTemplate } from "@/lib/emails";
import { supabaseAdmin } from "@/lib/supabase-server";

/** Sends a branded email through Resend. Silently no-ops if not configured. */
export async function sendMail(to: string, template: EmailTemplate, data: EmailData) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from || !to) return { skipped: true };
  const { subject, html, text } = renderEmail(template, data, process.env.NEXT_PUBLIC_SITE_URL);
  const r = await new Resend(key).emails.send({ from, to, subject, html, text, replyTo: process.env.OWNER_EMAIL || undefined });
  try { await supabaseAdmin().from("email_log").insert({ to_email: to, template, subject, provider_id: r.data?.id ?? null }); } catch {}
  return r;
}

export async function sendSms(to: string, body: string) {
  const sid = process.env.TWILIO_ACCOUNT_SID, tok = process.env.TWILIO_AUTH_TOKEN, from = process.env.TWILIO_FROM_NUMBER;
  if (!sid || !tok || !from || !to) return { skipped: true };
  const digits = to.replace(/\D/g, "");
  const e164 = digits.length === 10 ? `+1${digits}` : `+${digits}`;
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: { Authorization: "Basic " + Buffer.from(`${sid}:${tok}`).toString("base64"), "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ To: e164, From: from, Body: body }),
  });
  return { ok: r.ok };
}

export const ownerEmail = () => process.env.OWNER_EMAIL || "";
