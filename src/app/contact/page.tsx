import type { Metadata } from "next";
import { Contact } from "@/components/sections/Misc";
import { PageHero } from "@/components/PageHero";
export const metadata: Metadata = { title: "Contact", description: "Contact Cindi at Cheeky's Glam House — Spanish Springs, NV. Message on Instagram, call, or send a note." };
export default function Page() {
  return (<><PageHero eyebrow="Contact" title="Let's Talk Glam" sub="Have a question, a design in mind, or need help choosing the perfect service? I'd love to hear from you." /><section className="blush-bg py-16"><div className="container-x"><Contact /></div></section></>);
}
