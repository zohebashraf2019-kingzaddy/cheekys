import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { business } from "@/config/business";
export const metadata: Metadata = { title: "Accessibility" };
export default function Page() {
  return (
    <>
      <PageHero eyebrow="Accessibility" title="Accessibility Statement" />
      <section className="blush-bg py-16"><div className="container-x max-w-3xl space-y-5 text-[15px] leading-relaxed text-luxe/75">
        <p>Cheeky&apos;s Glam House wants everyone to be able to book and enjoy this website. It is built with semantic HTML, keyboard navigation, visible focus states, descriptive image text, sufficient color contrast and support for reduced-motion settings.</p>
        <p>If anything on this site is hard to use, please message Cindi on Instagram at <a className="text-hot underline" href={business.instagram.dm}>{business.instagram.handle}</a> or call {business.phone.display} and we&apos;ll help you book directly.</p>
      </div></section>
    </>
  );
}
