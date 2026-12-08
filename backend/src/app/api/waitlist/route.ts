import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import type { WaitlistEntry } from "@/lib/types";

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function GET() {
  const waitlist = await store.getWaitlist();
  return NextResponse.json({ waitlist, count: waitlist.length });
}

export async function POST(req: Request) {
  let body: Partial<WaitlistEntry>;
  try {
    body = (await req.json()) as Partial<WaitlistEntry>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const { name, phone, shopName } = body;
  if (!name || !phone || !shopName) {
    return NextResponse.json(
      { error: "name, phone and shopName are required" },
      { status: 400 }
    );
  }
  const entry: WaitlistEntry = {
    id: newId(),
    name: String(name),
    phone: String(phone),
    shopName: String(shopName),
    createdAt: new Date().toISOString(),
  };
  await store.addWaitlist(entry);
  return NextResponse.json({ entry }, { status: 201 });
}
