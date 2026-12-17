/** Site content: gallery, designer options, policies, FAQ, promotion templates. */

export type GalleryImage = {
  id: string;
  src: string;
  alt: string;
  tags: string[];
  /** true = real client work from Cindi's Instagram. false = brand artwork from her flyers. */
  clientWork: boolean;
  published: boolean;
};

// Only real, authorized work goes in the portfolio. Cindi can upload more from /admin → Gallery.
export const gallery: GalleryImage[] = [
  { id: "g1", src: "/images/work-burgundy-gel.jpg", alt: "Glossy burgundy gel manicure on medium square nails", tags: ["gel", "long"], clientWork: true, published: true },
  { id: "g2", src: "/images/work-champagne-glitter.jpg", alt: "Champagne gold glitter gel manicure on short rounded nails", tags: ["gel", "glitter", "short"], clientWork: true, published: true },
  { id: "g3", src: "/images/work-bow-accent.jpg", alt: "Short pearly gel manicure with blue 3D bow accent nails", tags: ["gel", "art", "short"], clientWork: true, published: true },
  { id: "g4", src: "/images/work-rose-glitter-almond.jpg", alt: "Rose glitter almond nails holding a Cheeky's Glam House card", tags: ["gel", "glitter", "long"], clientWork: true, published: true },
];

export const galleryFilters = [
  { id: "all", label: "All Work" },
  { id: "gel", label: "Gel Nails" },
  { id: "french", label: "French Tips" },
  { id: "art", label: "Nail Art" },
  { id: "glitter", label: "Glitter" },
  { id: "short", label: "Short Nails" },
  { id: "long", label: "Long Nails" },
  { id: "pedicure", label: "Pedicures" },
  { id: "toothgems", label: "Tooth Gems" },
];

/* ---------- Design Your Dream Set ---------- */

export const designerServices = ["gel-manicure", "french-manicure", "gel-x", "hard-gel-full-set"];

export const shapes = ["Almond", "Square", "Coffin", "Oval", "Round", "Stiletto", "Squoval"] as const;
export type Shape = (typeof shapes)[number];

export const lengths = ["Natural", "Short", "Medium", "Long", "Extra Long"] as const;
export type Length = (typeof lengths)[number];

export const colors: { name: string; hex: string; hex2?: string; sparkle?: boolean; custom?: boolean }[] = [
  { name: "Soft Pink", hex: "#F7C6D4" },
  { name: "Baby Pink", hex: "#FADADD" },
  { name: "Hot Pink", hex: "#FF2585" },
  { name: "Classic Red", hex: "#C8102E" },
  { name: "Burgundy", hex: "#6E0F2A" },
  { name: "Milky White", hex: "#F4EFEA" },
  { name: "Nude", hex: "#D9B49A" },
  { name: "Chocolate Brown", hex: "#4A2C22" },
  { name: "Black", hex: "#141014" },
  { name: "Lavender", hex: "#C9B6E4" },
  { name: "French White", hex: "#F6D9DF", hex2: "#FFFFFF" },
  { name: "Rose Gold", hex: "#D9A08B", sparkle: true },
  { name: "Champagne Glitter", hex: "#E6C29A", sparkle: true },
  { name: "Custom Color", hex: "#FFFFFF", custom: true },
];

export const finishes = ["Glossy", "Matte", "Chrome", "Glitter", "Cat Eye", "Ombre", "French Tips"] as const;
export type Finish = (typeof finishes)[number];

/** Designer extras → add-on id (priced only if that add-on is approved & priced) */
export const designExtras: { name: string; addOnId?: string; perNail?: boolean }[] = [
  { name: "Rhinestones", addOnId: "rhinestones" },
  { name: "Bows", addOnId: "3d-art" },
  { name: "Flowers", addOnId: "nail-art", perNail: true },
  { name: "Hearts", addOnId: "nail-art", perNail: true },
  { name: "Crystals", addOnId: "rhinestones" },
  { name: "Custom Artwork" },
  { name: "Minimalist Design", addOnId: "nail-art", perNail: true },
];

/** Finishes that map to add-ons */
export const finishAddOn: Partial<Record<Finish, string>> = {
  Chrome: "chrome",
  Glitter: "glitter",
  "Cat Eye": "chrome",
  Ombre: "nail-art",
  "French Tips": "detailed-french",
};

/* ---------- Policies (all PENDING owner approval — no invented fees or deadlines) ---------- */

export type Policy = { id: string; title: string; body: string; approved: boolean };

