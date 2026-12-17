"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Settings } from "@/lib/types";
import { Field, Panel, useSaved } from "../kit";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function SettingsPanel() {
  const { state, updateSettings, demo, resetDemo } = useStore();
  const [s, setS] = useState<Settings>(state.settings);
  const [holiday, setHoliday] = useState({ date: "", reason: "" });
  const { flash, node } = useSaved();
  const save = async () => { await updateSettings({ ...s, hoursAreDemo: false }); flash(); };
  const n = (v: string) => Number(v) || 0;

  return (
    <div className="space-y-5 pb-24">
      <Panel title="Working hours & breaks">
        {state.settings.hoursAreDemo && <p className="mb-4 rounded-xl bg-champagne/20 p-3 text-xs text-[#7a5530]">These are demo hours — set Cindi&apos;s real schedule and press Save.</p>}
        <div className="space-y-2">
          {DAYS.map((d, i) => {
            const h = s.hours[i];
            const set = (p: Partial<typeof h>) => setS({ ...s, hours: { ...s.hours, [i]: { ...h, ...p } } });
            return (
              <div key={d} className="grid items-center gap-2 rounded-xl p-2 ring-1 ring-blush sm:grid-cols-[120px_80px_1fr_1fr_1fr_1fr]">
                <span className="text-sm font-medium">{d}</span>
                <label className="flex items-center gap-1 text-xs"><input type="checkbox" className="accent-[#FF2585]" checked={h.open} onChange={(e) => set({ open: e.target.checked })} /> Open</label>
                <input type="time" className="input py-2" disabled={!h.open} value={h.start} onChange={(e) => set({ start: e.target.value })} aria-label={`${d} open`} />
                <input type="time" className="input py-2" disabled={!h.open} value={h.end} onChange={(e) => set({ end: e.target.value })} aria-label={`${d} close`} />
                <input type="time" className="input py-2" disabled={!h.open} value={h.breakStart ?? ""} onChange={(e) => set({ breakStart: e.target.value || undefined })} aria-label={`${d} break start`} title="Break start" />
                <input type="time" className="input py-2" disabled={!h.open} value={h.breakEnd ?? ""} onChange={(e) => set({ breakEnd: e.target.value || undefined })} aria-label={`${d} break end`} title="Break end" />
              </div>
            );
          })}
          <p className="text-[11px] text-luxe/45">Columns: open · close · break start · break end (all Pacific time).</p>
        </div>
      </Panel>

      <Panel title="Booking rules">
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Field label="Buffer between (min)"><input type="number" min={0} step={5} className="input" value={s.bufferMin} onChange={(e) => setS({ ...s, bufferMin: n(e.target.value) })} /></Field>
          <Field label="Time slot step (min)"><input type="number" min={15} step={15} className="input" value={s.slotIntervalMin} onChange={(e) => setS({ ...s, slotIntervalMin: n(e.target.value) || 30 })} /></Field>
          <Field label="Minimum notice (hrs)"><input type="number" min={0} className="input" value={s.minNoticeHours} onChange={(e) => setS({ ...s, minNoticeHours: n(e.target.value) })} /></Field>
          <Field label="Book up to (days)"><input type="number" min={1} className="input" value={s.maxAdvanceDays} onChange={(e) => setS({ ...s, maxAdvanceDays: n(e.target.value) || 30 })} /></Field>
          <Field label="Max per day"><input type="number" min={1} className="input" value={s.maxPerDay} onChange={(e) => setS({ ...s, maxPerDay: n(e.target.value) || 1 })} /></Field>
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[#FF2585]" checked={s.requireApproval} onChange={(e) => setS({ ...s, requireApproval: e.target.checked })} /> New online bookings need my approval</label>
      </Panel>

      <Panel title="Holidays & blocked dates">
        <div className="flex flex-wrap gap-2">
          <input type="date" className="input w-auto" value={holiday.date} onChange={(e) => setHoliday({ ...holiday, date: e.target.value })} aria-label="Date" />
          <input className="input w-auto flex-1" placeholder="Reason (private)" value={holiday.reason} onChange={(e) => setHoliday({ ...holiday, reason: e.target.value })} />
          <button onClick={() => { if (holiday.date) { setS({ ...s, blockedDates: [...s.blockedDates.filter((b) => b.date !== holiday.date), { date: holiday.date, reason: holiday.reason || "Closed" }].sort((a, b) => a.date.localeCompare(b.date)) }); setHoliday({ date: "", reason: "" }); } }} className="btn-ghost-dark btn-sm">Add</button>
        </div>
        <ul className="mt-3 space-y-1 text-sm">{s.blockedDates.map((b) => <li key={b.date} className="flex items-center gap-3">{b.date} — {b.reason}<button onClick={() => setS({ ...s, blockedDates: s.blockedDates.filter((x) => x.date !== b.date) })} aria-label="Remove"><Trash2 className="h-4 w-4 text-luxe/40" /></button></li>)}</ul>
      </Panel>

      <Panel title="Deposits, taxes & payments">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Deposit type"><select className="input" value={s.deposit.type} onChange={(e) => setS({ ...s, deposit: { ...s.deposit, type: e.target.value as Settings["deposit"]["type"] } })}><option value="none">None</option><option value="fixed">Fixed $</option><option value="percent">Percent</option></select></Field>
          <Field label="Deposit value"><input type="number" min={0} className="input" value={s.deposit.value} onChange={(e) => setS({ ...s, deposit: { ...s.deposit, value: n(e.target.value) } })} /></Field>
          <Field label="Sales tax % (only if required)"><input type="number" min={0} step={0.01} className="input" value={s.taxRate} onChange={(e) => setS({ ...s, taxRate: n(e.target.value) })} /></Field>
        </div>
        <div className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
          {([["deposit", "Pay deposit online"], ["full", "Pay in full online"], ["atAppointment", "Pay at appointment"], ["gratuity", "Optional gratuity"], ["promoCodes", "Promo codes"], ["applePay", "Apple Pay"], ["googlePay", "Google Pay"]] as const).map(([k, l]) => (
            <label key={k} className="flex items-center gap-2"><input type="checkbox" className="accent-[#FF2585]" checked={s.payments[k]} onChange={(e) => setS({ ...s, payments: { ...s.payments, [k]: e.target.checked } })} /> {l}</label>
          ))}
        </div>
      </Panel>

      <Panel title="Contact & location">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Phone (display)"><input className="input" value={s.phoneDisplay} onChange={(e) => setS({ ...s, phoneDisplay: e.target.value })} /></Field>
          <Field label="Phone (tel link, +1…)"><input className="input" value={s.phoneTel} onChange={(e) => setS({ ...s, phoneTel: e.target.value })} /></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[#FF2585]" checked={s.phoneConfirmed} onChange={(e) => setS({ ...s, phoneConfirmed: e.target.checked })} /> Phone number confirmed by Cindi</label>
          <Field label="Private studio address (only sent with confirmed appointments)" className="sm:col-span-2"><input className="input" placeholder="Spanish Springs, NV — exact address" value={s.privateAddress} onChange={(e) => setS({ ...s, privateAddress: e.target.value })} /></Field>
          <Field label="GlossGenius link (optional, during transition)" className="sm:col-span-2"><input className="input" placeholder="https://…glossgenius.com" value={s.glossGeniusUrl} onChange={(e) => setS({ ...s, glossGeniusUrl: e.target.value })} /></Field>
        </div>
      </Panel>

      <Panel title="Notifications">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Owner notification email"><input type="email" className="input" value={s.notifications.ownerEmail} onChange={(e) => setS({ ...s, notifications: { ...s.notifications, ownerEmail: e.target.value } })} /></Field>
          <Field label="Reminder timing (hours before, comma-separated)"><input className="input" value={s.reminders.hoursBefore.join(", ")} onChange={(e) => setS({ ...s, reminders: { ...s.reminders, hoursBefore: e.target.value.split(",").map((x) => Number(x.trim())).filter((x) => x > 0) } })} /></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[#FF2585]" checked={s.notifications.dailySchedule} onChange={(e) => setS({ ...s, notifications: { ...s.notifications, dailySchedule: e.target.checked } })} /> Email me my daily schedule each morning</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[#FF2585]" checked={s.reminders.sms} onChange={(e) => setS({ ...s, reminders: { ...s.reminders, sms: e.target.checked } })} /> SMS reminders via Twilio (opted-in clients only)</label>
        </div>
      </Panel>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-end gap-3 border-t border-blush bg-white/95 px-6 py-3 backdrop-blur lg:pl-72">
        {node}
        {demo && <button onClick={() => { if (confirm("Reset all demo data back to the original sample?")) { resetDemo(); location.reload(); } }} className="btn-ghost-dark btn-sm">Reset demo data</button>}
        <button onClick={save} className="btn-hot">Save Settings</button>
      </div>
    </div>
  );
}
