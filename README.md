# Cheeky's Glam House — Website, Booking & Owner Dashboard

Luxury nail & beauty studio platform for **Cindi Avelar — Cheeky's Glam House, Spanish Springs, NV**.
Designed & managed by **Nexora Digital LLC**.

- Public site: home, about, services & pricing, **Design Your Dream Set** nail designer, gallery, tooth gems, specials, policies, care guides, contact
- Full booking flow: services → add-ons & inspiration photos → calendar → client info → review → payment → confirmation (Apple/Google calendar, downloadable details)
- **My Appointments** client portal: upcoming/past, reschedule, cancel, rebook, receipts, saved designs, favorites, notification preferences
- **/admin** owner dashboard: KPIs & charts, calendar (day/week/month/list), approvals, customers, services/add-ons/packages, banner images, policies, care instructions, promotions, gallery, reviews, inquiries, financial reports + CSV, email previews, business settings

## Demo mode (default — for the client presentation)

Works with **zero configuration**. Everything runs in the browser with fictional sample data:

- Bookings made on the site instantly appear in the demo dashboard
- Payments, emails and confirmations are clearly labeled **simulated**
- Demo dashboard password: **`glamhouse`**
- Demo portal: book an appointment, then sign in with that email (or `alyssa@example.com`)
- "Reset demo data" is in /admin → Business Settings

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
```

Deploy: push to GitHub → import the repo in Vercel → deploy. No env vars needed for demo mode.

## Project structure

```
src/
  app/                      Next.js App Router pages
    api/public              catalog + anonymized busy times
    api/bookings            server-validated booking + Stripe Checkout
    api/webhooks/stripe     verified payment webhook (idempotent)
    api/portal              client portal (magic link or ref+token)
    api/admin/*             owner-only state, mutations, uploads, email
    api/cron/reminders      daily reminders / follow-ups / owner schedule (see "Reminders" below)
    care/[slug]             before-your-appointment & aftercare pages
    admin                   owner dashboard
  components/
    sections/               Hero, About, ServicesMenu, Gallery, ToothGems, CareGuide, Misc
    designer/               Design Your Dream Set + live SVG nail preview
    booking/                BookingFlow, MonthCalendar
    portal/                 client portal
    admin/                  dashboard shell + panels
  config/business.ts        central business info
  data/catalog.ts           services, add-ons, packages (seeded from Cindi's price list)
  data/content.ts           policies, banners, care guides, gallery, FAQ, promos
  lib/                      store, pricing, availability (America/Los_Angeles), emails, calendar
supabase/schema.sql         database schema, RLS, storage buckets
public/images/banners/      the six 3:2 brand banners (WebP)
```

## Switching to production

1. **Supabase** — create a project, run `supabase/schema.sql` in the SQL editor. Under Auth → URL configuration add `https://YOURDOMAIN/auth/callback`.
2. **Stripe** — add a webhook to `https://YOURDOMAIN/api/webhooks/stripe` for `checkout.session.completed`. Enable Apple Pay / Google Pay in Stripe settings (domain verification for Apple Pay).
3. **Resend** — verify the sending domain; set `EMAIL_FROM`.
4. **Twilio** (optional) — only texts clients who opt in.
5. Copy `.env.example` into Vercel env vars, set `ADMIN_EMAILS` to Cindi's email, set `CRON_SECRET`, then set `NEXT_PUBLIC_DEMO_MODE=false` and redeploy.
6. Sign in to /admin (magic link), review everything below, then go live.

## Production setup checklist (confirm with Cindi)

- [ ] Phone number (530) 606-6917 confirmed → set `NEXT_PUBLIC_PHONE_CONFIRMED=true`
- [ ] Private studio address entered in Settings (shared only with confirmed appointments — never public)
- [ ] Real working hours, breaks and holidays (current hours are demo hours)
- [ ] Real appointment durations (all are marked "demo duration")
- [ ] Prices confirmed — especially **Full Set Fill $45** and which tiers the **$55 / $65 mani-pedi combos** include
- [ ] Add-ons: approve & price suggested add-ons (rhinestones, chrome, glitter, 3D art, charms, extra length, detailed French) — until then they show "Quote Required"
- [ ] Tooth gem pricing (currently "Contact for Pricing")
- [ ] **Booking policies are in DRAFT**: $25 nonrefundable deposit, 48-hour rescheduling, one included reschedule, 50% deposit for extra reschedules, no-show / missed package terms, $20 late fee — mark each approved in Admin → Images, Policies & Care
- [ ] Aftercare guide text written by Cindi
- [ ] **Filler & Dissolve aftercare pages stay unpublished** — they can only be published after a qualified provider reviews the service and instructions (enforced in the dashboard and API). Lip enhancement / fat-dissolve services remain locked.
- [ ] Verified client reviews + Google review link
- [ ] Real promotions (sample ones exist only in demo mode)
- [ ] Owner notification email, reminder timing, SMS on/off
- [ ] Privacy Policy & Terms reviewed
- [ ] Google Search Console + GA IDs (optional)
- [ ] GlossGenius link (optional, during transition)

## Reminders & Vercel cron

`vercel.json` runs `/api/cron/reminders` **once a day at 15:00 UTC** (7 AM PST / 8 AM PDT), which is
what Vercel Hobby allows. Set `CRON_SECRET` in Vercel (the endpoint rejects calls without it).

| Email | Works on daily cron? |
|---|---|
| Booking confirmation, payment receipt, owner new-booking alert | ✅ Sent immediately when the booking/payment happens — not cron-based |
| Day-before reminder (24 h) | ✅ Sent the morning before |
| Follow-up + review request | ✅ Sent the day after |
| Owner daily schedule | ✅ Each morning |
| Same-day reminder (2 h before) | ⚠️ Needs an hourly scheduler — enable `.github/workflows/hourly-reminders.yml` (free), upgrade to Vercel Pro and set the cron to `0 * * * *`, or remove "2" from reminder timing in Settings |

In **demo mode** no real reminders run — reminder emails are previewed in /admin → Email Previews.
All sends are deduplicated, so running the job extra times never double-sends.

## Notes

- Card data never touches this site — Stripe hosted Checkout only.
- Double booking is prevented by a server-side availability check **and** a Postgres exclusion constraint.
- Client inspiration photos are stored in a private bucket and served via short-lived signed URLs.
- No acrylic services are advertised; the previous Reno address is not used anywhere.
