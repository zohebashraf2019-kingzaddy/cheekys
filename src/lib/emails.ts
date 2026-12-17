/** Branded email templates — used for Resend in production and for previews in demo mode. */
import { business } from "@/config/business";

export type EmailTemplate =
  | "confirmation" | "receipt" | "reminder" | "rescheduled" | "cancelled" | "followup" | "review" | "rebook"
  | "owner-new" | "owner-cancel" | "owner-reschedule" | "owner-deposit" | "owner-inquiry" | "owner-photo" | "owner-daily";

export type EmailData = {
  name?: string;
  ref?: string;
  services?: string;
  when?: string;
  total?: string;
  paid?: string;
  remaining?: string;
  manageUrl?: string;
  message?: string;
  schedule?: string;
  address?: string;
};

const subjects: Record<EmailTemplate, (d: EmailData) => string> = {
  confirmation: (d) => `You're all booked, gorgeous! ✨ ${d.when ?? ""}`,
  receipt: (d) => `Your Cheeky's Glam House receipt ${d.ref ?? ""}`,
  reminder: (d) => `Reminder: your glam appointment ${d.when ?? ""}`,
  rescheduled: (d) => `Your appointment has moved to ${d.when ?? ""}`,
  cancelled: () => `Your appointment has been cancelled`,
  followup: () => `How are your nails feeling?`,
  review: () => `Would you share your experience?`,
  rebook: () => `Ready for your next set? 💅`,
  "owner-new": (d) => `New appointment request — ${d.name ?? ""}`,
  "owner-cancel": (d) => `Cancellation — ${d.name ?? ""}`,
  "owner-reschedule": (d) => `Rescheduled — ${d.name ?? ""}`,
  "owner-deposit": (d) => `Deposit received — ${d.name ?? ""}`,
  "owner-inquiry": (d) => `New inquiry from ${d.name ?? ""}`,
  "owner-photo": (d) => `New inspiration photo from ${d.name ?? ""}`,
  "owner-daily": () => `Today's schedule`,
};

const intros: Record<EmailTemplate, (d: EmailData) => string> = {
  confirmation: (d) => `Hi ${d.name ?? "gorgeous"}, thank you for booking with Cheeky's Glam House! Here are your appointment details.`,
  receipt: (d) => `Hi ${d.name ?? ""}, thank you — here is your payment receipt.`,
  reminder: (d) => `Hi ${d.name ?? ""}, just a friendly reminder about your upcoming appointment with Cindi.`,
  rescheduled: (d) => `Hi ${d.name ?? ""}, your appointment has been moved. Your updated details are below.`,
  cancelled: (d) => `Hi ${d.name ?? ""}, your appointment has been cancelled. We'd love to see you another time.`,
  followup: (d) => `Hi ${d.name ?? ""}, thank you for visiting Cheeky's Glam House! I hope you're loving your nails.`,
  review: (d) => `Hi ${d.name ?? ""}, if you enjoyed your visit, a quick review would mean the world to my small business.`,
  rebook: (d) => `Hi ${d.name ?? ""}, it's about time for a refresh! Book your next appointment whenever you're ready.`,
  "owner-new": () => `You have a new appointment request.`,
  "owner-cancel": () => `A client cancelled their appointment.`,
  "owner-reschedule": () => `A client rescheduled their appointment.`,
  "owner-deposit": () => `A deposit payment was received.`,
  "owner-inquiry": () => `You have a new message from the website.`,
  "owner-photo": () => `A client uploaded a new inspiration photo.`,
  "owner-daily": () => `Here's your schedule for today.`,
};

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function renderEmail(t: EmailTemplate, d: EmailData, siteUrl = business.siteUrl) {
  const subject = subjects[t](d);
  const rows: [string, string | undefined][] = [
    ["Reference", d.ref], ["Services", d.services], ["When", d.when], ["Location", d.address],
    ["Total", d.total], ["Paid", d.paid], ["Remaining balance", d.remaining], ["Message", d.message], ["Schedule", d.schedule],
  ];
  const rowsHtml = rows.filter(([, v]) => v).map(([k, v]) =>
    `<tr><td style="padding:8px 0;color:#9a7f86;font-size:13px;width:140px;vertical-align:top">${k}</td><td style="padding:8px 0;color:#151017;font-size:14px;white-space:pre-line">${esc(v!)}</td></tr>`).join("");
  const cta = d.manageUrl ? `<a href="${d.manageUrl}" style="display:inline-block;background:#FF2585;color:#fff;text-decoration:none;padding:12px 26px;border-radius:999px;font-weight:600;font-size:14px">Manage My Appointment</a>` : "";
  const html = `<!doctype html><html><body style="margin:0;background:#FFF8FB;font-family:Poppins,Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 12px">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:20px;overflow:hidden;border:1px solid #FFD6E7">
<tr><td style="background:#0B080D;padding:28px;text-align:center">
<img src="${siteUrl}/images/wordmark-email.png" width="180" alt="Cheeky's Glam House"/>
<div style="color:#E6C29A;font-size:11px;letter-spacing:4px;margin-top:4px">NAILS · BEAUTY · CONFIDENCE</div></td></tr>
<tr><td style="padding:30px 32px">
<h1 style="font-family:Georgia,serif;font-weight:500;color:#151017;font-size:24px;margin:0 0 12px">${esc(subject)}</h1>
<p style="color:#4b3a40;font-size:15px;line-height:1.6;margin:0 0 18px">${esc(intros[t](d))}</p>
<table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #FFD6E7;margin-bottom:22px">${rowsHtml}</table>
${cta}
<p style="color:#9a7f86;font-size:13px;line-height:1.6;margin:26px 0 0">Questions? Message Cindi on Instagram <a style="color:#FF2585" href="${business.instagram.dm}">${business.instagram.handle}</a>.</p>
</td></tr>
<tr><td style="background:#151017;color:#D9A08B;text-align:center;padding:16px;font-size:11px;letter-spacing:2px">CONFIDENCE IS YOUR BEST ACCESSORY · SPANISH SPRINGS, NV</td></tr>
</table></td></tr></table></body></html>`;
  const text = `${subject}\n\n${intros[t](d)}\n\n${rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}${d.manageUrl ? `\n\nManage: ${d.manageUrl}` : ""}`;
  return { subject, html, text };
}
