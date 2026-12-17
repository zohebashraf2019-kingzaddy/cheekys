/**
 * Central business configuration for Cheeky's Glam House.
 * Anything marked `confirm` must be verified with Cindi before production.
 * Most values can be overridden at runtime from the owner dashboard (Business Settings).
 */
export const business = {
  name: "Cheeky's Glam House",
  owner: "Cindi Avelar Chavarria",
  displayName: "Cindi Avelar",
  firstName: "Cindi",
  tagline: "Nails. Beauty. Confidence.",
  secondaryTagline: "Confidence Is Your Best Accessory.",
  location: {
    area: "Spanish Springs, Nevada",
    short: "Spanish Springs, NV",
    serviceAreas: ["Spanish Springs", "Sparks", "Reno", "Northern Nevada"],
    // Exact appointment address is private and is only shared with confirmed appointments.
    // Set it in the dashboard (Business Settings) — never hard-code an unconfirmed address here.
    publicNote: "Exact studio address is shared with your confirmed appointment.",
    mapQuery: "Spanish Springs, NV",
  },
  phone: {
    display: process.env.NEXT_PUBLIC_BUSINESS_PHONE_DISPLAY || "(530) 606-6917",
    tel: process.env.NEXT_PUBLIC_BUSINESS_PHONE_TEL || "+15306066917",
    confirm: true,
  },
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "",
  instagram: {
    handle: "@cheekys_glam_house",
    url: "https://www.instagram.com/cheekys_glam_house/",
    dm: "https://ig.me/m/cheekys_glam_house",
  },
  facebook: {
    url: process.env.NEXT_PUBLIC_FACEBOOK_URL || "https://www.facebook.com/groups/487056955516092/user/61590896554185/",
  },
  credentials: [
    "Licensed Nail Technician",
    "Certified & Insured",
    "Independent Beauty Specialist",
    "Gel-Based Nail Services",
    "Tooth Gems",
    "Accepting New Clients",
  ],
  timezone: "America/Los_Angeles",
  googleReviewUrl: process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL || "",
  glossGeniusUrl: process.env.NEXT_PUBLIC_GLOSSGENIUS_URL || "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://cheekys.vercel.app",
  credit: { label: "Website Designed & Managed by Nexora Digital LLC", url: "https://www.nexoradigital.live" },
} as const;

/** Demo mode is ON unless explicitly turned off AND production services are configured. */
export const isDemoMode =
  process.env.NEXT_PUBLIC_DEMO_MODE !== "false" ||
  !process.env.NEXT_PUBLIC_SUPABASE_URL ||
  !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
