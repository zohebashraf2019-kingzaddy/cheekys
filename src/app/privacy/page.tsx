import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
export const metadata: Metadata = { title: "Privacy Policy" };
export default function Page() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" sub="Template for owner and legal review before launch." />
      <section className="blush-bg py-16"><div className="container-x prose-sm max-w-3xl space-y-5 text-[15px] leading-relaxed text-luxe/75">
        <p><strong>What we collect.</strong> When you book or contact Cheeky&apos;s Glam House we collect your name, email, phone number, appointment details, any inspiration photos you choose to upload, and notes you send us.</p>
        <p><strong>How we use it.</strong> To schedule and manage your appointments, send confirmations and reminders you agree to, process payments, and respond to your messages. We do not sell your information.</p>
        <p><strong>Payments.</strong> Card payments are handled by our payment processor (Stripe). Card numbers are never stored on this website.</p>
        <p><strong>Photos.</strong> Inspiration photos are stored privately and are only visible to you and Cindi. Your photos are never published without your permission.</p>
        <p><strong>Text messages.</strong> SMS reminders are only sent if you opt in. Reply STOP at any time to opt out.</p>
        <p><strong>Your choices.</strong> You can update your contact information and notification preferences in My Appointments, or ask us to delete your information by messaging Cindi.</p>
      </div></section>
    </>
  );
}
