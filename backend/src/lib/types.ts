export type ReelStyle =
  | "price-shock"
  | "before-after"
  | "shop-secret"
  | "challenge"
  | "last-chance";

export interface Reel {
  id: string;
  offerId: string;
  shopName: string;
  product: string;
  style: ReelStyle;
  styleLabel: string;
  hook: string;
  scenes: string[];
  caption: string;
  hashtags: string[];
  discountPct: number;
  oldPrice: number;
  newPrice: number;
  durationDays: number;
  favorite?: boolean;
  createdAt: string;
  source: "openai" | "template";
}

export interface Offer {
  id: string;
  shopName: string;
  product: string;
  oldPrice: number;
  newPrice: number;
  durationDays: number;
  tone: string;
  discountPct: number;
  createdAt: string;
}

export interface Shop {
  id: string;
  name: string;
  category: string;
  city: string;
  createdAt: string;
}

export interface WaitlistEntry {
  id: string;
  name: string;
  phone: string;
  shopName: string;
  createdAt: string;
}

export interface GenerateInput {
  shopName: string;
  product: string;
  oldPrice: number;
  newPrice: number;
  durationDays?: number;
  tone?: string;
}

export function discountPct(oldPrice: number, newPrice: number): number {
  if (!oldPrice || oldPrice <= 0) return 0;
  return Math.max(0, Math.round(((oldPrice - newPrice) / oldPrice) * 100));
}

export const STYLE_LABELS: Record<ReelStyle, string> = {
  "price-shock": "صدمة السعر",
  "before-after": "قبل / بعد",
  "shop-secret": "سر المحل",
  challenge: "التحدي",
  "last-chance": "آخر فرصة",
};

export const STYLES: ReelStyle[] = [
  "price-shock",
  "before-after",
  "shop-secret",
  "challenge",
  "last-chance",
];
