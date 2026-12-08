import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import type { Shop } from "@/lib/types";

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function GET() {
  const shops = await store.getShops();
  return NextResponse.json({ shops });
}

export async function POST(req: Request) {
  let body: Partial<Shop>;
  try {
    body = (await req.json()) as Partial<Shop>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!body.name) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }
  const shop: Shop = {
    id: newId(),
    name: String(body.name),
    category: String(body.category || ""),
    city: String(body.city || ""),
    createdAt: new Date().toISOString(),
  };
  await store.addShop(shop);
  return NextResponse.json({ shop }, { status: 201 });
}
