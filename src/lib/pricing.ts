import { effectivePrice, type AddOn, type Service } from "@/data/catalog";
import type { Promotion } from "@/data/content";
import type { Settings } from "./types";

export type PayChoice = "deposit" | "full" | "at-appointment";

export type QuoteInput = {
  serviceIds: string[];
  addOns: { id: string; qty: number }[];
  promoCode?: string;
  gratuity?: number;
  payChoice?: PayChoice;
  isNewCustomer?: boolean;
};

export type QuoteLine = { label: string; amount: number | null; startingAt?: boolean; note?: string };

export type Quote = {
  lines: QuoteLine[];
  subtotal: number;
  quoteRequired: boolean;
  startingAt: boolean;
  discount: number;
  promo?: Promotion;
  promoError?: string;
  tax: number;
  gratuity: number;
  total: number;
  deposit: number;
  dueNow: number;
  remaining: number;
  durationMin: number;
};

const r2 = (n: number) => Math.round(n * 100) / 100;

export function findPromo(code: string | undefined, promos: Promotion[], isNew?: boolean): { promo?: Promotion; error?: string } {
  if (!code) return {};
  const p = promos.find((x) => x.code && x.code.toUpperCase() === code.trim().toUpperCase());
  if (!p || !p.active) return { error: "That code isn't active." };
  if (p.expiresAt && new Date(p.expiresAt).getTime() < Date.now()) return { error: "That code has expired." };
  if (p.startsAt && new Date(p.startsAt).getTime() > Date.now()) return { error: "That code isn't active yet." };
  if (p.firstTimeOnly && isNew === false) return { error: "That code is for first-time clients." };
  return { promo: p };
}

export function quote(input: QuoteInput, services: Service[], addOns: AddOn[], settings: Settings, promos: Promotion[]): Quote {
  const lines: QuoteLine[] = [];
  let subtotal = 0;
  let quoteRequired = false;
  let startingAt = false;
  let durationMin = 0;

  for (const id of input.serviceIds) {
    const s = services.find((x) => x.id === id);
    if (!s) continue;
    const p = effectivePrice(services, s);
    durationMin += s.durationMin;
    if (p.amount == null) quoteRequired = true;
    else subtotal += p.amount;
    if (p.startingAt) startingAt = true;
    lines.push({ label: s.name, amount: p.amount, startingAt: p.startingAt, note: p.amount == null ? "Quote Required" : undefined });
  }
  for (const a of input.addOns) {
    const ad = addOns.find((x) => x.id === a.id);
    if (!ad) continue;
    const qty = Math.max(1, a.qty || 1);
    durationMin += ad.durationMin * (ad.unit === "per nail" ? Math.ceil(qty / 3) : 1);
    const priced = ad.approved && ad.price != null;
    if (!priced) quoteRequired = true;
    const amt = priced ? r2(ad.price! * qty) : null;
    if (amt != null) subtotal += amt;
    lines.push({ label: `${ad.name}${ad.unit === "per nail" ? ` × ${qty}` : ""}`, amount: amt, note: priced ? undefined : "Quote Required" });
  }

  const { promo, error } = findPromo(input.promoCode, promos, input.isNewCustomer);
  let discount = 0;
  if (promo) {
    if (promo.percentOff) discount = r2((subtotal * promo.percentOff) / 100);
    else if (promo.dollarOff) discount = Math.min(subtotal, promo.dollarOff);
  }
  const taxable = Math.max(0, subtotal - discount);
  const tax = r2((taxable * (settings.taxRate || 0)) / 100);
  const gratuity = settings.payments.gratuity ? Math.max(0, r2(input.gratuity || 0)) : 0;
  const total = r2(taxable + tax + gratuity);

  let deposit = 0;
  if (settings.deposit.type === "fixed") deposit = Math.min(total, settings.deposit.value);
  if (settings.deposit.type === "percent") deposit = r2((total * settings.deposit.value) / 100);

  const choice = input.payChoice || (settings.payments.deposit && deposit > 0 ? "deposit" : settings.payments.atAppointment ? "at-appointment" : "full");
  const dueNow = choice === "full" ? total : choice === "deposit" ? deposit : 0;

  return {
    lines, subtotal: r2(subtotal), quoteRequired, startingAt, discount, promo, promoError: error,
    tax, gratuity, total, deposit, dueNow: r2(dueNow), remaining: r2(total - dueNow), durationMin: durationMin || 30,
  };
}
