import type { Metadata } from "next";
import { ServicesMenu } from "@/components/sections/ServicesMenu";
import { Banner } from "@/components/Banner";
import { Sparkles } from "@/components/ui";
export const metadata: Metadata = { title: "Services & Pricing", description: "Gel manicures, pedicures, Gel-X extensions, hard gel, builder gel, nail art and tooth gems in Spanish Springs, NV — full menu and pricing." };
export default function Page() {
  return (
    <>
      <section className="marble relative overflow-hidden pb-16 pt-10 sm:pt-14">
        <Sparkles />
        <div className="container-x">
          <Banner id="service-menu" priority className="max-w-5xl" />
          <h1 className="sr-only">Services & Pricing</h1>
          <p className="mx-auto mt-10 max-w-2xl text-center text-[15px] leading-relaxed text-blush/75">Gel-based nail services only — no acrylic. Add services to build your appointment, or tap Book Now to jump straight in.</p>
        </div>
      </section>
      <section className="blush-bg py-20"><div className="container-x"><ServicesMenu /></div></section>
    </>
  );
}
