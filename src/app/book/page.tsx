import type { Metadata } from "next";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { PageHero } from "@/components/PageHero";
import { GlossGeniusNote } from "./note";
export const metadata: Metadata = { title: "Book an Appointment", description: "Book your nail or tooth gem appointment with Cindi at Cheeky's Glam House in Spanish Springs, NV." };
export default function Page() {
  return (<><PageHero eyebrow="Online Booking" title="Book Your Appointment" /><section className="blush-bg py-12 sm:py-16"><div className="container-x"><GlossGeniusNote /><BookingFlow /></div></section></>);
}
