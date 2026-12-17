import type { Metadata } from "next";
import { Policies } from "@/components/sections/Misc";
import { CareLinks } from "@/components/sections/CareGuide";
import { Banner } from "@/components/Banner";
import { Sparkles } from "@/components/ui";
export const metadata: Metadata = { title: "Booking Policies & FAQ", description: "Booking, deposit, rescheduling and late-arrival policies plus frequently asked questions." };
export default function Page() {
  return (
    <>
      <section className="marble relative overflow-hidden pb-14 pt-10 sm:pt-14">
        <Sparkles />
        <div className="container-x"><Banner id="booking-policies" priority className="max-w-5xl" /><h1 className="sr-only">Booking Policies</h1></div>
      </section>
      <section className="blush-bg py-20">
        <div className="container-x">
          <Policies />
          <div className="mt-16"><h2 className="mb-6 font-serif text-4xl">Appointment Preparation & Aftercare</h2><CareLinks /></div>
        </div>
      </section>
    </>
  );
}
