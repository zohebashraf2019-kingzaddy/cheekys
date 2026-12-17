"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Gem, Instagram, MessageCircle } from "lucide-react";
import { toothGemStyles } from "@/data/content";
import { priceLabel } from "@/data/catalog";
import { setHandoff, useStore } from "@/lib/store";
import { business } from "@/config/business";
import { Banner } from "@/components/Banner";
import { Reveal, SectionHeading, Sparkles } from "@/components/ui";

const GEM_COLORS = ["#FFFFFF", "#FFB5D8", "#FF4FA3", "#9AD0FF", "#C9B6E4", "#E6C29A", "#7FE3C4"];

export function ToothGemsTeaser() {
  return (
    <section className="marble relative overflow-hidden py-24">
      <Sparkles />
      <div className="container-x grid items-center gap-12 lg:grid-cols-2">
        <Banner id="tooth-gems" />
        <Reveal>
          <p className="eyebrow">A Little Extra Sparkle</p>
          <h2 className="mt-3 font-serif text-5xl text-ivory">Tooth <span className="font-script text-neon neon-text">Gems</span></h2>
          <div className="rose-line mt-5" />
          <p className="mt-5 text-[15px] leading-relaxed text-blush/75">Crystal designs in multiple colors and styles — from one subtle sparkle to a custom cluster made just for your smile.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/tooth-gems" className="btn-hot">Explore Tooth Gems</Link>
            <a href={business.instagram.dm} target="_blank" rel="noreferrer" className="btn-ghost"><MessageCircle className="h-4 w-4" /> Ask About Pricing</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function ToothGemsPage() {
  const { state } = useStore();
  const router = useRouter();
  const gems = state.services.filter((s) => s.category === "toothgems" && s.enabled);
  const inspo = state.gallery.filter((g) => g.published && g.tags.includes("toothgems"));
  const request = (id: string) => { setHandoff({ serviceIds: [id] }); router.push("/book"); };
  return (
    <>
      <section className="marble relative overflow-hidden pb-20 pt-10 sm:pt-14">
        <Sparkles />
        <div className="container-x">
          <Banner id="tooth-gems" priority className="max-w-5xl" />
          <div className="mx-auto mt-12 max-w-3xl text-center">
            <h1 className="font-serif text-5xl text-ivory sm:text-6xl">Tooth Gems</h1>
            <div className="rose-line mx-auto mt-5" />
            <p className="mt-5 text-[15px] leading-relaxed text-blush/75">Add a sparkle to your smile with crystal tooth gems — in multiple colors, shapes and styles. Pricing depends on your design, so message Cindi or request an appointment and she&apos;ll confirm current pricing and availability.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button onClick={() => request("tooth-gem-single")} className="btn-hot">Request an Appointment</button>
              <a href={business.instagram.dm} target="_blank" rel="noreferrer" className="btn-ghost"><MessageCircle className="h-4 w-4" /> Pricing Inquiry</a>
              <a href={business.instagram.url} target="_blank" rel="noreferrer" className="btn-ghost"><Instagram className="h-4 w-4" /> Instagram</a>
            </div>
          </div>
        </div>
      </section>

      <section className="blush-bg py-24">
        <div className="container-x">
          <SectionHeading eyebrow="Crystal Designs" title="Colors & Styles" sub="A few of the looks you can request. Availability of specific colors and shapes may vary." />
          <div className="mb-10 flex justify-center gap-3" aria-hidden>
            {GEM_COLORS.map((c) => (
              <svg key={c} viewBox="0 0 24 24" className="h-8 w-8 drop-shadow-[0_0_6px_rgba(255,79,163,.5)]"><path d="M12 2 21 9l-9 13L3 9Z" fill={c} stroke="#D9A08B" strokeWidth="1" /><path d="M3 9h18M12 2 8 9l4 13 4-13Z" stroke="#fff" strokeOpacity=".7" strokeWidth=".7" fill="none" /></svg>
            ))}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {toothGemStyles.map((g, i) => (
              <Reveal key={g.name} delay={i * 0.06} className="card p-6 text-center">
                <Gem className="mx-auto h-7 w-7 text-hot" />
                <p className="mt-3 font-serif text-xl">{g.name}</p>
                <p className="mt-1 text-sm text-luxe/60">{g.desc}</p>
              </Reveal>
            ))}
          </div>

          <div className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {gems.map((g) => (
              <div key={g.id} className="card flex flex-col p-6">
                <p className="font-serif text-2xl">{g.name}</p>
                <p className="mt-1 text-sm text-luxe/60">{g.description}</p>
                <p className="mt-4 font-semibold text-hot">{priceLabel(state.services, g)}</p>
                <div className="mt-auto pt-4"><button onClick={() => request(g.id)} className="btn-hot btn-sm w-full">Request This</button></div>
              </div>
            ))}
          </div>

          <div className="mt-20">
            <h2 className="text-center font-serif text-4xl">Inspiration Gallery</h2>
            <div className="rose-line mx-auto mt-4" />
            {inspo.length ? (
              <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
                {inspo.map((g) => <Image key={g.id} src={g.src} alt={g.alt} width={400} height={400} className="aspect-square rounded-2xl object-cover" />)}
              </div>
            ) : (
              <p className="mx-auto mt-6 max-w-xl text-center text-sm text-luxe/60">Cindi&apos;s tooth gem portfolio is coming soon. In the meantime, see her latest work on Instagram.</p>
            )}
            <div className="mt-8 text-center"><a href={business.instagram.url} target="_blank" rel="noreferrer" className="btn-ghost-dark"><Instagram className="h-4 w-4" /> See More on Instagram</a></div>
          </div>
        </div>
      </section>
    </>
  );
}