export const policies: Policy[] = [
  { id: "deposit", title: "Deposit Policy", approved: false, body: "A $25 nonrefundable deposit is required to secure your appointment. Your deposit is applied toward applicable services on the day of your appointment." },
  { id: "booking", title: "Booking Policy", approved: false, body: "All services are by appointment only. Your appointment is reserved once your deposit is received and you receive a confirmation from Cheeky's Glam House." },
  { id: "rescheduling", title: "Rescheduling Policy", approved: false, body: "Please reschedule more than 48 hours before your appointment. Each booking includes one initial reschedule. Any additional rescheduling requires a new deposit of 50%." },
  { id: "noshow", title: "No-Show & Missed Package Appointments", approved: false, body: "Missed appointments without notice — including appointments that are part of a package — are subject to the no-show policy, and your deposit is not refunded. Cindi will confirm the full terms for missed package sessions." },
  { id: "late", title: "Late Arrival Policy", approved: false, body: "Please arrive on time so your full service can be completed. A $20 late fee may apply when applicable. If you are running late, message Cindi right away." },
  { id: "cancellation", title: "Cancellation Policy", approved: false, body: "If you need to cancel, please let Cindi know as early as possible so the time can be offered to another client. Deposits are nonrefundable." },
  { id: "refund", title: "Refund Policy", approved: false, body: "If you have a concern about your service, please contact Cindi so it can be discussed. Current refund terms will be confirmed by Cindi." },
  { id: "guest", title: "Guest Policy", approved: false, body: "Please ask before bringing a guest or children to your appointment so the space stays comfortable for everyone." },
  { id: "repair", title: "Nail Repair Policy", approved: false, body: "If a nail lifts or breaks, contact Cindi with a photo. Repair pricing is listed in the add-ons menu; any complimentary repair window will be confirmed by Cindi." },
  { id: "sanitation", title: "Health and Sanitation", approved: false, body: "Cheeky's Glam House is operated by a licensed nail technician. Please let Cindi know before your appointment about anything that could affect your service. Cindi will add her sanitation practices here." },
];

/* ---------- Banners (editable from /admin → Media) ---------- */
export type Banner = { id: string; title: string; src: string; alt: string };
export const banners: Banner[] = [
  { id: "service-menu", title: "Service Menu", src: "/images/banners/service-menu.webp", alt: "Cheeky's Glam House Service Menu — rose gold hand mirror on pink satin" },
  { id: "tooth-gems", title: "Tooth Gems", src: "/images/banners/tooth-gems.webp", alt: "Cheeky's Glam House Tooth Gems — smile with a sparkling crystal tooth gem" },
  { id: "before-your-appointment", title: "Before Your Appointment", src: "/images/banners/before-your-appointment.webp", alt: "Before Your Appointment — rose gold compact mirror with a pink satin bow" },
  { id: "booking-policies", title: "Booking Policies", src: "/images/banners/booking-policies.webp", alt: "Cheeky's Glam House Booking Policies — black planner with a rose gold pen" },
  { id: "filler-aftercare", title: "Filler Aftercare", src: "/images/banners/filler-aftercare.webp", alt: "Filler Aftercare banner" },
  { id: "dissolve-aftercare", title: "Dissolve Aftercare", src: "/images/banners/dissolve-aftercare.webp", alt: "Dissolve Aftercare banner" },
];

/* ---------- Care guides (editable; restricted guides stay unpublished) ---------- */
export type CareGuide = {
  id: string;
  slug: string;
  title: string;
  bannerId: string;
  intro: string;
  sections: { heading: string; items: string[] }[];
  published: boolean;
  /** Requires sign-off by an appropriately qualified provider before it can be published */
  restricted?: boolean;
  providerReviewed?: boolean;
};

export const careGuides: CareGuide[] = [
  {
    id: "before", slug: "before-your-appointment", title: "Before Your Appointment", bannerId: "before-your-appointment", published: true,
    intro: "A few simple things help your appointment run smoothly and let us spend our time on the fun part — your look.",
    sections: [
      { heading: "Plan your look", items: ["Save or upload inspiration photos when you book — or create one with Design Your Dream Set.", "Think about the shape and length you'd like to wear day to day.", "Let Cindi know if you're booking for a special event or date."] },
      { heading: "Arrive ready", items: ["Please arrive on time — your appointment is reserved just for you.", "Let Cindi know in advance if you have an existing set that needs to be removed, so enough time is booked.", "Come with clean, product-free hands and feet when possible."] },
      { heading: "Let Cindi know", items: ["Tell Cindi before your appointment about anything that could affect your service.", "Message on Instagram if you're running late or need to reschedule."] },
    ],
  },
  {
    id: "nail-aftercare", slug: "nail-aftercare", title: "Nail & Tooth Gem Aftercare", bannerId: "before-your-appointment", published: true,
    intro: "Cindi will share aftercare tips for your specific service at your appointment. Her full aftercare guide will be added here once she reviews it.",
    sections: [
      { heading: "Nails", items: ["Contact Cindi with a photo if a nail lifts or breaks — repairs are available.", "Avoid picking or peeling gel product; book a soak-off for safe removal."] },
      { heading: "Tooth gems", items: ["Ask Cindi for her tooth gem care guidance at your appointment."] },
    ],
  },
  {
    id: "filler", slug: "filler-aftercare", title: "Filler Aftercare", bannerId: "filler-aftercare", published: false, restricted: true, providerReviewed: false,
    intro: "", sections: [{ heading: "Instructions pending", items: ["To be written and approved by an appropriately qualified provider before publishing."] }],
  },
  {
    id: "dissolve", slug: "dissolve-aftercare", title: "Dissolve Aftercare", bannerId: "dissolve-aftercare", published: false, restricted: true, providerReviewed: false,
    intro: "", sections: [{ heading: "Instructions pending", items: ["To be written and approved by an appropriately qualified provider before publishing."] }],
  },
];

