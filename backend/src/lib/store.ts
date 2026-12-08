import type { Offer, Reel, Shop, WaitlistEntry } from "./types";

/**
 * Pilot persistence.
 *
 * Default: server memory. This works everywhere with zero setup, but on
 * Vercel's serverless runtime a function instance can be recycled, so data
 * may reset. Do NOT treat memory as durable storage.
 *
 * Durable option: set UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 * (Upstash Redis / Vercel KV REST API). When both are set, lists are read
 * from / written to Redis; memory is only a fallback if Redis is
 * unreachable. See README.md.
 */

const memory = {
  offers: [] as Offer[],
  reels: [] as Reel[],
  shops: [] as Shop[],
  waitlist: [] as WaitlistEntry[],
};

type ListName = keyof typeof memory;

const kvUrl = process.env.UPSTASH_REDIS_REST_URL;
const kvToken = process.env.UPSTASH_REDIS_REST_TOKEN;
const kvEnabled = Boolean(kvUrl && kvToken);

async function kvGet<T>(key: string): Promise<T[] | null> {
  if (!kvEnabled) return null;
  try {
    const res = await fetch(`${kvUrl}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${kvToken}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: string | null };
    if (!json.result) return [];
    return JSON.parse(json.result) as T[];
  } catch {
    return null;
  }
}

async function kvSet(key: string, value: unknown): Promise<void> {
  if (!kvEnabled) return;
  try {
    await fetch(`${kvUrl}/set/${encodeURIComponent(key)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kvToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ value: JSON.stringify(value) }),
    });
  } catch {
    // Redis failure must not break the request; memory keeps working.
  }
}

async function loadList<T>(name: ListName): Promise<T[]> {
  if (kvEnabled) {
    const fromKv = await kvGet<T>(`shopreel:${name}`);
    if (fromKv !== null) {
      memory[name] = fromKv as never;
      return fromKv;
    }
  }
  return memory[name] as unknown as T[];
}

async function saveList(name: ListName): Promise<void> {
  if (kvEnabled) await kvSet(`shopreel:${name}`, memory[name]);
}

export const store = {
  kvEnabled,
  async getOffers(): Promise<Offer[]> {
    return loadList<Offer>("offers");
  },
  async addOffer(offer: Offer): Promise<Offer> {
    const list = await loadList<Offer>("offers");
    list.unshift(offer);
    memory.offers = list;
    await saveList("offers");
    return offer;
  },
  async getReels(): Promise<Reel[]> {
    return loadList<Reel>("reels");
  },
  async addReels(reels: Reel[]): Promise<Reel[]> {
    const list = await loadList<Reel>("reels");
    memory.reels = [...reels, ...list];
    await saveList("reels");
    return reels;
  },
  async getShops(): Promise<Shop[]> {
    return loadList<Shop>("shops");
  },
  async addShop(shop: Shop): Promise<Shop> {
    const list = await loadList<Shop>("shops");
    list.unshift(shop);
    memory.shops = list;
    await saveList("shops");
    return shop;
  },
  async getWaitlist(): Promise<WaitlistEntry[]> {
    return loadList<WaitlistEntry>("waitlist");
  },
  async addWaitlist(entry: WaitlistEntry): Promise<WaitlistEntry> {
    const list = await loadList<WaitlistEntry>("waitlist");
    list.unshift(entry);
    memory.waitlist = list;
    await saveList("waitlist");
    return entry;
  },
};
