import Link from "next/link";
import { Hero, NewLocation, TrustStrip } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { ServicesMenu } from "@/components/sections/ServicesMenu";
import { Designer } from "@/components/designer/Designer";
import { Gallery } from "@/components/sections/Gallery";
import { Reviews, Specials } from "@/components/sections/Misc";
import { ToothGemsTeaser } from "@/components/sections/ToothGems";
import { Banner } from "@/components/Banner";
import { SectionHeading, Sparkles } from "@/components/ui";

export default function Home() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <NewLocation />
      <About />
      <section className="bg-ivory py-24">
        <div className="container-x">
          <Banner id="service-menu" className="mb-16 max-w-5xl" />
          <SectionHeading eyebrow="Services & Pricing" title="Treat Yourself" sub="Gel-based nail services, pedicures, enhancements and tooth gems — all prices from Cindi's current menu." />
          <ServicesMenu limit={6} />
        </div>
      </section>
      <section className="marble relative overflow-hidden py-24" id="design">
        <Sparkles />
        <div className="container-x relative">
          <SectionHeading dark eyebrow="Interactive Nail Designer" script="Design Your" title="Dream Set" sub="Choose your shape, length, color and finish, watch your set come to life, then send it straight to Cindi with your booking." />
          <Designer />
        </div>
      </section>
      <ToothGemsTeaser />
      <section className="bg-luxe py-24">
        <div className="container-x">
          <SectionHeading dark eyebrow="Portfolio" title="Recent Work" script="Real sets" sub="Every photo is Cindi's real work." />
          <Gallery preview />
        </div>
      </section>
      <Specials />
      <Reviews />
      <section className="marble relative overflow-hidden py-24 text-center">
        <Sparkles />
        <div className="container-x relative">
          <p className="font-script text-5xl text-neon neon-text sm:text-6xl">Confidence Is Your Best Accessory.</p>
          <p className="mx-auto mt-5 max-w-xl text-blush/75">Spots are available in Spanish Springs — book online in minutes or send Cindi a message.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/book" className="btn-hot px-8 py-4">Book Your Appointment</Link>
            <Link href="/contact" className="btn-ghost px-8 py-4">Let&apos;s Talk Glam</Link>
          </div>
        </div>
      </section>
    </>
  );
}
