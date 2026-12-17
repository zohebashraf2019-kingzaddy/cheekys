"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import clsx from "clsx";
import { apptSummary, useStore } from "@/lib/store";
import { addDays, laNow, money } from "@/lib/time";
import { download } from "@/lib/calendar";
import { Bars, HBars, Panel, Stat, customerName } from "../kit";

type Range = "day" | "week" | "month";

export function ReportsPanel() {
  const { state } = useStore();
  const [range, setRange] = useState<Range>("month");
  const today = laNow().date;
  const from = range === "day" ? today : range === "week" ? addDays(today, -6) : `${today.slice(0, 7)}-01`;
  const rows = useMemo(() => state.appointments.filter((a) => a.customerId !== "__block__" && a.date >= from && a.date <= (range === "month" ? `${today.slice(0, 7)}-31` : today)), [state.appointments, from, range, today]);
  const collected = rows.filter((a) => !(a.status === "cancelled" && a.payStatus === "refunded")).reduce((n, a) => n + a.paid, 0);
  const outstanding = rows.filter((a) => a.status === "confirmed" || a.status === "requested").reduce((n, a) => n + Math.max(0, a.total - a.paid), 0);
  const tips = rows.reduce((n, a) => n + a.gratuity, 0);
  const bySvc: Record<string, number> = {};
  rows.filter((a) => a.status === "completed" || a.status === "confirmed").forEach((a) => a.serviceIds.forEach((id) => { const s = state.services.find((x) => x.id === id); bySvc[s?.name ?? id] = (bySvc[s?.name ?? id] || 0) + (s?.price ?? 0); }));
  const daily = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13)).map((d) => ({ label: d.slice(8), value: state.appointments.filter((a) => a.date === d).reduce((n, a) => n + a.paid, 0) }));

  const csv = () => {
    const head = ["Date", "Ref", "Client", "Services", "Status", "Payment", "Subtotal", "Discount", "Tax", "Gratuity", "Total", "Paid", "Balance"];
    const body = rows.map((a) => [a.date, a.ref, customerName(state, a.customerId), apptSummary(a, state), a.status, a.payStatus, a.subtotal, a.discount, a.tax, a.gratuity, a.total, a.paid, Math.max(0, a.total - a.paid)]);
    const esc = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;
    download(`cheekys-report-${range}-${today}.csv`, [head, ...body].map((r) => r.map(esc).join(",")).join("\n"), "text/csv");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {(["day", "week", "month"] as Range[]).map((r) => <button key={r} onClick={() => setRange(r)} className={clsx("chip capitalize", range === r ? "chip-on" : "chip-off")}>{r === "day" ? "Today" : r === "week" ? "Last 7 days" : "This month"}</button>)}
        <button onClick={csv} className="btn-hot btn-sm ml-auto"><Download className="h-4 w-4" /> Export CSV</button>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Collected payments" value={money(collected)} tone="hot" />
        <Stat label="Outstanding payments" value={money(outstanding)} />
        <Stat label="Gratuities" value={money(tips)} />
        <Stat label="Appointments" value={rows.length} />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Daily revenue — last 14 days"><Bars data={daily} format={money} /></Panel>
        <Panel title="Revenue by service">{Object.keys(bySvc).length ? <HBars data={Object.entries(bySvc).sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }))} format={money} /> : <p className="text-sm text-luxe/50">No data in this range.</p>}</Panel>
      </div>
    </div>
  );
}