/* ---------- Tooth gem styles (inquiry-only) ---------- */
export const toothGemStyles = [
  { name: "Classic Crystal", desc: "A single clear crystal for an everyday sparkle." },
  { name: "Colored Gems", desc: "Pink, blue, aurora and more — matched to your vibe." },
  { name: "Crystal Clusters", desc: "Small groupings of crystals for a statement smile." },
  { name: "Shapes & Charms", desc: "Hearts, stars, butterflies and more (availability varies)." },
  { name: "Custom Designs", desc: "Bring your idea — Cindi will design a layout with you." },
];

export const faqs = [
  { q: "Where are you located?", a: "Cheeky's Glam House is located in Spanish Springs, Nevada, serving clients throughout Sparks and Reno. Location details will be provided with your confirmed appointment." },
  { q: "Are you accepting new clients?", a: "Yes! New clients are welcome to explore available services and request an appointment." },
  { q: "Do you offer acrylic nails?", a: "I specialize in gel-based nail services and currently do not offer acrylic nails." },
  { q: "Can I bring a nail inspiration photograph?", a: "Absolutely! You can upload your inspiration photograph during the booking process so we can discuss your desired look." },
  { q: "Do you offer tooth gems?", a: "Yes! Contact me to discuss your preferred tooth gem design and current availability." },
  { q: "How can I change my appointment?", a: "You can manage your appointment through your appointment portal, subject to the current booking policies." },
];

/* ---------- Promotions ---------- */

export type Promotion = {
  id: string;
  template: string;
  title: string;
  description: string;
  code?: string;
  percentOff?: number | null;
  dollarOff?: number | null;
  firstTimeOnly?: boolean;
  startsAt?: string | null;
  expiresAt?: string | null;
  showCountdown?: boolean;
  active: boolean;
};

export const promotionTemplates = [
  "New Client Special",
  "Manicure and Pedicure Packages",
  "Seasonal Nail Specials",
  "Birthday Specials",
  "Referral Rewards",
  "Model Calls",
  "Holiday Promotions",
];

/** No live promotions by default — expired Instagram promos are intentionally NOT imported. */
export const promotions: Promotion[] = [];

/** Clearly-labelled demo promotions (only shown in demo mode). */
export const demoPromotions: Promotion[] = [
  { id: "demo-newclient", template: "New Client Special", title: "New Client Welcome", description: "Sample offer for the presentation — Cindi sets the real amount and dates.", code: "GLAMNEW", dollarOff: 10, firstTimeOnly: true, expiresAt: null, active: true },
  { id: "demo-holiday", template: "Holiday Promotions", title: "Holiday Glam Week", description: "Sample seasonal special with a live countdown connected to its end date.", code: "HOLIGLAM", percentOff: 10, expiresAt: "2026-12-31T23:59:00-08:00", showCountdown: true, active: true },
];

export type Review = { id: string; name: string; rating: number; service: string; text: string; approved: boolean; demo?: boolean };

/** No public reviews until verified ones are added in /admin → Reviews. */
export const reviews: Review[] = [];

export const demoReviews: Review[] = [
  { id: "dr1", name: "Sample Client A", rating: 5, service: "Gel Manicure", text: "Sample testimonial for the demo — real, verified reviews are added by Cindi from the dashboard.", approved: true, demo: true },
  { id: "dr2", name: "Sample Client B", rating: 5, service: "Gel-X Extensions", text: "Sample testimonial placeholder showing how a review card will look on the live site.", approved: true, demo: true },
  { id: "dr3", name: "Sample Client C", rating: 5, service: "Tooth Gem", text: "Sample testimonial placeholder. Demonstration only — not a real customer review.", approved: true, demo: true },
];
