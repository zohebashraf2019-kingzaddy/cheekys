"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import clsx from "clsx";
import { Ban, Bell, Check, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { apptSummary, useStore } from "@/lib/store";
import { makeId, makeRef } from "@/lib/seed";
import { quote } from "@/lib/pricing";
import { isSlotFree } from "@/lib/availability";
import { addDays, fmtDate, fmtTime, laNow, money, toMin, weekday } from "@/lib/time";
import type { Appointment } from "@/lib/types";
import { Field, Panel, STATUS_STYLE, StatusPill, customerName } from "../kit";

type View = "day" | "week" | "month" | "list";

export function AppointmentsPanel() {
  const { state } = useStore();
  const [view, setView] = useState<View>("week");
  const [cursor, setCursor] = useState(laNow().date);
  const [sel, setSel] = useState<Appointment | null>(null);
  const [adding, setAdding] = useState<"appt" | "block" | null>(null);
  const [filter, setFilter] = useState<"all" | Appointment["status"]>("all");
  const appts = state.appointments;

  const weekStart = addDays(cursor, -weekday(cursor));
  const days = view === "day" ? [cursor] : Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const step = (n: number) => setCursor(view === "day" ? addDays(cursor, n) : view === "week" ? addDays(cursor, 7 * n) : (() => { const [y, m] = cursor.split("-").map(Number); const d = new Date(Date.UTC(y, m - 1 + n, 1)); return d.toISOString().slice(0, 10); })());
  const title = view === "month" || view === "list" ? fmtDate(cursor, { month: "long", year: "numeric" }) : view === "day" ? fmtDate(cursor) : `${fmtDate(days[0], { month: "short", day: "numeric" })} – ${fmtDate(days[6], { month: "short", day: "numeric", year: "numeric" })}`;

  const listed = useMemo(() => appts.filter((a) => (filter === "all" || a.status === filter)).sort((a, b) => (b.date + String(b.startMin).padStart(4, "0")).localeCompare(a.date + String(a.startMin).padStart(4, "0"))), [appts, filter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-full bg-white p-1 ring-1 ring-blush">
          {(["day", "week", "month", "list"] as View[]).map((v) => <button key={v} onClick={() => setView(v)} className={clsx("rounded-full px-4 py-1.5 text-xs font-semibold capitalize", view === v ? "bg-hot text-white" : "text-luxe/60")}>{v}</button>)}
        </div>
        {view !== "list" && (
          <div className="flex items-center gap-1">
            <button onClick={() => step(-1)} className="rounded-full bg-white p-2 ring-1 ring-blush" aria-label="Previous"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => setCursor(laNow().date)} className="rounded-full bg-white px-3 py-1.5 text-xs ring-1 ring-blush">Today</button>
            <button onClick={() => step(1)} className="rounded-full bg-white p-2 ring-1 ring-blush" aria-label="Next"><ChevronRight className="h-4 w-4" /></button>
            <span className="ml-2 font-serif text-xl">{title}</span>
          </div>
        )}
        <div className="ml-auto flex gap-2">
          <button onClick={() => setAdding("block")} className="btn-ghost-dark btn-sm"><Ban className="h-4 w-4" /> Block Time</button>
          <button onClick={() => setAdding("appt")} className="btn-hot btn-sm"><Plus className="h-4 w-4" /> Add Appointment</button>
        </div>
      </div>

      {(view === "day" || view === "week") && (
        <div className={clsx("grid gap-2", view === "week" ? "grid-cols-1 md:grid-cols-7" : "grid-cols-1")}>
          {days.map((d) => {
            const list = appts.filter((a) => a.date === d).sort((a, b) => a.startMin - b.startMin);
            const blocked = state.settings.blockedDates.find((b) => b.date === d);
            const open = state.settings.hours[weekday(d)]?.open;
            return (
              <div key={d} className={clsx("min-h-[140px] rounded-2xl bg-white p-3 ring-1", d === laNow().date ? "ring-hot" : "ring-blush")}>
                <p className="text-xs font-semibold text-luxe/60">{fmtDate(d, { weekday: "short", month: "short", day: "numeric" })}</p>
                {!open && <p className="text-[10px] text-luxe/40">Closed</p>}
                {blocked && <p className="mt-1 rounded bg-champagne/30 px-2 py-0.5 text-[10px]">Blocked: {blocked.reason}</p>}
                <div className="mt-2 space-y-1.5">
                  {list.map((a) => (
                    <button key={a.id} onClick={() => setSel(a)} className={clsx("block w-full rounded-lg px-2 py-1.5 text-left text-[11px]", a.customerId === "__block__" ? "bg-luxe/10 text-luxe/60" : STATUS_STYLE[a.status])}>
                      <strong>{fmtTime(a.startMin)}</strong> {customerName(state, a.customerId).split(" ")[0]}
                      {view === "day" && <span className="block opacity-80">{apptSummary(a, state)}</span>}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === "month" && (
        <div className="grid grid-cols-7 gap-1.5">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <p key={d} className="text-center text-[10px] font-semibold uppercase text-luxe/40">{d}</p>)}
          {(() => {
            const [y, mo] = cursor.split("-").map(Number);
            const first = `${cursor.slice(0, 7)}-01`;
            const n = new Date(Date.UTC(y, mo, 0)).getUTCDate();
            return [...Array(weekday(first)).fill(null), ...Array.from({ length: n }, (_, i) => addDays(first, i))].map((d, i) => d ? (
              <button key={d} onClick={() => { setCursor(d); setView("day"); }} className={clsx("min-h-[72px] rounded-xl bg-white p-2 text-left ring-1", d === laNow().date ? "ring-hot" : "ring-blush")}>
                <p className="text-xs font-semibold">{Number(d.slice(8))}</p>
                {appts.filter((a) => a.date === d && a.status !== "cancelled").length > 0 && <p className="mt-1 rounded bg-hot/10 px-1.5 text-[10px] font-semibold text-hot">{appts.filter((a) => a.date === d && a.status !== "cancelled").length} appt</p>}
              </button>
            ) : <div key={"e" + i} />);
          })()}
        </div>
      )}

      {view === "list" && (
        <Panel action={<select className="input w-auto py-2" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>{["all", "requested", "confirmed", "completed", "cancelled", "no-show"].map((s) => <option key={s} value={s}>{s}</option>)}</select>} title="All appointments">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead><tr className="text-left text-[11px] uppercase tracking-wider text-luxe/50">{["Date", "Client", "Services", "Total", "Paid", "Status"].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
              <tbody>{listed.map((a) => (
                <tr key={a.id} onClick={() => setSel(a)} className="cursor-pointer border-t border-blush hover:bg-blush/20">
                  <td className="py-2.5 pr-3">{fmtDate(a.date, { month: "short", day: "numeric" })} {fmtTime(a.startMin)}</td>
                  <td className="pr-3">{customerName(state, a.customerId)}</td>
                  <td className="pr-3">{apptSummary(a, state)}</td>
                  <td className="pr-3">{money(a.total)}</td>
                  <td className="pr-3">{money(a.paid)}</td>
                  <td><StatusPill s={a.status} /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </Panel>
      )}

      {sel && <Detail a={appts.find((x) => x.id === sel.id) ?? sel} onClose={() => setSel(null)} />}
      {adding && <AddForm kind={adding} onClose={() => setAdding(null)} />}
    </div>
  );
}

function Detail({ a, onClose }: { a: Appointment; onClose: () => void }) {
  const store = useStore();
  const { state, updateAppointment, sendEmail } = store;
  const c = state.customers.find((x) => x.id === a.customerId);
  const [date, setDate] = useState(a.date);
  const [time, setTime] = useState(`${String(Math.floor(a.startMin / 60)).padStart(2, "0")}:${String(a.startMin % 60).padStart(2, "0")}`);
  const [notes, setNotes] = useState(a.ownerNotes ?? "");
  const [msg, setMsg] = useState("");
  const set = async (patch: Partial<Appointment>, t?: Parameters<typeof updateAppointment>[2], m = "Updated") => { try { await updateAppointment(a.id, patch, t); setMsg(m); } catch (e) { setMsg((e as Error).message); } };
  const gallery = a.galleryRef ? state.gallery.find((g) => g.id === a.galleryRef) : undefined;
  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-midnight/40" role="dialog" aria-modal="true" aria-label="Appointment details">
      <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div><p className="text-xs text-luxe/50">{a.ref}{a.demo && " · demo"}</p><h3 className="font-serif text-3xl">{customerName(state, a.customerId)}</h3></div>
          <button onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-2 flex items-center gap-2"><StatusPill s={a.status} /><span className="text-xs text-luxe/50">{a.payStatus}</span></div>
        <dl className="mt-5 grid grid-cols-[110px_1fr] gap-y-2 text-sm">
          <dt className="text-luxe/50">When</dt><dd>{fmtDate(a.date)} · {fmtTime(a.startMin)} ({a.durationMin} min)</dd>
          <dt className="text-luxe/50">Services</dt><dd>{apptSummary(a, state)}</dd>
          <dt className="text-luxe/50">Total</dt><dd>{money(a.total)}{a.quoteRequired && " + quote"} · paid {money(a.paid)} · due {money(Math.max(0, a.total - a.paid))}</dd>
          {c && <><dt className="text-luxe/50">Contact</dt><dd>{c.phone} · {c.email}<br />Prefers {c.contactPref}{c.smsConsent && " · SMS ok"}</dd></>}
          {a.requests && <><dt className="text-luxe/50">Requests</dt><dd className="whitespace-pre-line">{a.requests}</dd></>}
          {a.design && <><dt className="text-luxe/50">Dream Set</dt><dd>{a.design.length} {a.design.shape} · {a.design.color}{a.design.customColor ? ` ${a.design.customColor}` : ""} · {a.design.finish}{a.design.extras.length ? ` · ${a.design.extras.join(", ")}` : ""}</dd></>}
          {c?.notes && <><dt className="text-luxe/50">Client notes</dt><dd>{c.notes}</dd></>}
        </dl>
        {(a.inspirationImages?.length || gallery) && (
          <div className="mt-4 flex flex-wrap gap-2">
            {a.inspirationImages?.map((src, i) => <a key={i} href={src} target="_blank" rel="noreferrer"><Image src={src} alt="Client inspiration" width={88} height={88} unoptimized className="h-20 w-20 rounded-xl object-cover" /></a>)}
            {gallery && <Image src={gallery.src} alt={gallery.alt} width={88} height={88} className="h-20 w-20 rounded-xl object-cover ring-2 ring-hot" title="Booked from gallery" />}
          </div>
        )}
        <div className="mt-6 grid grid-cols-2 gap-2">
          {a.status === "requested" && <button onClick={() => set({ status: "confirmed" }, "confirmation", "Approved — client notified")} className="btn-hot btn-sm col-span-2"><Check className="h-4 w-4" /> Approve Request</button>}
          <button onClick={() => set({ status: "completed", payStatus: "paid", paid: a.total }, "followup", "Marked completed")} className="btn-ghost-dark btn-sm">Mark Completed</button>
          <button onClick={() => set({ status: "no-show" }, undefined, "Marked no-show")} className="btn-ghost-dark btn-sm">Mark No-Show</button>
          <button onClick={() => { if (confirm("Cancel this appointment and notify the client?")) set({ status: "cancelled" }, "cancelled", "Cancelled — client notified"); }} className="btn-ghost-dark btn-sm">Cancel</button>
          <button onClick={() => { if (c) { sendEmail(c.email, "reminder", { name: c.firstName, ref: a.ref, when: `${fmtDate(a.date)} at ${fmtTime(a.startMin)}`, services: apptSummary(a, state) }); setMsg("Reminder sent"); } }} className="btn-ghost-dark btn-sm"><Bell className="h-4 w-4" /> Send Reminder</button>
        </div>
        <div className="mt-6 rounded-2xl bg-blush/30 p-4">
          <p className="label">Reschedule</p>
          <div className="flex gap-2">
            <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
            <input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} step={900} />
          </div>
          <button onClick={() => {
            const startMin = toMin(time);
            const clash = state.appointments.some((x) => x.id !== a.id && x.date === date && (x.status === "confirmed" || x.status === "requested") && startMin < x.startMin + x.durationMin + state.settings.bufferMin && startMin + a.durationMin + state.settings.bufferMin > x.startMin);
            if (clash && !confirm("This overlaps another appointment. Save anyway?")) return;
            set({ date, startMin }, "rescheduled", "Rescheduled — client notified");
          }} className="btn-hot btn-sm mt-2 w-full">Save New Time</button>
        </div>
        <Field label="Private owner notes" className="mt-5"><textarea rows={3} className="input" value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
        <button onClick={() => set({ ownerNotes: notes }, undefined, "Notes saved")} className="btn-ghost-dark btn-sm mt-2">Save Notes</button>
        {msg && <p className="mt-4 text-sm font-semibold text-green-700" role="status">{msg}</p>}
      </div>
    </div>
  );
}

function AddForm({ kind, onClose }: { kind: "appt" | "block"; onClose: () => void }) {
  const { state, upsert, updateSettings } = useStore();
  const [f, setF] = useState({ customerId: state.customers[0]?.id ?? "", first: "", last: "", email: "", phone: "", serviceId: state.services.find((s) => s.enabled)?.id ?? "", date: laNow().date, time: "10:00", minutes: 60, reason: "Personal time", allDay: false });
  const [err, setErr] = useState("");
  const save = async () => {
    try {
      if (kind === "block") {
        if (f.allDay) await updateSettings({ blockedDates: [...state.settings.blockedDates.filter((b) => b.date !== f.date), { date: f.date, reason: f.reason }] });
        else await upsert("appointments", { id: makeId(), ref: "BLOCK", customerId: "__block__", serviceIds: [], addOns: [], date: f.date, startMin: toMin(f.time), durationMin: f.minutes, status: "confirmed", payStatus: "unpaid", subtotal: 0, discount: 0, tax: 0, gratuity: 0, total: 0, paid: 0, quoteRequired: false, requests: f.reason, source: "manual", createdAt: new Date().toISOString(), manageToken: makeId(), demo: true } as Appointment);
        onClose(); return;
      }
      let customerId = f.customerId;
      if (customerId === "__new") {
        if (!f.first || !/^\S+@\S+$/.test(f.email)) { setErr("Add a name and valid email for the new client."); return; }
        customerId = makeId();
        await upsert("customers", { id: customerId, firstName: f.first, lastName: f.last, email: f.email, phone: f.phone, contactPref: "Text", isNew: true, createdAt: new Date().toISOString(), demo: true });
      }
      const q = quote({ serviceIds: [f.serviceId], addOns: [] }, state.services, state.addOns, state.settings, []);
      const startMin = toMin(f.time);
      if (!isSlotFree(f.date, startMin, q.durationMin, state.settings, state.appointments) && !confirm("That time is outside open slots or overlaps. Book anyway?")) return;
      await upsert("appointments", { id: makeId(), ref: makeRef(), customerId, serviceIds: [f.serviceId], addOns: [], date: f.date, startMin, durationMin: q.durationMin, status: "confirmed", payStatus: "unpaid", subtotal: q.subtotal, discount: 0, tax: q.tax, gratuity: 0, total: q.total, paid: 0, quoteRequired: q.quoteRequired, source: "manual", createdAt: new Date().toISOString(), manageToken: makeId() + makeId(), demo: true } as Appointment);
      onClose();
    } catch (e) { setErr((e as Error).message); }
  };
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-midnight/40 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6">
        <div className="flex justify-between"><h3 className="font-serif text-3xl">{kind === "block" ? "Block Personal Time" : "Add Appointment"}</h3><button onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {kind === "appt" && (
            <>
              <Field label="Client" className="sm:col-span-2"><select className="input" value={f.customerId} onChange={(e) => setF({ ...f, customerId: e.target.value })}><option value="__new">+ New client</option>{state.customers.map((c) => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}</select></Field>
              {f.customerId === "__new" && <>
                <Field label="First name"><input className="input" value={f.first} onChange={(e) => setF({ ...f, first: e.target.value })} /></Field>
                <Field label="Last name"><input className="input" value={f.last} onChange={(e) => setF({ ...f, last: e.target.value })} /></Field>
                <Field label="Email"><input className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
                <Field label="Phone"><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
              </>}
              <Field label="Service" className="sm:col-span-2"><select className="input" value={f.serviceId} onChange={(e) => setF({ ...f, serviceId: e.target.value })}>{state.services.filter((s) => s.enabled).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
            </>
          )}
          <Field label="Date"><input type="date" className="input" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
          {kind === "block" && <label className="flex items-end gap-2 pb-3 text-sm"><input type="checkbox" className="accent-[#FF2585]" checked={f.allDay} onChange={(e) => setF({ ...f, allDay: e.target.checked })} /> Whole day / holiday</label>}
          {!(kind === "block" && f.allDay) && <Field label="Start time"><input type="time" className="input" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></Field>}
          {kind === "block" && !f.allDay && <Field label="Minutes"><input type="number" min={15} step={15} className="input" value={f.minutes} onChange={(e) => setF({ ...f, minutes: Number(e.target.value) })} /></Field>}
          {kind === "block" && <Field label="Reason (private)" className="sm:col-span-2"><input className="input" value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} /></Field>}
        </div>
        {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
        <button onClick={save} className="btn-hot mt-5 w-full">Save</button>
      </div>
    </div>
  );
}
