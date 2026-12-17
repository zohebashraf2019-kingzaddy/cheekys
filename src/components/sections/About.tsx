"use client";

import Image from "next/image";
import Link from "next/link";
import { Instagram } from "lucide-react";
import { Reveal, Sparkles } from "@/components/ui";
import { business } from "@/config/business";

export function About() {
  return (
    <section className="blush-bg relative overflow-hidden py-24" id="about">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2">
        <Reveal className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-6 rounded-[50%] bg-gradient-to-br from-blush via-hot/25 to-champagne/40 blur-2xl" />
          <div className="relative rounded-[50%] p-3 ring-1 ring-rosegold/70">
            <div className="relative aspect-[3.3/4.4] overflow-hidden rounded-[50%] ring-4 ring-rosegold/60 shadow-[0_0_60px_rgba(255,37,133,.35)]">
              <Image src="/images/cindi.jpg" alt="Cindi Avelar, owner and licensed nail technician at Cheeky's Glam House" fill sizes="(max-width:768px) 90vw, 440px" className="object-cover" />
            </div>
          </div>
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-midnight px-5 py-2 text-[11px] uppercase tracking-[0.3em] text-champagne ring-1 ring-rosegold/60">
            Licensed Nail Technician
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="eyebrow">The Artist Behind Cheeky&apos;s Glam House</p>
          <h2 className="mt-3 font-serif text-5xl font-medium text-luxe sm:text-6xl">Meet <span className="font-script text-6xl text-hot sm:text-7xl">Cindi</span></h2>
          <div className="rose-line mt-5" />
          <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-luxe/75">
            <p className="font-serif text-2xl italic text-luxe">Hi, I&apos;m Cindi, the owner of Cheeky&apos;s Glam House!</p>
            <p>As a licensed nail technician and beauty specialist, I&apos;m passionate about helping my clients look and feel their best. I love creating beautiful, personalized nail designs and adding those little touches of sparkle that make every client feel special.</p>
            <p>My goal is to create a welcoming, comfortable, and relaxing environment where you can enjoy a little time for yourself.</p>
            <p>Whether you&apos;re looking for a timeless manicure, a bold new nail design, or a little extra sparkle with tooth gems, I would love to help bring your vision to life.</p>
            <p>I look forward to welcoming you to Cheeky&apos;s Glam House!</p>
          </div>
          <p className="mt-6 font-script text-5xl text-hot">Cindi Avelar</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/book" className="btn-hot">Book With Cindi</Link>
            <a href={business.instagram.url} target="_blank" rel="noreferrer" className="btn-ghost-dark"><Instagram className="h-4 w-4" /> Follow Me on Instagram</a>
          </div>
        </Reveal>
      </div>
      <Sparkles className="opacity-60" />
    </section>
  );
}
