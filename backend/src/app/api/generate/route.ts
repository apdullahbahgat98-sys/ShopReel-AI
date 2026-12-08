import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { generateReels } from "@/lib/reels";
import { discountPct } from "@/lib/types";
import type { GenerateInput, Offer } from "@/lib/types";

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function POST(req: Request) {
  let body: Partial<GenerateInput> & { offerId?: string };
  try {
    body = (await req.json()) as Partial<GenerateInput> & { offerId?: string };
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
  if (Number(newPrice) >= Number(oldPrice)) {
    return NextResponse.json(
      { error: "newPrice must be lower than oldPrice" },
      { status: 400 }
    );
  }
  const input: GenerateInput = {
    shopName: String(shopName),
    product: String(product),
    oldPrice: Number(oldPrice),
    newPrice: Number(newPrice),
    durationDays: Number(body.durationDays) || 7,
    tone: String(body.tone || "حماسية"),
  };

  // Create (or reuse) the offer record, then generate + persist the reels.
  let offerId = body.offerId;
  if (!offerId) {
    const offer: Offer = {
      id: newId(),
      shopName: input.shopName,
      product: input.product,
      oldPrice: input.oldPrice,
      newPrice: input.newPrice,
      durationDays: input.durationDays ?? 7,
      tone: input.tone ?? "حماسية",
      discountPct: discountPct(input.oldPrice, input.newPrice),
      createdAt: new Date().toISOString(),
    };
    await store.addOffer(offer);
    offerId = offer.id;
  }
  const { reels, source } = await generateReels(input, offerId);
  await store.addReels(reels);
  return NextResponse.json(
    { offerId, discountPct: discountPct(input.oldPrice, input.newPrice), source, reels },
    { status: 201 }
  );
}
