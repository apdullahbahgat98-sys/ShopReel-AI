import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { discountPct } from "@/lib/types";
import type { Offer } from "@/lib/types";

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function GET() {
  const offers = await store.getOffers();
  return NextResponse.json({ offers });
}

export async function POST(req: Request) {
  let body: Partial<Offer>;
  try {
    body = (await req.json()) as Partial<Offer>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const { shopName, product, oldPrice, newPrice } = body;
  if (!shopName || !product || !oldPrice || !newPrice) {
    return NextResponse.json(
      { error: "shopName, product, oldPrice and newPrice are required" },
      { status: 400 }
    );
  }
  if (newPrice >= oldPrice) {
    return NextResponse.json(
      { error: "newPrice must be lower than oldPrice" },
      { status: 400 }
    );
  }
  const offer: Offer = {
    id: newId(),
    shopName: String(shopName),
    product: String(product),
    oldPrice: Number(oldPrice),
    newPrice: Number(newPrice),
    durationDays: Number(body.durationDays) || 7,
    tone: String(body.tone || "حماسية"),
    discountPct: discountPct(Number(oldPrice), Number(newPrice)),
    createdAt: new Date().toISOString(),
  };
  await store.addOffer(offer);
  return NextResponse.json({ offer }, { status: 201 });
}
