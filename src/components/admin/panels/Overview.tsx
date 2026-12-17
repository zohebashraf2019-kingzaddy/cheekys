"use client";

import { useMemo } from "react";
import { apptSummary, useStore } from "@/lib/store";
import { addDays, fmtTime, laNow, money } from "@/lib/time";
import { Bars, HBars, Panel, Stat, StatusPill, customerName } from "../kit";

export function Overview({ go }: { go: (tab: string) => void }) {
  const { state } = useStore();
  const today = laNow().date;
  const m = useMemo(() => {
    const A = state.appointments.filter((a) => a.customerId !== "__block__");
    const month = today.slice(0, 7);
    const inMonth = A.filter((a) => a.date.startsWith(month));
    const collected = (a: (typeof A)[number]) => (a.status === "cancelled" && a.payStatus === "refunded" ? 0 : a.paid);
    const since30 = addDays(today, -30);
    const weeks = Array.from({ length: 8 }).map((_, i) => {
      const start = addDays(today, -7 * (7 - i) - 6);
      const end = addDays(start, 6);
      return { label: start.slice(5).replace("-", "/"), value: A.filter((a) => a.date >= start && a.date <= end).reduce((n, a) => n + collected(a), 0) };
    });
    const pop: Record<string, number> = {};
    A.filter((a) => a.status !== "cancelled").forEach((a) => a.serviceIds.forEach((id) => (pop[id] = (pop[id] || 0) + 1)));
    const counts: Record<string, number> = {};
    A.forEach((a) => (counts[a.customerId] = (counts[a.customerId] || 0) + 1));
    return {
      todays: A.filter((a) => a.date === today && a.status !== "cancelled").sort((a, b) => a.startMin - b.startMin),
      upcoming: A.filter((a) => a.date > today && (a.status === "confirmed" || a.status === "requested")).length,
      requests: A.filter((a) => a.status === "requested").length,
      newCustomers: state.customers.filter((c) => c.createdAt.slice(0, 10) >= since30).length,
      returning: Object.values(counts).filter((n) => n > 1).length,
      monthRevenue: inMonth.reduce((n, a) => n + collected(a), 0),
      deposits: inMonth.filter((a) => a.payStatus === "deposit-paid" || a.payStatus === "simulated").reduce((n, a) => n + a.paid, 0),
      outstanding: A.filter((a) => a.status === "confirmed" || a.status === "requested").reduce((n, a) => n + Math.max(0, a.total - a.paid), 0),
      completed: inMonth.filter((a) => a.status === "completed").length,
      cancellations: inMonth.filter((a) => a.status === "cancelled" || a.status === "no-show").length,
      weeks,
      popular: Object.entries(pop).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ label: state.services.find((s) => s.id === id)?.name ?? id, value: n })),
    };
  }, [state, today]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Stat label="Today's appointments" value={m.todays.length} tone="hot" />
        <Stat label="Upcoming" value={m.upcoming} sub={`${m.requests} awaiting approval`} />
        <Stat label="New customers" value={m.newCustomers} sub="last 30 days" />
        <Stat label="Returning customers" value={m.returning} />
        <Stat label="Monthly revenue" value={money(m.monthRevenue)} sub="collected this month" tone="hot" />
        <Stat label="Deposits collected" value={money(m.deposits)} sub="this month" />
        <Stat label="Outstanding balances" value={money(m.outstanding)} />
        <Stat label="Completed" value={m.completed} sub="this month" />
        <Stat label="Cancellations / no-shows" value={m.cancellations} sub="this month" />
        <Stat label="Pending requests" value={m.requests} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Revenue collected — last 8 weeks"><Bars data={m.weeks} format={money} /></Panel>
        <Panel title="Most popular services">{m.popular.length ? <HBars data={m.popular} format={(n) => `${n} booking${n === 1 ? "" : "s"}`} /> : <p className="text-sm text-luxe/50">No bookings yet.</p>}</Panel>
      </div>
      <Panel title="Today's schedule" action={<button onClick={() => go("appointments")} className="btn-ghost-dark btn-sm">Open calendar</button>}>
        {m.todays.length === 0 ? <p className="text-sm text-luxe/50">Nothing booked today. Enjoy!</p> : (
          <ul className="divide-y divide-blush">
            {m.todays.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                <span className="w-20 font-semibold text-hot">{fmtTime(a.startMin)}</span>
                <span className="flex-1"><strong>{customerName(state, a.customerId)}</strong> · {apptSummary(a, state)}</span>
                <StatusPill s={a.status} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
