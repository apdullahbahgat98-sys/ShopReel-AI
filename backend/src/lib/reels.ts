import { discountPct, STYLE_LABELS, STYLES } from "./types";
import type { GenerateInput, Reel, ReelStyle } from "./types";

const HASHTAGS = ["#ريلز_المحلات", "#عروض_مصر", "#تسوق", "#خصم", "#ShopReelAI"];

function id(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

type Template = { hook: string; scenes: string[]; caption: string };

function templates(input: GenerateInput, pct: number): Record<ReelStyle, Template> {
  const { shopName, product, oldPrice, newPrice, durationDays } = input;
  const days = durationDays ?? 7;
  return {
    "price-shock": {
      hook: `كان بـ ${oldPrice} جنيه… دلوقتي بـ ${newPrice} بس! 😱`,
      scenes: [
        `بص على السعر القديم: ${oldPrice} جنيه — وده كان غالي على أي حد.`,
        `النهاردة في ${shopName} نفس ${product} بقى بـ ${newPrice} جنيه بس.`,
        `يعني خصم ${pct}% — وفّرت ${oldPrice - newPrice} جنيه من غير ما تعمل أي حاجة.`,
        `العرض شغال ${days} أيام بس، والكمية محدودة.`,
        `الحق قبل ما يخلص — زور ${shopName} النهاردة!`,
      ],
      caption: `مش هتصدق السعر ده! 🤯 ${product} من ${oldPrice} لـ ${newPrice} جنيه — خصم ${pct}% لمدة ${days} أيام بس. الحق قبل ما يخلص!`,
    },
    "before-after": {
      hook: `قبل وبعد… الفرق هيصدمك! 👀`,
      scenes: [
        `قبل: ${product} كان بـ ${oldPrice} جنيه، وكنت بتفكر ألف مرة قبل ما تشتريه.`,
        `بعد: نفس ${product} في ${shopName} بقى بـ ${newPrice} جنيه.`,
        `الفرق ${oldPrice - newPrice} جنيه في جيبك — خصم ${pct}%.`,
        `نفس الجودة، نفس المنتج، بس بسعر تاني خالص.`,
        `جرّب بنفسك — العرض ${days} أيام بس.`,
      ],
      caption: `قبل: ${oldPrice} جنيه 😔 بعد: ${newPrice} جنيه 😍 نفس ${product} من ${shopName} — خصم ${pct}%!`,
    },
    "shop-secret": {
      hook: `سر محدش بيقولهولك عن ${shopName}… 🤫`,
      scenes: [
        `في سر صغير عن ${shopName} محدش بيقوله.`,
        `أحسن ${product} عندهم كان بـ ${oldPrice} جنيه…`,
        `ودلوقتي بـ ${newPrice} جنيه بس — خصم ${pct}%!`,
        `ليه؟ عشان العرض ده للمحبين والمتابعين بس، ${days} أيام.`,
        `قول إنك شفت الريلز ده وخد خصمك.`,
      ],
      caption: `سر ${shopName} اتكشف 🤫 ${product} بـ ${newPrice} بدل ${oldPrice} جنيه — خصم ${pct}% لمدة ${days} أيام.`,
    },
    challenge: {
      hook: `تحدي: تلاقي ${product} أرخص من كده؟ 💪`,
      scenes: [
        `أنا بتحدى أي حد يلاقي ${product} أرخص من ${newPrice} جنيه.`,
        `كان بـ ${oldPrice}… دلوقتي في ${shopName} بـ ${newPrice} بس.`,
        `خصم ${pct}% — يعني وفّرت ${oldPrice - newPrice} جنيه.`,
        `لو لقيت أرخص، قولي في الكومنتات!`,
        `التحدي شغال ${days} أيام بس — الحق!`,
      ],
      caption: `تحدي مفتوح! 🔥 ${product} بـ ${newPrice} بدل ${oldPrice} جنيه في ${shopName} — خصم ${pct}%. مين يلاقي أرخص؟`,
    },
    "last-chance": {
      hook: `آخر فرصة! العرض بيخلص بعد ${days} أيام ⏰`,
      scenes: [
        `دي آخر فرصة — ${product} بـ ${newPrice} بدل ${oldPrice} جنيه.`,
        `خصم ${pct}% وبيخلص بعد ${days} أيام، ومش هيتكرر.`,
        `الكمية محدودة، واللي يلحق يلحق.`,
        `متقولش محدش قالك…`,
        `روح ${shopName} النهاردة قبل ما يخلص!`,
      ],
      caption: `⏰ آخر فرصة! ${product} بـ ${newPrice} بدل ${oldPrice} جنيه — خصم ${pct}% في ${shopName}، وبيخلص بعد ${days} أيام.`,
    },
  };
}

function templateReels(input: GenerateInput, offerId: string): Reel[] {
  const pct = discountPct(input.oldPrice, input.newPrice);
  const t = templates(input, pct);
  return STYLES.map((style) => ({
    id: id(),
    offerId,
    shopName: input.shopName,
    product: input.product,
    style,
    styleLabel: STYLE_LABELS[style],
    hook: t[style].hook,
    scenes: t[style].scenes,
    caption: t[style].caption,
    hashtags: HASHTAGS,
    discountPct: pct,
    oldPrice: input.oldPrice,
    newPrice: input.newPrice,
    durationDays: input.durationDays ?? 7,
    createdAt: new Date().toISOString(),
    source: "template" as const,
  }));
}

async function openaiReels(input: GenerateInput, offerId: string): Promise<Reel[] | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const pct = discountPct(input.oldPrice, input.newPrice);
  const prompt = `أنت كاتب سيناريوهات ريلز مصري محترف. اكتب 5 ريلز قصيرة (كل ريل 15-20 ثانية) باللهجة المصرية لعرض محل.
المحل: ${input.shopName}
المنتج: ${input.product}
السعر قبل: ${input.oldPrice} جنيه، السعر بعد: ${input.newPrice} جنيه (خصم ${pct}%)
مدة العرض: ${input.durationDays ?? 7} أيام
النبرة: ${input.tone || "حماسية"}
الأساليب بالترتيب: price-shock, before-after, shop-secret, challenge, last-chance.
أرجع JSON فقط بهذا الشكل بالضبط: {"reels":[{"style":"price-shock","hook":"...","scenes":["...","...","..."],"caption":"..."}]}
كل ريل: hook جملة واحدة قوية، scenes من 4-5 جمل قصيرة، caption جملتين مع إيموجي. لا تضف أي نص خارج JSON.`;

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        response_format: { type: "json_object" },
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = json.choices?.[0]?.message?.content;
    if (!content) return null;
    const parsed = JSON.parse(content) as {
      reels?: { style?: string; hook?: string; scenes?: string[]; caption?: string }[];
    };
    if (!Array.isArray(parsed.reels) || parsed.reels.length === 0) return null;
    const byStyle = new Map(parsed.reels.map((r) => [r.style, r]));
    return STYLES.map((style) => {
      const r = byStyle.get(style);
      const fallback = templates(input, pct)[style];
      return {
        id: id(),
        offerId,
        shopName: input.shopName,
        product: input.product,
        style,
        styleLabel: STYLE_LABELS[style],
        hook: r?.hook || fallback.hook,
        scenes: Array.isArray(r?.scenes) && r.scenes.length > 0 ? r.scenes : fallback.scenes,
        caption: r?.caption || fallback.caption,
        hashtags: HASHTAGS,
        discountPct: pct,
        oldPrice: input.oldPrice,
        newPrice: input.newPrice,
        durationDays: input.durationDays ?? 7,
        createdAt: new Date().toISOString(),
        source: "openai" as const,
      };
    });
  } catch {
    return null;
  }
}

/** Generate 5 reels. Uses OpenAI when OPENAI_API_KEY is set, else templates. */
export async function generateReels(
  input: GenerateInput,
  offerId: string
): Promise<{ reels: Reel[]; source: "openai" | "template" }> {
  const fromAi = await openaiReels(input, offerId);
  if (fromAi) return { reels: fromAi, source: "openai" };
  return { reels: templateReels(input, offerId), source: "template" };
}
