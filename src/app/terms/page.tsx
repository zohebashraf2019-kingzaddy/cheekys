import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
export const metadata: Metadata = { title: "Terms & Conditions" };
export default function Page() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms & Conditions" sub="Template for owner and legal review before launch." />
      <section className="blush-bg py-16"><div className="container-x max-w-3xl space-y-5 text-[15px] leading-relaxed text-luxe/75">
        <p>By booking with Cheeky&apos;s Glam House you agree to the current <Link href="/policies" className="text-hot underline">booking policies</Link>, including deposit, rescheduling and late-arrival terms shown at the time of booking.</p>
        <p>Prices shown online are based on the current service menu. Designs that require a quote, &quot;starting at&quot; prices, and custom requests are confirmed by Cindi before or at your appointment.</p>
        <p>Design previews created with Design Your Dream Set are for inspiration only. Final results may vary based on your natural nails and the products used.</p>
        <p>Cheeky&apos;s Glam House may update these terms; the version shown when you book applies to that appointment.</p>
      </div></section>
    </>
  );
}
