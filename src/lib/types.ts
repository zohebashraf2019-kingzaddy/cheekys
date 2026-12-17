import type { AddOn, Service } from "@/data/catalog";
import type { Banner, CareGuide, GalleryImage, Promotion, Review, Policy } from "@/data/content";

export type DayHours = { open: boolean; start: string; end: string; breakStart?: string; breakEnd?: string };

export type Settings = {
  hours: Record<number, DayHours>; // 0 = Sunday
  hoursAreDemo: boolean;
  slotIntervalMin: number;
  bufferMin: number;
  minNoticeHours: number;
  maxAdvanceDays: number;
  maxPerDay: number;
  blockedDates: { date: string; reason: string }[];
  requireApproval: boolean;
  deposit: { type: "none" | "fixed" | "percent"; value: number };
  taxRate: number; // percent; 0 unless configured
  payments: { deposit: boolean; full: boolean; atAppointment: boolean; gratuity: boolean; promoCodes: boolean; applePay: boolean; googlePay: boolean };
  reminders: { hoursBefore: number[]; sms: boolean };
  notifications: { ownerEmail: string; dailySchedule: boolean };
  privateAddress: string;
  phoneDisplay: string;
  phoneTel: string;
  phoneConfirmed: boolean;
  announcement: string;
  googleReviewUrl: string;
  glossGeniusUrl: string;
};

export type ApptStatus = "requested" | "confirmed" | "completed" | "cancelled" | "no-show";
export type PayStatus = "unpaid" | "deposit-paid" | "paid" | "refunded" | "simulated";

export type DesignSpec = {
  serviceId: string;
  shape: string;
  length: string;
  color: string;
  customColor?: string;
  finish: string;
  extras: string[];
  notes?: string;
  inspiration?: string; // data URL (demo) or storage path (prod)
  galleryRef?: string;
};

export type Appointment = {
  id: string;
  ref: string;
  customerId: string;
  serviceIds: string[];
  addOns: { id: string; qty: number }[];
  date: string; // YYYY-MM-DD (America/Los_Angeles)
  startMin: number; // minutes after local midnight
  durationMin: number;
  status: ApptStatus;
  payStatus: PayStatus;
  subtotal: number;
  discount: number;
  tax: number;
  gratuity: number;
  total: number;
  paid: number;
  quoteRequired: boolean;
  promoCode?: string;
  requests?: string;
  design?: DesignSpec;
  inspirationImages?: string[];
  ownerNotes?: string;
  source: "online" | "manual" | "demo-seed";
  createdAt: string;
  manageToken: string;
  rescheduleCount?: number;
  galleryRef?: string;
  demo: boolean;
};

export type Customer = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  contactPref: "Text" | "Call" | "Email" | "Instagram";
  isNew: boolean;
  heardFrom?: string;
  notes?: string;
  smsConsent?: boolean;
  emailOptIn?: boolean;
  favorites?: string[];
  createdAt: string;
  demo: boolean;
};

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  service?: string;
  preferredDate?: string;
  contactPref?: string;
  message: string;
  photo?: string;
  createdAt: string;
  handled: boolean;
};

export type EmailLog = { id: string; to: string; template: string; subject: string; body: string; at: string };

export type SavedDesign = DesignSpec & { id: string; savedAt: string; label: string };

export type StoreState = {
  services: Service[];
  addOns: AddOn[];
  settings: Settings;
  appointments: Appointment[];
  customers: Customer[];
  promotions: Promotion[];
  reviews: Review[];
  gallery: GalleryImage[];
  policies: Policy[];
  banners: Banner[];
  careGuides: CareGuide[];
  inquiries: Inquiry[];
  emails: EmailLog[];
  savedDesigns: SavedDesign[];
  savedGallery: string[];
};
