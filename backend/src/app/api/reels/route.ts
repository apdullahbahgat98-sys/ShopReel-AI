import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const style = searchParams.get("style");
  const q = searchParams.get("q")?.toLowerCase();
  let reels = await store.getReels();
  if (style) reels = reels.filter((r) => r.style === style);
  if (q) {
    reels = reels.filter(
      (r) =>
        r.product.toLowerCase().includes(q) ||
        r.shopName.toLowerCase().includes(q) ||
        r.caption.toLowerCase().includes(q)
    );
  }
  return NextResponse.json({ reels, count: reels.length });
}
