"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { apptSummary, useStore } from "@/lib/store";
import { fmtDate, money } from "@/lib/time";
import type { Customer } from "@/lib/types";
import { Field, Panel, StatusPill } from "../kit";

export function CustomersPanel() {
  const { state } = useStore();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Customer | null>(null);
  const rows = useMemo(() => {
    const t = q.toLowerCase();
    return state.customers
      .filter((c) => !t || `${c.firstName} ${c.lastName} ${c.email} ${c.phone}`.toLowerCase().includes(t))
      .map((c) => {
        const A = state.appointments.filter((a) => a.customerId === c.id);
        return { c, visits: A.filter((a) => a.status === "completed").length, spent: A.reduce((n, a) => n + a.paid, 0), last: A.map((a) => a.date).sort().pop() };
      });
  }, [q, state]);
  return (
    <Panel title={`Customer directory (${state.customers.length})`} action={
      <label className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-luxe/40" /><input className="input w-64 pl-9" placeholder="Search name, email, phone" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" /></label>}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-sm">
          <thead><tr className="text-left text-[11px] uppercase tracking-wider text-luxe/50">{["Client", "Contact", "Visits", "Spent", "Last visit", ""].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
          <tbody>{rows.map(({ c, visits, spent, last }) => (
            <tr key={c.id} className="cursor-pointer border-t border-blush hover:bg-blush/20" onClick={() => setSel(c)}>
              <td className="py-2.5 pr-3 font-medium">{c.firstName} {c.lastName} {c.isNew && <span className="ml-1 rounded-full bg-hot/10 px-2 text-[10px] text-hot">new</span>}</td>
              <td className="pr-3 text-luxe/70">{c.email}<br />{c.phone}</td>
              <td className="pr-3">{visits}</td>
              <td className="pr-3">{money(spent)}</td>
              <td className="pr-3">{last ? fmtDate(last, { month: "short", day: "numeric", year: "numeric" }) : "—"}</td>
              <td className="text-hot">View</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      {sel && <Profile c={state.customers.find((x) => x.id === sel.id) ?? sel} onClose={() => setSel(null)} />}
    </Panel>
  );
}

function Profile({ c, onClose }: { c: Customer; onClose: () => void }) {
  const { state, upsert } = useStore();
  const [notes, setNotes] = useState(c.notes ?? "");
  const [saved, setSaved] = useState(false);
  const A = state.appointments.filter((a) => a.customerId === c.id).sort((a, b) => b.date.localeCompare(a.date));
  const prefs = Array.from(new Set(A.flatMap((a) => a.serviceIds))).map((id) => state.services.find((s) => s.id === id)?.name).filter(Boolean);
  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-midnight/40" role="dialog" aria-modal="true">
      <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6">
        <div className="flex justify-between"><h3 className="font-serif text-3xl">{c.firstName} {c.lastName}</h3><button onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button></div>
        <p className="mt-1 text-sm text-luxe/60">{c.email} · {c.phone}</p>
        <p className="text-sm text-luxe/60">Prefers {c.contactPref} · {c.smsConsent ? "SMS reminders on" : "No SMS"} · Heard via {c.heardFrom || "—"}</p>
        <p className="mt-4 label">Service preferences</p>
        <p className="text-sm">{prefs.join(", ") || "—"}</p>
        <p className="mt-4 label">Previous nail designs</p>
        <ul className="text-sm">{A.filter((a) => a.design).map((a) => <li key={a.id}>{fmtDate(a.date, { month: "short", day: "numeric" })}: {a.design!.length} {a.design!.shape}, {a.design!.color}, {a.design!.finish}</li>)}{!A.some((a) => a.design) && <li className="text-luxe/50">None saved</li>}</ul>
        <Field label="Private owner notes" className="mt-4"><textarea rows={4} className="input" value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
        <button onClick={async () => { await upsert("customers", { ...c, notes }); setSaved(true); }} className="btn-hot btn-sm mt-2">{saved ? "Saved ✓" : "Save Notes"}</button>
        <p className="mt-6 label">Appointment & payment history</p>
        <ul className="divide-y divide-blush text-sm">
          {A.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 py-2.5">
              <span>{fmtDate(a.date, { month: "short", day: "numeric", year: "numeric" })} · {apptSummary(a, state)}<br /><span className="text-xs text-luxe/50">Paid {money(a.paid)} of {money(a.total)} · {a.payStatus}</span></span>
              <StatusPill s={a.status} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
