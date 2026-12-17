"use client";

import Image from "next/image";
import { useState } from "react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import { renderEmail, type EmailTemplate } from "@/lib/emails";
import { Panel } from "../kit";

export function InboxPanel() {
  const { state, upsert } = useStore();
  return (
    <Panel title="Contact inquiries">
      {state.inquiries.length === 0 && <p className="text-sm text-luxe/50">No messages yet.</p>}
      <ul className="divide-y divide-blush">
        {state.inquiries.map((i) => (
          <li key={i.id} className={clsx("py-4 text-sm", i.handled && "opacity-50")}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p><strong>{i.name}</strong> · {i.email}{i.phone && ` · ${i.phone}`}</p>
              <span className="text-xs text-luxe/50">{new Date(i.createdAt).toLocaleString("en-US", { timeZone: "America/Los_Angeles" })}</span>
            </div>
            <p className="text-xs text-luxe/55">{[i.service, i.preferredDate && `prefers ${i.preferredDate}`, i.contactPref && `contact via ${i.contactPref}`].filter(Boolean).join(" · ")}</p>
            <p className="mt-2 whitespace-pre-line">{i.message}</p>
            {i.photo && <Image src={i.photo} alt="Inquiry inspiration" width={96} height={96} unoptimized className="mt-2 h-24 w-24 rounded-xl object-cover" />}
            <div className="mt-2 flex gap-3 text-xs">
              <a href={`mailto:${i.email}`} className="font-semibold text-hot">Reply by email</a>
              <button onClick={() => upsert("inquiries", { ...i, handled: !i.handled })} className="text-luxe/60">{i.handled ? "Mark unread" : "Mark handled"}</button>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

const ALL: EmailTemplate[] = ["confirmation", "receipt", "reminder", "rescheduled", "cancelled", "followup", "review", "rebook", "owner-new", "owner-cancel", "owner-reschedule", "owner-deposit", "owner-inquiry", "owner-photo", "owner-daily"];

export function EmailsPanel() {
  const { state, demo } = useStore();
  const [sel, setSel] = useState<string>("tpl:confirmation");
  const sent = state.emails.find((e) => `log:${e.id}` === sel);
  const tpl = sel.startsWith("tpl:") ? renderEmail(sel.slice(4) as EmailTemplate, { name: "Alyssa", ref: "CGH-DEMO1", services: "Gel Manicure, Nail Art × 2", when: "Friday, December 18 at 10:30 AM", total: "$45", paid: "$25", remaining: "$20", manageUrl: "#", message: "Sample message", schedule: "10:30 AM Alyssa — Gel Manicure\n2:00 PM Daniela — Hard Gel Full Set" }, typeof window !== "undefined" ? location.origin : undefined) : null;
  const html = sent?.body ?? tpl?.html ?? "";
  return (
    <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
      <Panel>
        <p className="label">{demo ? "Simulated emails sent" : "Recently sent"}</p>
        <ul className="mb-5 max-h-64 space-y-1 overflow-y-auto text-xs">
          {state.emails.length === 0 && <li className="text-luxe/50">Make a demo booking to see emails here.</li>}
          {state.emails.map((e) => <li key={e.id}><button onClick={() => setSel(`log:${e.id}`)} className={clsx("w-full rounded-lg px-2 py-1.5 text-left", sel === `log:${e.id}` ? "bg-hot text-white" : "hover:bg-blush/40")}>{e.subject}<br /><span className="opacity-70">to {e.to}</span></button></li>)}
        </ul>
        <p className="label">Templates</p>
        <ul className="space-y-1 text-xs">
          {ALL.map((t) => <li key={t}><button onClick={() => setSel(`tpl:${t}`)} className={clsx("w-full rounded-lg px-2 py-1.5 text-left capitalize", sel === `tpl:${t}` ? "bg-hot text-white" : "hover:bg-blush/40")}>{t.replace("owner-", "Owner · ").replace("-", " ")}</button></li>)}
        </ul>
      </Panel>
      <Panel title="Preview">
        <p className="mb-3 text-xs text-luxe/50">Reminders send automatically {state.settings.reminders.hoursBefore.join(" & ")} hours before each appointment in production (Resend{state.settings.reminders.sms ? " + Twilio SMS for opted-in clients" : ""}).</p>
        <iframe title="Email preview" srcDoc={html} className="h-[640px] w-full rounded-xl ring-1 ring-blush" sandbox="" />
      </Panel>
    </div>
  );
}
